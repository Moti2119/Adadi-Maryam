import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { publicContent } from "@/lib/event.functions";
import { EVENT, EVENT_INFO } from "./event";
export const contentOptions = queryOptions({
  queryKey: ["public-content"],
  queryFn: () => publicContent(),
  staleTime: 10000,
  refetchInterval: 30000,
});
export function useEvent() {
  const { data } = useSuspenseQuery(contentOptions);
  const e = data.event;
  const date = new Date(e.starts_at);
  const label = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  const confirmed = date.toISOString() === "2026-12-12T06:00:00.000Z";
  return {
    ...EVENT,
    title: e.title,
    dateISO: e.starts_at,
    dateLabel: confirmed ? EVENT.dateLabel : label,
    travelDate: confirmed
      ? EVENT.travelDate
      : new Intl.DateTimeFormat("en-GB", {
          timeZone: "Africa/Addis_Ababa",
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(date),
    departureTime: e.departure_time,
    meetingPoint: e.departure_location,
    returnLabel: e.return_info,
    fee: e.transport_fee + e.other_fees,
    description: e.description,
    capacity: e.capacity,
    reserved: data.reserved,
    remaining: e.capacity === null ? null : Math.max(0, e.capacity - data.reserved),
    deadline: e.registration_deadline,
    open: e.status === "open",
    announcements:
      Array.isArray(e.announcements) && e.announcements.length
        ? e.announcements.map(String)
        : EVENT_INFO.announcements,
    media: data.media,
  };
}
