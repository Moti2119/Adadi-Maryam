import { createServerFn, createMiddleware } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { decisionSchema, eventSchema, mediaSchema } from "@/features/admin/schema";
import { sha256Hex } from "@/features/registration/crypto";
import type { Registration, TicketView, TicketSnapshot } from "@/features/admin/types";
import { z } from "zod";
import {
  addMockAudit,
  buildTicketSnapshot,
  countMockReservedSeats,
  getMockStore,
  hasServerSupabasePublic,
} from "./mock-store";

const adminOnly = createMiddleware({ type: "function" })
  .middleware([requireSupabaseAuth])
  .server(async ({ context, next }) => {
    if (!hasServerSupabasePublic()) {
      return next({ context });
    }
    const { data, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error || !data) throw new Error("Administrator access required");
    return next({ context });
  });

export const adminSession = createServerFn({ method: "GET" })
  .middleware([adminOnly])
  .handler(async ({ context }) => ({ userId: context.userId }));

export const adminOverview = createServerFn({ method: "GET" })
  .middleware([adminOnly])
  .handler(async ({ context }) => {
    if (!hasServerSupabasePublic()) {
      const store = getMockStore();
      const total = store.registrations.length;
      const pending = store.registrations.filter((r) => r.status === "PENDING").length;
      const approved = store.registrations.filter((r) => r.status === "APPROVED").length;
      const rejected = store.registrations.filter((r) => r.status === "REJECTED").length;
      const reserved = countMockReservedSeats();
      const verified = store.registrations.filter((r) => r.payment_status === "VERIFIED").length;
      const event = store.event;
      return {
        total,
        pending,
        approved,
        rejected,
        reserved,
        verified,
        verifiedAmount: verified * (event.transport_fee + event.other_fees),
        capacity: event.capacity,
        remaining: event.capacity === null ? null : event.capacity - reserved,
        event,
      };
    }

    const s = context.supabase;
    const count = async (status?: "PENDING" | "APPROVED" | "REJECTED") => {
      let q = s
        .from("registrations")
        .select("id", { count: "exact", head: true })
        .eq("event_id", "adadi-maryam-2026");
      if (status) q = q.eq("status", status);
      const r = await q;
      if (r.error) throw new Error("Unable to read registrations");
      return r.count ?? 0;
    };
    const [total, pending, approved, rejected, event, tickets, verified] = await Promise.all([
      count(),
      count("PENDING"),
      count("APPROVED"),
      count("REJECTED"),
      s.from("events").select("*").eq("id", "adadi-maryam-2026").single(),
      s
        .from("tickets")
        .select("id", { count: "exact", head: true })
        .in("status", ["valid", "used"]),
      s
        .from("registrations")
        .select("id", { count: "exact", head: true })
        .eq("payment_status", "VERIFIED"),
    ]);
    if (event.error || tickets.error || verified.error) {
      throw new Error("Unable to read dashboard");
    }
    return {
      total,
      pending,
      approved,
      rejected,
      reserved: tickets.count ?? 0,
      verified: verified.count ?? 0,
      verifiedAmount: (verified.count ?? 0) * (event.data.transport_fee + event.data.other_fees),
      capacity: event.data.capacity,
      remaining: event.data.capacity === null ? null : event.data.capacity - (tickets.count ?? 0),
      event: event.data,
    };
  });

export const listRegistrations = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .inputValidator((v) =>
    z
      .object({
        search: z.string().max(100).default(""),
        status: z.enum(["ALL", "PENDING", "APPROVED", "REJECTED"]).default("ALL"),
        page: z.number().int().min(0),
        sort: z.enum(["submitted_at", "full_name", "reference"]).default("submitted_at"),
        ascending: z.boolean().default(false),
      })
      .parse(v),
  )
  .handler(async ({ data, context }) => {
    if (!hasServerSupabasePublic()) {
      const store = getMockStore();
      const term = data.search
        .replace(/[^\p{L}\p{N}\s-]/gu, "")
        .trim()
        .toLowerCase();
      let filtered = store.registrations.filter((r) => {
        if (data.status !== "ALL" && r.status !== data.status) return false;
        if (!term) return true;
        return (
          r.full_name.toLowerCase().includes(term) ||
          r.reference.toLowerCase().includes(term) ||
          r.phone.toLowerCase().includes(term) ||
          r.department.toLowerCase().includes(term)
        );
      });
      filtered = [...filtered].sort((a, b) => {
        const av = String(a[data.sort]);
        const bv = String(b[data.sort]);
        return data.ascending ? av.localeCompare(bv) : bv.localeCompare(av);
      });
      const slice = filtered
        .slice(data.page * 20, data.page * 20 + 20)
        .map(({ access_hash: _a, request_id: _r, proof_data_url: _p, ...reg }) => reg);
      return { rows: slice as Registration[], total: filtered.length };
    }

    let q = context.supabase
      .from("registrations")
      .select(
        "id,event_id,reference,full_name,phone,department,year_of_study,submitted_at,payment_status,status,proof_path,decided_by,decided_at,rejection_reason,proof_reviewed_by,proof_reviewed_at",
        { count: "exact" },
      )
      .eq("event_id", "adadi-maryam-2026");
    if (data.status !== "ALL") q = q.eq("status", data.status);
    const term = data.search.replace(/[^\p{L}\p{N}\s-]/gu, "").trim();
    if (term) {
      q = q.or(
        `full_name.ilike.%${term}%,reference.ilike.%${term}%,phone.ilike.%${term}%,department.ilike.%${term}%`,
      );
    }
    const r = await q
      .order(data.sort, { ascending: data.ascending })
      .order("id")
      .range(data.page * 20, data.page * 20 + 19);
    if (r.error) throw new Error("Could not load registrations");
    return { rows: r.data as Registration[], total: r.count ?? 0 };
  });

export const registrationDetail = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .inputValidator((v) => z.object({ id: z.string().uuid() }).parse(v))
  .handler(async ({ data, context }) => {
    if (!hasServerSupabasePublic()) {
      const store = getMockStore();
      const found = store.registrations.find((item) => item.id === data.id);
      if (!found) throw new Error("Registration not found");
      addMockAudit(context.userId, "payment.opened", found.reference);
      const { access_hash: _a, request_id: _r, proof_data_url, ...reg } = found;
      return { registration: reg as Registration, proofUrl: proof_data_url };
    }

    const { data: r, error } = await context.supabase
      .from("registrations")
      .select(
        "id,event_id,reference,full_name,phone,department,year_of_study,submitted_at,payment_status,status,proof_path,decided_by,decided_at,rejection_reason,proof_reviewed_by,proof_reviewed_at",
      )
      .eq("id", data.id)
      .single();
    if (error) throw new Error("Registration not found");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const proof = await supabaseAdmin.storage
      .from("payment-proofs")
      .createSignedUrl(r.proof_path, 120);
    if (proof.error) throw new Error("Payment screenshot could not be opened");
    const url = new URL(proof.data.signedUrl);
    const browserBase = new URL(
      import.meta.env["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"] || url.origin,
    );
    url.protocol = browserBase.protocol;
    url.host = browserBase.host;
    await supabaseAdmin.from("audit_logs").insert({
      actor: context.userId,
      action: "payment.opened",
      target: r.reference,
    });
    return { registration: r as Registration, proofUrl: url.toString() };
  });

export const decideRegistration = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .inputValidator((v) => decisionSchema.parse(v))
  .handler(async ({ data, context }) => {
    if (!hasServerSupabasePublic()) {
      const store = getMockStore();
      const r = store.registrations.find((item) => item.id === data.id);
      if (!r) throw new Error("Registration not found");
      if (data.approve && r.status === "APPROVED") {
        const existingTicket = store.tickets.find((t) => t.registration_id === r.id);
        if (!existingTicket) {
          throw new Error("Approved registration has no ticket; reconciliation required");
        }
        return { status: "APPROVED", ticket_number: existingTicket.number, repeated: true };
      }
      if (r.status !== "PENDING") throw new Error("Registration is no longer pending");

      const now = new Date().toISOString();
      if (data.approve) {
        if (!data.reviewed) throw new Error("Review the payment screenshot before approval");
        r.proof_reviewed_by = context.userId;
        r.proof_reviewed_at = now;
        addMockAudit(context.userId, "payment.reviewed", r.id);

        if (store.event.capacity === null) {
          throw new Error("Set the confirmed event capacity before approving");
        }
        const reserved = countMockReservedSeats();
        if (reserved >= store.event.capacity) throw new Error("No available seats");

        const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
          b.toString(16).padStart(2, "0"),
        ).join("");
        const ticketNumber = `ADM-2026-${String(reserved + 1).padStart(4, "0")}-${crypto
          .randomUUID()
          .replaceAll("-", "")
          .slice(0, 6)}`;
        store.tickets.unshift({
          id: crypto.randomUUID(),
          registration_id: r.id,
          number: ticketNumber,
          qrToken: token,
          qr_token_hash: await sha256Hex(token),
          issued_at: now,
          status: "valid",
          snapshot: buildTicketSnapshot(r, store.event),
        });
        r.status = "APPROVED";
        r.payment_status = "VERIFIED";
        r.decided_by = context.userId;
        r.decided_at = now;
        r.rejection_reason = null;
        addMockAudit(context.userId, "registration.approved", r.reference, {
          ticket_number: ticketNumber,
        });
        return { status: "APPROVED", ticket_number: ticketNumber, repeated: false };
      }

      if (data.reason.trim().length < 3) throw new Error("A rejection reason is required");
      r.status = "REJECTED";
      r.payment_status = "REJECTED";
      r.rejection_reason = data.reason.trim();
      r.decided_by = context.userId;
      r.decided_at = now;
      addMockAudit(context.userId, "registration.rejected", r.reference, {
        reason: r.rejection_reason,
      });
      return { status: "REJECTED", ticket_number: null, repeated: false };
    }

    if (data.approve) {
      const reviewed = await context.supabase.rpc("admin_review_proof", { _id: data.id });
      if (reviewed.error) throw new Error("Could not record payment review");
    }
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    const { data: result, error } = await context.supabase.rpc("admin_decide_registration", {
      _id: data.id,
      _approve: data.approve,
      _reason: data.reason,
      _reviewed: data.reviewed,
      _token: token,
      _hash: await sha256Hex(token),
    });
    if (error) throw new Error(error.message);
    return result;
  });

export const listTickets = createServerFn({ method: "GET" })
  .middleware([adminOnly])
  .handler(async ({ context }) => {
    if (!hasServerSupabasePublic()) {
      const store = getMockStore();
      return store.tickets.map((t) => ({
        id: t.id,
        number: t.number,
        qrToken: t.qrToken,
        status: t.status,
        snapshot: t.snapshot,
      })) satisfies TicketView[];
    }

    const rows: TicketView[] = [];
    for (let offset = 0; offset < 100000; offset += 1000) {
      const { data, error } = await context.supabase
        .from("tickets")
        .select("id,ticket_number,qr_token,status,snapshot")
        .order("issued_at", { ascending: false })
        .order("id")
        .range(offset, offset + 999);
      if (error) throw new Error("Could not read tickets");
      rows.push(
        ...data.map((t) => ({
          id: t.id,
          number: t.ticket_number,
          qrToken: t.qr_token ?? "",
          status: t.status,
          snapshot: t.snapshot as TicketSnapshot,
        })),
      );
      if (data.length < 1000) break;
    }
    return rows;
  });

export const updateEvent = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .inputValidator((v) => eventSchema.parse(v))
  .handler(async ({ context, data }) => {
    if (!hasServerSupabasePublic()) {
      const store = getMockStore();
      const reserved = countMockReservedSeats();
      if (data.capacity !== null && data.capacity < reserved) {
        throw new Error("Capacity cannot be below reserved seats");
      }
      store.event = {
        ...store.event,
        title: data.title,
        description: data.description,
        starts_at: data.starts_at,
        departure_time: data.departure_time,
        departure_location: data.departure_location,
        return_info: data.return_info,
        transport_fee: data.transport_fee,
        other_fees: data.other_fees,
        registration_deadline: data.registration_deadline || null,
        capacity: data.capacity,
        announcements: data.announcements,
        status: data.status,
        updated_at: new Date().toISOString(),
      };
      addMockAudit(context.userId, "event.updated", store.event.id);
      return { ok: true };
    }

    const { error } = await context.supabase.rpc("admin_update_event", { _data: data });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const auditEntries = createServerFn({ method: "GET" })
  .middleware([adminOnly])
  .handler(async ({ context }) => {
    if (!hasServerSupabasePublic()) {
      return getMockStore().auditLogs.slice(0, 200);
    }

    const r = await context.supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (r.error) throw new Error("Could not read audit trail");
    return r.data;
  });

export const exportRegistrations = createServerFn({ method: "GET" })
  .middleware([adminOnly])
  .handler(async ({ context }) => {
    if (!hasServerSupabasePublic()) {
      return getMockStore().registrations.map(
        ({ access_hash: _a, request_id: _r, proof_data_url: _p, ...reg }) => reg,
      ) as Registration[];
    }

    const rows: Registration[] = [];
    for (let offset = 0; offset < 100000; offset += 1000) {
      const r = await context.supabase
        .from("registrations")
        .select(
          "id,event_id,reference,full_name,phone,department,year_of_study,submitted_at,payment_status,status,proof_path,decided_by,decided_at,rejection_reason,proof_reviewed_by,proof_reviewed_at",
        )
        .order("id")
        .range(offset, offset + 999);
      if (r.error) throw new Error("Export failed");
      rows.push(...r.data);
      if (r.data.length < 1000) break;
    }
    return rows;
  });

export const saveMedia = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .inputValidator((v) =>
    z
      .object({
        id: z.string().uuid().optional(),
        remove: z.boolean().default(false),
        media: mediaSchema.optional(),
      })
      .parse(v),
  )
  .handler(async ({ data, context }) => {
    if (!hasServerSupabasePublic()) {
      const store = getMockStore();
      if (data.remove && data.id) {
        store.media = store.media.filter((m) => m.id !== data.id);
      } else if (data.media) {
        if (data.id) {
          const existing = store.media.find((m) => m.id === data.id);
          if (existing) {
            Object.assign(existing, data.media);
          }
        } else {
          store.media.push({
            id: crypto.randomUUID(),
            event_id: "adadi-maryam-2026",
            kind: data.media.kind,
            url: data.media.url,
            caption: data.media.caption,
            position: data.media.position,
            storage_path: data.media.storage_path,
            created_at: new Date().toISOString(),
          });
        }
      } else {
        throw new Error("Media is required");
      }
      addMockAudit(context.userId, data.remove ? "media.deleted" : "media.saved", data.id ?? "new");
      return { ok: true };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.remove && data.id) {
      const r = await supabaseAdmin.from("event_media").delete().eq("id", data.id);
      if (r.error) throw new Error("Could not remove media");
    } else if (data.media) {
      const r = data.id
        ? await supabaseAdmin.from("event_media").update(data.media).eq("id", data.id)
        : await supabaseAdmin
            .from("event_media")
            .insert({ ...data.media, event_id: "adadi-maryam-2026" });
      if (r.error) throw new Error("Could not save media");
    } else {
      throw new Error("Media is required");
    }
    await supabaseAdmin.from("audit_logs").insert({
      actor: context.userId,
      action: data.remove ? "media.deleted" : "media.saved",
      target: data.id ?? "new",
    });
    return { ok: true };
  });
