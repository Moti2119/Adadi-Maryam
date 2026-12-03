import type { Tables } from '@/integrations/supabase/types';
export type Registration = Omit<Tables<'registrations'>,'access_hash'|'request_id'>;
export type TicketSnapshot={ fullName:string;department:string;year:string;reference:string;title:string;startsAt:string;location:string;departureTime:string };
export type TicketView={id:string;number:string;qrToken:string;status:string;snapshot:TicketSnapshot};
export type EventRow=Tables<'events'>;
export type MediaRow=Tables<'event_media'>;
export function meta(title:string,description:string) {return {meta:[{title:title+' — Gibi Gubae Administration'},{name:'description',content:description},{property:'og:title',content:title+' — Adadi Maryam'},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'},{name:'robots',content:'noindex,nofollow'}]};}
