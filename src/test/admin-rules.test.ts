import { describe, it, expect } from "vitest";
import { decisionSchema, eventSchema, csvCell } from "@/features/admin/schema";
const id = "21db9586-789b-4c81-a2c1-cb7f11d1c045";
describe("Administrator decision rules", () => {
  it("cannot approve without reviewed payment evidence", () => {
    expect(decisionSchema.safeParse({ id, approve: true, reviewed: false }).success).toBe(false);
    expect(decisionSchema.safeParse({ id, approve: true, reviewed: true }).success).toBe(true);
  });
  it("requires a reason to reject a student", () => {
    expect(
      decisionSchema.safeParse({ id, approve: false, reviewed: false, reason: "" }).success,
    ).toBe(false);
    expect(
      decisionSchema.safeParse({
        id,
        approve: false,
        reviewed: false,
        reason: "Payment evidence is not legible",
      }).success,
    ).toBe(true);
  });
  it("rejects negative fees and zero capacity", () => {
    const data = {
      title: "Adadi Maryam",
      description: "Excursion",
      starts_at: "2026-12-12T09:00:00+03:00",
      departure_time: "9:00 AM",
      departure_location: "AUWC Campus",
      return_info: "Back 13 December",
      transport_fee: 1000,
      other_fees: 0,
      registration_deadline: "",
      capacity: 300,
      status: "open",
      announcements: [],
    };
    expect(eventSchema.safeParse(data).success).toBe(true);
    expect(eventSchema.safeParse({ ...data, capacity: 0 }).success).toBe(false);
    expect(eventSchema.safeParse({ ...data, transport_fee: -1 }).success).toBe(false);
  });
  it("escapes spreadsheet formulas in exported student values", () => {
    expect(csvCell("=SUM(1,2)")).toBe('"\'=SUM(1,2)"');
    expect(csvCell('A "student"')).toBe('"A ""student"""');
  });
});
