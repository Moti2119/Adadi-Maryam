import { z } from "zod";

export const YEARS = [
  "1st year",
  "2nd year",
  "3rd year",
  "4th year",
  "5th year",
  "Graduate",
] as const;
export const MAX_PROOF_MB = 5;
export const ACCEPTED_PROOF_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/** Accept only unformatted local or +251 Ethiopian mobile numbers. */
export function normalizeEthiopianPhone(raw: string): string | null {
  const m = raw.match(/^(?:\+251|0)([79]\d{8})$/);
  return m ? `+251${m[1]}` : null;
}

/** Strip any non-digit characters (allowing only an optional leading '+') while typing. */
export function sanitizePhoneInput(raw: string): string {
  const hasPlus = raw.startsWith("+");
  const digits = raw.replace(/\D/g, "");
  const maxDigits = hasPlus ? 12 : 10;
  return (hasPlus ? "+" : "") + digits.slice(0, maxDigits);
}

export const studentSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Enter your full name")
    .max(100, "Name is too long")
    .regex(/^[\p{L}\p{M}\s.'-]+$/u, "Use letters only"),
  phone: z
    .string()
    .refine(
      (v) => normalizeEthiopianPhone(v) !== null,
      "Use 10 digits like 0900848332 or +251975463421, without spaces or letters",
    ),
  department: z.string().trim().min(2, "Enter your department").max(80, "Department is too long"),
  year: z.enum(YEARS, { message: "Choose your year of study" }),
});
export type StudentInfo = z.infer<typeof studentSchema>;

export function validateProof(file: File): string | null {
  if (!(ACCEPTED_PROOF_TYPES as readonly string[]).includes(file.type))
    return "Use a JPG, PNG or WebP image.";
  if (file.size > MAX_PROOF_MB * 1024 * 1024) return `Image must be under ${MAX_PROOF_MB} MB.`;
  return null;
}

export type RegistrationStatus = "PENDING" | "APPROVED" | "REJECTED";
export type RegistrationView = {
  reference: string;
  fullName: string;
  department?: string;
  submittedAt: string;
  paymentStatus: "PENDING_VERIFICATION" | "VERIFIED" | "REJECTED";
  status: RegistrationStatus;
  feedback?: string;
  ticket?: import("@/features/admin/types").TicketView;
};
