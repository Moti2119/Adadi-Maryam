import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { sniffImage } from "@/features/registration/crypto";
import {
  addMockAudit,
  bytesToDataUrl,
  getServerSupabasePublishableKey,
  getServerSupabaseUrl,
  hasServerSupabasePublic,
} from "@/lib/mock-store";

export const Route = createFileRoute("/api/public/admin-media")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
        if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });

        if (!hasServerSupabasePublic()) {
          if (token !== "mock-admin-token") {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
          }
          const fd = await request.formData().catch(() => null);
          const file = fd?.get("file");
          if (!(file instanceof File) || file.size === 0 || file.size > 25 * 1024 * 1024) {
            return Response.json({ error: "Select a supported file under 25 MB" }, { status: 422 });
          }
          const bytes = new Uint8Array(await file.arrayBuffer());
          let type: string | null = sniffImage(bytes);
          if (type && file.size > 5 * 1024 * 1024) {
            return Response.json({ error: "Image must be under 5 MB" }, { status: 422 });
          }
          if (
            !type &&
            file.type === "video/mp4" &&
            String.fromCharCode(...bytes.slice(4, 8)) === "ftyp"
          ) {
            type = "video/mp4";
          }
          if (
            !type &&
            file.type === "video/webm" &&
            bytes[0] === 0x1a &&
            bytes[1] === 0x45 &&
            bytes[2] === 0xdf &&
            bytes[3] === 0xa3
          ) {
            type = "video/webm";
          }
          if (!type) {
            return Response.json(
              { error: "Use a real JPG, PNG, WebP, MP4 or WebM file" },
              { status: 422 },
            );
          }
          const path = `adadi-maryam-2026/${crypto.randomUUID()}.${type.split("/")[1]}`;
          addMockAudit("mock-admin", "media.uploaded", path);
          return Response.json({ path, url: bytesToDataUrl(bytes, type) });
        }

        const url = getServerSupabaseUrl()!;
        const key = getServerSupabasePublishableKey()!;
        const s = createClient<Database>(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: { headers: { Authorization: `Bearer ${token}` } },
        });
        const user = await s.auth.getUser(token);
        if (user.error || !user.data.user) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }
        const role = await s.rpc("has_role", { _user_id: user.data.user.id, _role: "admin" });
        if (role.error || !role.data) {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const fd = await request.formData().catch(() => null);
        const file = fd?.get("file");
        if (!(file instanceof File) || file.size === 0 || file.size > 25 * 1024 * 1024) {
          return Response.json({ error: "Select a supported file under 25 MB" }, { status: 422 });
        }
        const bytes = new Uint8Array(await file.arrayBuffer());
        let type: string | null = sniffImage(bytes);
        if (type && file.size > 5 * 1024 * 1024) {
          return Response.json({ error: "Image must be under 5 MB" }, { status: 422 });
        }
        if (
          !type &&
          file.type === "video/mp4" &&
          String.fromCharCode(...bytes.slice(4, 8)) === "ftyp"
        ) {
          type = "video/mp4";
        }
        if (
          !type &&
          file.type === "video/webm" &&
          bytes[0] === 0x1a &&
          bytes[1] === 0x45 &&
          bytes[2] === 0xdf &&
          bytes[3] === 0xa3
        ) {
          type = "video/webm";
        }
        if (!type) {
          return Response.json(
            { error: "Use a real JPG, PNG, WebP, MP4 or WebM file" },
            { status: 422 },
          );
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const path = `adadi-maryam-2026/${crypto.randomUUID()}.${type.split("/")[1]}`;
        const upload = await supabaseAdmin.storage
          .from("event-media")
          .upload(path, bytes, { contentType: type });
        if (upload.error) {
          return Response.json({ error: "Media upload failed. Please retry." }, { status: 502 });
        }
        await supabaseAdmin.from("audit_logs").insert({
          actor: user.data.user.id,
          action: "media.uploaded",
          target: path,
        });
        const base = import.meta.env["VITE_SUPABASE_URL"] || url;
        return Response.json({
          path,
          url: `${base}/storage/v1/object/public/event-media/${path}`,
        });
      },
    },
  },
});
