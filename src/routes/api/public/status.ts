import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { sha256Hex } from "@/features/registration/crypto";
import { normalizeEthiopianPhone, type RegistrationView } from "@/features/registration/schema";
import type { TicketSnapshot } from "@/features/admin/types";
import { getMockStore, hasServerSupabaseAdmin } from "@/lib/mock-store";

const EVENT_ID = "adadi-maryam-2026";
const json = (status: number, body: unknown) => Response.json(body, { status });

const input = z.object({
  fullName: z.string().trim().min(3).max(100),
  department: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(10).max(13),
});

const normalizeText = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
const NOT_FOUND = "No registration matches that full name, department, and phone number.";

export const Route = createFileRoute("/api/public/status")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = input.safeParse(await request.json().catch(() => null));
        if (!body.success) return json(404, { error: NOT_FOUND });

        const normalizedPhone = normalizeEthiopianPhone(body.data.phone);
        if (!normalizedPhone) {
          return json(422, {
            error: "Enter a valid phone number: 10 digits like 0900848332 or +251975463421.",
          });
        }

        const normName = normalizeText(body.data.fullName);
        const normDept = normalizeText(body.data.department);

        const ip =
          request.headers.get("cf-connecting-ip") ??
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          request.headers.get("x-real-ip") ??
          "unknown";
        const ipHash = await sha256Hex(`status:${ip}`);

        if (!hasServerSupabaseAdmin()) {
          const store = getMockStore();
          const now = Date.now();
          const recent = store.rateLimits.filter(
            (r) => r.bucket === "status" && r.key_hash === ipHash && r.created_at >= now - 900e3,
          );
          if (recent.length >= 20) {
            return json(429, { error: "Too many lookups. Please wait 15 minutes." });
          }
          store.rateLimits.push({ bucket: "status", key_hash: ipHash, created_at: now });

          const r = store.registrations.find(
            (reg) =>
              reg.phone === normalizedPhone &&
              normalizeText(reg.full_name) === normName &&
              normalizeText(reg.department) === normDept,
          );
          if (!r) return json(404, { error: NOT_FOUND });

          let ticket: RegistrationView["ticket"];
          if (r.status === "APPROVED") {
            const t = store.tickets.find((tk) => tk.registration_id === r.id);
            if (t && t.qrToken) {
              ticket = {
                id: t.id,
                number: t.number,
                qrToken: t.qrToken,
                status: t.status,
                snapshot: t.snapshot,
              };
            }
          }
          const view: RegistrationView = {
            reference: r.reference,
            fullName: r.full_name,
            department: r.department,
            submittedAt: r.submitted_at,
            status: r.status,
            paymentStatus: r.payment_status,
            ...(r.status === "REJECTED" && r.rejection_reason
              ? { feedback: r.rejection_reason }
              : {}),
            ...(ticket ? { ticket } : {}),
          };
          return Response.json(view, { headers: { "Cache-Control": "no-store" } });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const since = new Date(Date.now() - 900e3).toISOString();
        const { count } = await supabaseAdmin
          .from("rate_limits")
          .select("id", { count: "exact", head: true })
          .eq("bucket", "status")
          .eq("key_hash", ipHash)
          .gte("created_at", since);
        if ((count ?? 0) >= 20) {
          return json(429, { error: "Too many lookups. Please wait 15 minutes." });
        }
        await supabaseAdmin.from("rate_limits").insert({ bucket: "status", key_hash: ipHash });

        const { data: r } = await supabaseAdmin
          .from("registrations")
          .select(
            "id, reference, full_name, department, submitted_at, status, payment_status, rejection_reason",
          )
          .eq("event_id", EVENT_ID)
          .eq("phone", normalizedPhone)
          .maybeSingle();

        if (
          !r ||
          normalizeText(r.full_name) !== normName ||
          normalizeText(r.department) !== normDept
        ) {
          return json(404, { error: NOT_FOUND });
        }

        let ticket: RegistrationView["ticket"];
        if (r.status === "APPROVED") {
          const { data: t } = await supabaseAdmin
            .from("tickets")
            .select("id,ticket_number,qr_token,status,snapshot")
            .eq("registration_id", r.id)
            .maybeSingle();
          if (t && t.qr_token) {
            ticket = {
              id: t.id,
              number: t.ticket_number,
              qrToken: t.qr_token,
              status: t.status,
              snapshot: t.snapshot as TicketSnapshot,
            };
          }
        }
        const view: RegistrationView = {
          reference: r.reference,
          fullName: r.full_name,
          department: r.department,
          submittedAt: r.submitted_at,
          status: r.status,
          paymentStatus: r.payment_status,
          ...(r.status === "REJECTED" && r.rejection_reason
            ? { feedback: r.rejection_reason }
            : {}),
          ...(ticket ? { ticket } : {}),
        };
        return Response.json(view, { headers: { "Cache-Control": "no-store" } });
      },
    },
  },
});
