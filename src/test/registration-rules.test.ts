import { describe, expect, it } from "vitest";
import {
  normalizeEthiopianPhone,
  sanitizePhoneInput,
  studentSchema,
  validateProof,
  MAX_PROOF_MB,
} from "@/features/registration/schema";
import { newAccessCode, newReference, sniffImage } from "@/features/registration/crypto";
import { remaining } from "@/components/public/Countdown";

describe("registration rules", () => {
  it("accepts Ethiopian numbers and normalises to +251", () => {
    expect(normalizeEthiopianPhone("0912345678")).toBe("+251912345678");
    expect(normalizeEthiopianPhone("+251712345678")).toBe("+251712345678");
  });
  it("accepts the organizer's exact local and international examples", () => {
    expect(normalizeEthiopianPhone("0900848332")).toBe("+251900848332");
    expect(normalizeEthiopianPhone("+251975463421")).toBe("+251975463421");
  });
  it("strips letters, spaces, and extra digits from typed phone input", () => {
    expect(sanitizePhoneInput("09473jehgegsy")).toBe("09473");
    expect(sanitizePhoneInput("0900 848 332")).toBe("0900848332");
    expect(sanitizePhoneInput("0900848332999")).toBe("0900848332");
    expect(sanitizePhoneInput("+25197546342199")).toBe("+251975463421");
  });
  it("rejects letters and every other phone format on the shared submission schema", () => {
    for (const phone of [
      "09473jehgegsy",
      "09473jehg2",
      "090084833",
      "09008483322",
      "251975463421",
      "975463421",
      "+251 975463421",
      "0900-848332",
      " 0900848332",
      "0900848332 ",
      "(0900848332)",
    ]) {
      expect(normalizeEthiopianPhone(phone)).toBeNull();
      expect(
        studentSchema.safeParse({
          fullName: "Test Student",
          phone,
          department: "Physics",
          year: "1st year",
        }).success,
      ).toBe(false);
    }
  });
  it("rejects invalid phone numbers", () => {
    expect(normalizeEthiopianPhone("0812345678")).toBeNull();
    expect(normalizeEthiopianPhone("+25191234")).toBeNull();
  });
  it("requires all student fields", () => {
    expect(
      studentSchema.safeParse({ fullName: "", phone: "", department: "", year: "" }).success,
    ).toBe(false);
  });
  it("rejects non-image and oversized screenshots", () => {
    expect(validateProof(new File(["x"], "a.pdf", { type: "application/pdf" }))).not.toBeNull();
    const big = new File([new Uint8Array(MAX_PROOF_MB * 1024 * 1024 + 1)], "a.png", {
      type: "image/png",
    });
    expect(validateProof(big)).not.toBeNull();
  });
  it("detects fake images by content", () => {
    expect(sniffImage(new TextEncoder().encode("not an image at all"))).toBeNull();
    expect(sniffImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0, 0, 0, 0, 0]))).toBe(
      "image/png",
    );
  });
  it("generates references and long access codes", () => {
    expect(newReference()).toMatch(/^ADM-[A-Z2-9]{6}$/);
    expect(newAccessCode()).toMatch(/^([A-Z2-9]{5}-){3}[A-Z2-9]{5}$/);
  });
  it("countdown ends at 9:00 AM Addis time on 12 Dec", () => {
    expect(remaining("2026-12-12T09:00:00+03:00", Date.parse("2026-12-12T06:00:00Z")).done).toBe(
      true,
    );
    expect(remaining("2026-12-12T09:00:00+03:00", Date.parse("2026-12-12T05:59:00Z")).minutes).toBe(
      1,
    );
  });
});
