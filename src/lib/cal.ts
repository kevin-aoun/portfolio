// Kevin's cal.com calendar, through its public API: which times are free, and booking one. No key is needed for a
// public event type. https://cal.com/docs/api-reference/v2
import { person, type Lang } from '../content';

const API = 'https://api.cal.com/v2';
export type Slots = Record<string, string[]>; // free start times by day (YYYY-MM-DD in the visitor's time zone)

export const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export async function freeSlots(from: Date, days: number, signal?: AbortSignal): Promise<Slots> {
  const end = new Date(from);
  end.setDate(end.getDate() + days);
  const q = new URLSearchParams({ eventTypeId: String(person.eventTypeId), start: dayKey(from), end: dayKey(end), timeZone: zone() });
  const res = await fetch(`${API}/slots?${q}`, { headers: { 'cal-api-version': '2024-09-04' }, signal });
  if (!res.ok) throw new Error(`cal.com slots: ${res.status}`);
  const { data } = (await res.json()) as { data: Record<string, { start: string }[]> };
  return Object.fromEntries(Object.entries(data).filter(([, list]) => list.length).map(([day, list]) => [day, list.map((s) => s.start)]));
}

export type Booking = { start: string; name: string; email: string; notes: string; lang: Lang };
// 'taken': someone else got there first, so another time will do. 'unsure': no clear answer, so it may have gone
// through, and trying again could book twice.
export async function book({ start, name, email, notes, lang }: Booking): Promise<'done' | 'taken' | 'unsure'> {
  try {
    const res = await fetch(`${API}/bookings`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cal-api-version': '2024-08-13' },
      body: JSON.stringify({
        start: new Date(start).toISOString(),
        eventTypeId: person.eventTypeId,
        attendee: { name, email, timeZone: zone(), language: lang },
        ...(notes ? { bookingFieldsResponses: { notes } } : {}),
      }),
    });
    if (res.ok) return 'done';
    const body = await res.text();
    return res.status === 409 || /already has booking|not available|no_available/i.test(body) ? 'taken' : 'unsure';
  } catch {
    return 'unsure';
  }
}
// The same slot on cal.com's own page, for when this one fails.
export const calLink = (start?: string) => (start ? `${person.call}?${new URLSearchParams({ slot: new Date(start).toISOString() })}` : person.call);
