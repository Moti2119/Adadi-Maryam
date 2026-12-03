// Phase 1: static event details. Moves to the database in Phase 2.
// Event details confirmed by the organizer on 19 Nov 2026.
export const EVENT = {
  title: "Pilgrimage to Adadi Maryam",
  organizer: "Gibi Gubae Students' Fellowship",
  // Countdown target: the bus leaves at 9:00 AM local time on the travel date.
  dateISO: "2026-12-12T09:00:00+03:00",
  travelDate: "Saturday, 12 December 2026",
  returnDate: "Sunday, 13 December 2026",
  dateLabel: "12–13 December 2026 (two days)",
  departureTime: "9:00 AM",
  returnLabel: "Back on campus Sunday, 13 December",
  // Confirmed by the organizer on 19 Nov 2026.
  meetingPoint: "AUWC Campus",
  distance: "~70 km south-west of Addis Ababa",
  capacity: 300,
  fee: 1000,
  currency: "ETB",
  // Confirmed by the organizer on 20 Nov 2026: two meals included, costs not itemised.
  feeIncludes: ["Round-trip bus transport", "Evening meal (እራት)", "Breakfast (ምሳ)"],
  // Payment details confirmed by the organizer on 20 Nov 2026.
  payment: [
    { method: "Tele Birr", account: "0928555259", name: "Almaz Debela" },
    { method: "CBE", account: "1000283410645", name: "Motuma Desalegn" },
  ],
} as const;

export const EVENT_TIMEZONE = "Africa/Addis_Ababa";

// Practical info shown on the site. Replace freely; none of it changes fees or dates.
export const EVENT_INFO = {
  transport:
    "Chartered bus from AUWC Campus to Adadi Maryam and back. Seats are assigned to approved registrations only.",
  bring: [
    "Student ID card",
    "Your digital ticket (phone or printed)",
    "Gabi or netela and warm clothes for the early start",
    "Comfortable walking shoes",
    "Water bottle and any personal medicine",
  ],
  announcements: [
    "Only students with an approved registration and a valid ticket may board.",
    "The bus leaves at 9:00 AM sharp — please arrive at least 20 minutes early.",
    "Respectful dress is required inside the church.",
  ],
} as const;

// Organizer contact details.
export const CONTACT = {
  phones: [
    { number: "0985450079", name: "D/n Birhan" },
    { number: "0909713152", name: "Elsabet" },
  ],
  socials: [
    { label: "Telegram", href: "https://t.me/AUWC_GG" },
    { label: "TikTok", href: "https://www.tiktok.com/@auwc.gebigubae" },
  ],
} as const;
