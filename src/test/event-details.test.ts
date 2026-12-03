import { describe, expect, it } from "vitest";

import { EVENT } from "@/features/events/event";

// The organizer stated these values; the page renders them straight from EVENT.
describe("Confirmed event details", () => {
  it("allows a maximum of 300 students", () => {
    expect(EVENT.capacity).toBe(300);
  });
  it("counts down to the 9:00 AM departure on 12 December 2026", () => {
    expect(EVENT.dateISO).toBe("2026-12-12T09:00:00+03:00");
    expect(
      new Date(EVENT.dateISO).toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa" }),
    ).toBe("12/12/2026, 09:00:00");
    expect(EVENT.departureTime).toBe("9:00 AM");
  });

  it("covers both travel days: depart 12, back on campus 13 December", () => {
    expect(EVENT.travelDate).toContain("12 December 2026");
    expect(EVENT.returnDate).toContain("13 December 2026");
  });

  it("charges a transport fee of 1000 ETB", () => {
    expect(EVENT.fee).toBe(1000);
    expect(EVENT.currency).toBe("ETB");
  });

  it("gathers students at AUWC Campus before departure", () => {
    expect(EVENT.meetingPoint).toBe("AUWC Campus");
  });

  it("lists the organizer's Tele Birr number for the fee", () => {
    const telebirr = EVENT.payment.find((p) => p.method === "Tele Birr");
    expect(telebirr?.account).toBe("0928555259");
    expect(telebirr?.name).toBe("Almaz Debela");
  });

  it("lists the organizer's CBE account for the fee", () => {
    const cbe = EVENT.payment.find((p) => p.method === "CBE");
    expect(cbe?.account).toBe("1000283410645");
    expect(cbe?.name).toBe("Motuma Desalegn");
  });

  it("covers two meals without itemising the spend", () => {
    expect(EVENT.feeIncludes).toContain("Evening meal (እራት)");
    expect(EVENT.feeIncludes).toContain("Breakfast (ምሳ)");
    expect(EVENT.feeIncludes).not.toContain("Bottled water");
    expect(EVENT.feeIncludes).not.toContain("Guided visit");
  });
});
