import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { sha256Hex } from "@/features/registration/crypto";
import { getMockStore, hasServerSupabaseAdmin } from "@/lib/mock-store";

export const Route = createFileRoute("/api/public/verify")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = z
          .object({ token: z.string().regex(/^[a-f0-9]{64}$/) })
          .safeParse(await request.json().catch(() => null));
        if (!body.success) return Response.json({ valid: false });

        const ip =
          request.headers.get("cf-connecting-ip") ??
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          request.headers.get("x-real-ip") ??
          "unknown";
        const hash = await sha256Hex(`verify:${ip}`);

        if (!hasServerSupabaseAdmin()) {
          const store = getMockStore();
          const now = Date.now();
          const recent = store.rateLimits.filter(
            (r) => r.bucket === "verify" && r.key_hash === hash && r.created_at >= now - 900e3,
          );
          if (recent.length >= 60) {
            return Response.json({ error: "Please wait before trying again" }, { status: 429 });
          }
          store.rateLimits.push({ bucket: "verify", key_hash: hash, created_at: now });

          const tokenHash = await sha256Hex(body.data.token);
          const t = store.tickets.find((tk) => tk.qr_token_hash === tokenHash);
          if (!t) return Response.json({ valid: false });
          return Response.json(
            {
              valid: t.status === "valid",
              number: t.number,
              event: t.snapshot.title || "Adadi Maryam excursion",
              status: t.status === "valid" ? "RESERVED" : t.status.toUpperCase(),
            },
            { headers: { "Cache-Control": "no-store" } },
          );
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const since = new Date(Date.now() - 900e3).toISOString();
        const limit = await supabaseAdmin
          .from("rate_limits")
          .select("id", { count: "exact", head: true })
          .eq("bucket", "verify")
          .eq("key_hash", hash)
          .gte("created_at", since);
        if (limit.error) {
          return Response.json({ error: "Verification unavailable" }, { status: 503 });
        }
        if ((limit.count ?? 0) >= 60) {
          return Response.json({ error: "Please wait before trying again" }, { status: 429 });
        }
        await supabaseAdmin.from("rate_limits").insert({ bucket: "verify", key_hash: hash });

        const { data: t, error } = await supabaseAdmin
          .from("tickets")
          .select("ticket_number,status,snapshot")
          .eq("qr_token_hash", await sha256Hex(body.data.token))
          .maybeSingle();
        if (error) return Response.json({ error: "Verification unavailable" }, { status: 503 });
        if (!t) return Response.json({ valid: false });
        const snap = t.snapshot;
        const title =
          snap &&
          typeof snap === "object" &&
          !Array.isArray(snap) &&
          typeof snap["title"] === "string"
            ? snap["title"]
            : "Adadi Maryam excursion";
        return Response.json(
          {
            valid: t.status === "valid",
            number: t.ticket_number,
            event: title,
            status: t.status === "valid" ? "RESERVED" : t.status.toUpperCase(),
          },
          { headers: { "Cache-Control": "no-store" } },
        );
      },
    },
  },
});
