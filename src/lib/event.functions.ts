import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  countMockReservedSeats,
  getMockStore,
  getServerSupabasePublishableKey,
  getServerSupabaseUrl,
  hasServerSupabaseAdmin,
  hasServerSupabasePublic,
} from "./mock-store";

export const publicContent = createServerFn({ method: "GET" }).handler(async () => {
  if (!hasServerSupabasePublic()) {
    const store = getMockStore();
    return {
      event: store.event,
      media: [...store.media].sort((a, b) => a.position - b.position),
      reserved: countMockReservedSeats(),
    };
  }

  const url = getServerSupabaseUrl()!;
  const key = getServerSupabasePublishableKey()!;
  const s = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });

  const [event, media, seats] = await Promise.all([
    s.from("events").select("*").eq("id", "adadi-maryam-2026").single(),
    s.from("event_media").select("*").order("position").order("id").limit(300),
    s.rpc("public_reserved_seats"),
  ]);

  if (event.error || media.error || seats.error) {
    throw new Error("Event information is unavailable");
  }

  const canAdmin = hasServerSupabaseAdmin();
  const supabaseAdmin = canAdmin
    ? (await import("@/integrations/supabase/client.server")).supabaseAdmin
    : null;

  let eventData = event.data;
  const legacyFee = eventData.transport_fee === 999 && eventData.other_fees === 0;
  const legacySchedule =
    eventData.departure_time === "3:00 AM" &&
    new Date(eventData.starts_at).toISOString() === "2026-12-12T00:00:00.000Z";
  if (legacyFee || legacySchedule) {
    const patch = {
      ...(legacyFee ? { transport_fee: 1000 } : {}),
      ...(legacySchedule
        ? { starts_at: "2026-12-12T09:00:00+03:00", departure_time: "9:00 AM" }
        : {}),
    };
    eventData = { ...eventData, ...patch };
    if (supabaseAdmin) {
      try {
        await supabaseAdmin.from("events").update(patch).eq("id", "adadi-maryam-2026");
      } catch {
        // Non-fatal: patched values are still returned if admin update is unavailable.
      }
    }
  }

  const sampleVideos = media.data.filter(
    (m) => m.kind === "video" && m.caption.trim().toLowerCase() === "sample video tiktok",
  );
  if (sampleVideos.length && supabaseAdmin) {
    try {
      await supabaseAdmin
        .from("event_media")
        .delete()
        .in(
          "id",
          sampleVideos.map((m) => m.id),
        );
    } catch {
      // Non-fatal if cleanup is unavailable.
    }
  }

  const browser = new URL(
    process.env["VITE_SUPABASE_URL"] || import.meta.env["VITE_SUPABASE_URL"] || url,
  );
  const signed = await Promise.all(
    media.data
      .filter((m) => m.caption.trim().toLowerCase() !== "sample video tiktok")
      .map(async (m) => {
        if (!m.storage_path || !supabaseAdmin) return m;
        const r = await supabaseAdmin.storage
          .from("event-media")
          .createSignedUrl(m.storage_path, 3600);
        if (r.error) return null;
        const u = new URL(r.data.signedUrl);
        u.protocol = browser.protocol;
        u.host = browser.host;
        return { ...m, url: u.toString() };
      }),
  );

  return {
    event: eventData,
    media: signed.filter((m) => m !== null),
    reserved: seats.data,
  };
});
