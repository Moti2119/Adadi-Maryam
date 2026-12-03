import { createFileRoute } from "@tanstack/react-router";
import {
  MAX_PROOF_MB,
  normalizeEthiopianPhone,
  studentSchema,
} from "@/features/registration/schema";
import {
  newAccessCode,
  newReference,
  normalizeCode,
  sha256Hex,
  sniffImage,
} from "@/features/registration/crypto";
import {
  addMockAudit,
  bytesToDataUrl,
  countMockReservedSeats,
  getMockStore,
  hasServerSupabaseAdmin,
} from "@/lib/mock-store";
import { z } from "zod";

const EVENT_ID = "adadi-maryam-2026";
const json = (status: number, body: unknown) => Response.json(body, { status });

export const Route = createFileRoute("/api/public/register")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return json(400, { error: "Invalid submission." });
        }

        const requestId = z.string().uuid().safeParse(form.get("requestId"));
        if (!requestId.success) return json(400, { error: "Invalid submission." });
        const parsed = studentSchema.safeParse({
          fullName: form.get("fullName"),
          phone: form.get("phone"),
          department: form.get("department"),
          year: form.get("year"),
        });
        if (!parsed.success) {
          return json(422, { error: parsed.error.issues[0]?.message ?? "Check your details." });
        }
        if (form.get("consent") !== "true") {
          return json(422, { error: "Please accept the declaration." });
        }

        const file = form.get("proof");
        if (!(file instanceof File) || file.size === 0) {
          return json(422, { error: "Upload your payment screenshot." });
        }
        if (file.size > MAX_PROOF_MB * 1024 * 1024) {
          return json(413, { error: `Image must be under ${MAX_PROOF_MB} MB.` });
        }
        const bytes = new Uint8Array(await file.arrayBuffer());
        const type = sniffImage(bytes);
        if (!type) {
          return json(422, { error: "The screenshot must be a real JPG, PNG or WebP image." });
        }

        const ip =
          request.headers.get("cf-connecting-ip") ??
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          request.headers.get("x-real-ip") ??
          "unknown";
        const ipHash = await sha256Hex(`reg:${ip}`);

        if (!hasServerSupabaseAdmin()) {
          const store = getMockStore();
          const now = Date.now();
          const recent = store.rateLimits.filter(
            (r) => r.bucket === "register" && r.key_hash === ipHash && r.created_at >= now - 3600e3,
          );
          if (recent.length >= 8) {
            return json(429, { error: "Too many attempts. Please try again in an hour." });
          }
          store.rateLimits.push({ bucket: "register", key_hash: ipHash, created_at: now });

          const event = store.event;
          if (
            event.status !== "open" ||
            (event.registration_deadline && new Date(event.registration_deadline) < new Date())
          ) {
            return json(409, { error: "Registration is closed." });
          }
          if (event.capacity !== null && countMockReservedSeats() >= event.capacity) {
            return json(409, { error: "Registration is closed or the excursion is full." });
          }

          const phone = normalizeEthiopianPhone(parsed.data.phone);
          if (!phone) return json(422, { error: "Enter a valid Ethiopian phone number." });

          const same = store.registrations.find((r) => r.request_id === requestId.data);
          if (same) {
            return json(409, {
              error: `This form was already submitted. Your reference is ${same.reference}. Use the access code shown when you first submitted.`,
            });
          }
          const dup = store.registrations.find((r) => r.phone === phone);
          if (dup) {
            return json(409, {
              error:
                "This phone number is already registered for this excursion. Check your status with your reference and access code.",
            });
          }

          const reference = newReference();
          const accessCode = newAccessCode();
          const ext = type.split("/")[1];
          const proofPath = `${EVENT_ID}/${crypto.randomUUID()}.${ext}`;
          store.registrations.unshift({
            id: crypto.randomUUID(),
            event_id: EVENT_ID,
            reference,
            access_hash: await sha256Hex(normalizeCode(accessCode)),
            request_id: requestId.data,
            full_name: parsed.data.fullName.trim(),
            phone,
            department: parsed.data.department.trim(),
            year_of_study: parsed.data.year,
            proof_path: proofPath,
            proof_data_url: bytesToDataUrl(bytes, type),
            status: "PENDING",
            payment_status: "PENDING_VERIFICATION",
            submitted_at: new Date().toISOString(),
            decided_at: null,
            decided_by: null,
            rejection_reason: null,
            proof_reviewed_by: null,
            proof_reviewed_at: null,
          });
          addMockAudit("student", "registration.created", reference);
          return json(201, { reference, accessCode });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        // Rate limit: max 8 attempts per IP per hour.
        const since = new Date(Date.now() - 3600e3).toISOString();
        const { count } = await supabaseAdmin
          .from("rate_limits")
          .select("id", { count: "exact", head: true })
          .eq("bucket", "register")
          .eq("key_hash", ipHash)
          .gte("created_at", since);
        if ((count ?? 0) >= 8) {
          return json(429, { error: "Too many attempts. Please try again in an hour." });
        }
        await supabaseAdmin.from("rate_limits").insert({ bucket: "register", key_hash: ipHash });

        const { data: event } = await supabaseAdmin
          .from("events")
          .select("status, registration_deadline")
          .eq("id", EVENT_ID)
          .single();
        if (
          !event ||
          event.status !== "open" ||
          (event.registration_deadline && new Date(event.registration_deadline) < new Date())
        ) {
          return json(409, { error: "Registration is closed." });
        }

        const phone = normalizeEthiopianPhone(parsed.data.phone);
        if (!phone) return json(422, { error: "Enter a valid Ethiopian phone number." });
        // Idempotent retry: same requestId already stored → it's a resubmit of the same form.
        const { data: same } = await supabaseAdmin
          .from("registrations")
          .select("reference")
          .eq("request_id", requestId.data)
          .maybeSingle();
        if (same) {
          return json(409, {
            error: `This form was already submitted. Your reference is ${same.reference}. Use the access code shown when you first submitted.`,
          });
        }
        const { data: dup } = await supabaseAdmin
          .from("registrations")
          .select("id")
          .eq("event_id", EVENT_ID)
          .eq("phone", phone)
          .maybeSingle();
        if (dup) {
          return json(409, {
            error:
              "This phone number is already registered for this excursion. Check your status with your reference and access code.",
          });
        }

        const reference = newReference();
        const accessCode = newAccessCode();
        const ext = type.split("/")[1];
        const proofPath = `${EVENT_ID}/${crypto.randomUUID()}.${ext}`;

        const up = await supabaseAdmin.storage
          .from("payment-proofs")
          .upload(proofPath, bytes, { contentType: type, upsert: false });
        if (up.error) {
          return json(502, { error: "Could not save your screenshot. Please try again." });
        }

        const { error } = await supabaseAdmin.from("registrations").insert({
          event_id: EVENT_ID,
          reference,
          access_hash: await sha256Hex(normalizeCode(accessCode)),
          request_id: requestId.data,
          full_name: parsed.data.fullName.trim(),
          phone,
          department: parsed.data.department.trim(),
          year_of_study: parsed.data.year,
          proof_path: proofPath,
        });
        if (error) {
          await supabaseAdmin.storage.from("payment-proofs").remove([proofPath]); // no orphan files
          if (error.code === "23505") {
            return json(409, {
              error: "This phone number is already registered for this excursion.",
            });
          }
          if (error.message.includes("closed") || error.message.includes("capacity")) {
            return json(409, { error: "Registration is closed or the excursion is full." });
          }
          return json(500, { error: "Could not save your registration. Please try again." });
        }
        await supabaseAdmin
          .from("audit_logs")
          .insert({ actor: "student", action: "registration.created", target: reference });
        return json(201, { reference, accessCode });
      },
    },
  },
});
