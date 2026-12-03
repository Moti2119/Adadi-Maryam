import type {
  EventRow,
  MediaRow,
  Registration,
  TicketSnapshot,
  TicketView,
} from "@/features/admin/types";
import type { Json } from "@/integrations/supabase/types";

export type MockRegistrationRecord = Registration & {
  access_hash: string;
  request_id: string;
  proof_data_url: string;
};

export type MockTicketRecord = TicketView & {
  registration_id: string;
  qr_token_hash: string;
  issued_at: string;
};

export type MockAuditRecord = {
  id: number;
  actor: string;
  action: string;
  target: string | null;
  details: NonNullable<Json>;
  created_at: string;
};

export type MockRateLimitRecord = {
  bucket: string;
  key_hash: string;
  created_at: number;
};

export type MockStore = {
  event: EventRow;
  media: MediaRow[];
  registrations: MockRegistrationRecord[];
  tickets: MockTicketRecord[];
  auditLogs: MockAuditRecord[];
  rateLimits: MockRateLimitRecord[];
  nextAuditId: number;
};

const STORE_KEY = "__adadiMaryamMockStore";

function createInitialStore(): MockStore {
  return {
    event: {
      id: "adadi-maryam-2026",
      title: "Pilgrimage to Adadi Maryam",
      description: "Gibi Gubae student excursion to the rock-hewn church of Adadi Maryam.",
      starts_at: "2026-12-12T09:00:00+03:00",
      departure_time: "9:00 AM",
      departure_location: "AUWC Campus",
      return_info: "Back on campus Sunday, 13 December",
      transport_fee: 1000,
      other_fees: 0,
      currency: "ETB",
      capacity: 300,
      registration_deadline: "2026-12-11T18:00:00+03:00",
      status: "open",
      announcements: [],
      updated_at: new Date().toISOString(),
    },
    media: [],
    registrations: [],
    tickets: [],
    auditLogs: [],
    rateLimits: [],
    nextAuditId: 1,
  };
}

export function getMockStore(): MockStore {
  const g = globalThis as Record<string, unknown>;
  if (!g[STORE_KEY]) {
    g[STORE_KEY] = createInitialStore();
  }
  return g[STORE_KEY] as MockStore;
}

function readRuntimeEnv(key: string): string | undefined {
  const cfEnv = (globalThis as { __env__?: Record<string, unknown> }).__env__;
  const fromCf = cfEnv && typeof cfEnv[key] === "string" ? (cfEnv[key] as string) : undefined;
  const fromProcess =
    typeof process !== "undefined" && typeof process.env?.[key] === "string"
      ? process.env[key]
      : undefined;
  const fromMeta =
    typeof import.meta !== "undefined" &&
    import.meta.env &&
    typeof import.meta.env[key] === "string"
      ? (import.meta.env[key] as string)
      : undefined;
  return fromProcess || fromCf || fromMeta;
}

export function getServerSupabaseUrl(): string | undefined {
  return readRuntimeEnv("SUPABASE_URL") || readRuntimeEnv("VITE_SUPABASE_URL");
}

export function getServerSupabasePublishableKey(): string | undefined {
  return (
    readRuntimeEnv("SUPABASE_PUBLISHABLE_KEY") || readRuntimeEnv("VITE_SUPABASE_PUBLISHABLE_KEY")
  );
}

export function hasServerSupabasePublic(): boolean {
  return Boolean(getServerSupabaseUrl() && getServerSupabasePublishableKey());
}

export function hasServerSupabaseAdmin(): boolean {
  return Boolean(getServerSupabaseUrl() && readRuntimeEnv("SUPABASE_SERVICE_ROLE_KEY"));
}

export function addMockAudit(
  actor: string,
  action: string,
  target: string | null = null,
  details: NonNullable<Json> = {},
): void {
  const store = getMockStore();
  store.auditLogs.unshift({
    id: store.nextAuditId++,
    actor,
    action,
    target,
    details,
    created_at: new Date().toISOString(),
  });
  if (store.auditLogs.length > 500) {
    store.auditLogs.length = 500;
  }
}

export function countMockReservedSeats(): number {
  const store = getMockStore();
  return store.tickets.filter((t) => t.status === "valid" || t.status === "used").length;
}

export function buildTicketSnapshot(reg: Registration, event: EventRow): TicketSnapshot {
  return {
    fullName: reg.full_name,
    department: reg.department,
    year: reg.year_of_study,
    reference: reg.reference,
    title: event.title,
    startsAt: event.starts_at,
    location: event.departure_location,
    departureTime: event.departure_time,
  };
}

export function bytesToDataUrl(bytes: Uint8Array, mimeType: string): string {
  const CHUNK = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return `data:${mimeType};base64,${btoa(binary)}`;
}
