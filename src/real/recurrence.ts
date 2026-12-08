import type { Itinerary, Leg, RouteSchedule, RouteSegmentSignature, SavedJourney } from '../../shared/types';

// The service operates in the Barcelona time zone independently of the phone's settings.
const ZONE = 'Europe/Madrid';
const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  hourCycle: 'h23',
});
function parts(instant: Date) {
  const values = Object.fromEntries(formatter.formatToParts(instant).map(part => [part.type, part.value]));
  return { year: Number(values.year), month: Number(values.month), day: Number(values.day),
    hour: Number(values.hour), minute: Number(values.minute) };
}
function pad(value: number) { return String(value).padStart(2, '0'); }
export function dateInBarcelona(instant: Date): string {
  const p = parts(instant);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}
export function timeInBarcelona(instant: Date): string {
  const p = parts(instant);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}
function calendarStart(date: string, time: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  const wanted = Date.UTC(year, month - 1, day, hour, minute);
  let timestamp = wanted;
  for (let attempt = 0; attempt < 4; attempt++) {
    const p = parts(new Date(timestamp));
    const actual = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    timestamp += wanted - actual;
  }
  return new Date(timestamp);
}
export const WEEKDAYS: RouteSchedule = { days: [1, 2, 3, 4, 5], time: '08:00' };
export function validSchedule(value: unknown): value is RouteSchedule {
  if (!value || typeof value !== 'object') return false;
  const schedule = value as RouteSchedule;
  return Array.isArray(schedule.days) && schedule.days.length > 0 && schedule.days.length <= 7 &&
    schedule.days.every(day => Number.isInteger(day) && day >= 1 && day <= 7) &&
    new Set(schedule.days).size === schedule.days.length &&
    typeof schedule.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(schedule.time);
}
function legStop(leg: Leg, end: 'from' | 'to'): string {
  return (end === 'from' ? leg.from.id : leg.to.id).trim();
}
export function signatureOf(itinerary: Itinerary): RouteSegmentSignature[] {
  return itinerary.legs.filter(leg => leg.mode !== 'WALK').map(leg => ({
    routeName: (leg.routeName ?? '').trim(), fromStop: legStop(leg, 'from'), toStop: legStop(leg, 'to'),
  }));
}
export function sameSignature(a: RouteSegmentSignature[], b: RouteSegmentSignature[]): boolean {
  return a.length === b.length && a.every((segment, i) => segment.routeName === b[i].routeName &&
    segment.fromStop === b[i].fromStop && segment.toStop === b[i].toStop);
}
export function selectExactItinerary(options: Itinerary[], signature: RouteSegmentSignature[], start: string): Itinerary | null {
  const matches = options.filter(option => sameSignature(signatureOf(option), signature));
  if (!matches.length) return null;
  return [...matches].sort((a, b) => Math.abs(Date.parse(a.startTime) - Date.parse(start)) - Math.abs(Date.parse(b.startTime) - Date.parse(start)))[0];
}
export function usableCachedItinerary(item: Itinerary | undefined, route: SavedJourney, occurrence: Occurrence, now: Date): item is Itinerary {
  if (!item) return false;
  const age=now.getTime()-Date.parse(item.fetchedAt);
  return age>=0 && age<60000 && Date.parse(item.endTime)>now.getTime() &&
    dateInBarcelona(new Date(item.startTime))===occurrence.date &&
    Math.abs(Date.parse(item.startTime)-Date.parse(occurrence.start))<60000 &&
    sameSignature(signatureOf(item),route.signature);
}
export type Occurrence = { key: string; date: string; start: string; end: string; active: boolean; withinWindow: boolean };
export function nextOccurrence(journey: Pick<SavedJourney, 'schedule' | 'itinerary'>, now: Date = new Date()): Occurrence | null {
  if (!validSchedule(journey.schedule) || !Number.isFinite(now.getTime())) return null;
  const today = dateInBarcelona(now);
  const [year, month, day] = today.split('-').map(Number);
  const durationMs = Math.max(60_000, Math.min(24 * 3600_000, journey.itinerary.durationSeconds * 1000));
  const entries: Occurrence[] = [];
  for (let delta = -1; delta <= 8; delta++) {
    const date = new Date(Date.UTC(year, month - 1, day + delta));
    const weekday = date.getUTCDay() || 7;
    if (!journey.schedule.days.includes(weekday)) continue;
    const key = date.toISOString().slice(0, 10);
    const start = calendarStart(key, journey.schedule.time);
    const end = new Date(start.getTime() + durationMs);
    if (end.getTime() <= now.getTime()) continue;
    entries.push({ key, date: key, start: start.toISOString(), end: end.toISOString(),
      active: now.getTime() >= start.getTime(), withinWindow: start.getTime() - now.getTime() < 3 * 3600_000 });
  }
  return entries.sort((a, b) => Date.parse(a.start) - Date.parse(b.start))[0] ?? null;
}
export function overlapsJourney(incident: { activePeriods: { start?: string; end?: string }[] }, itinerary: Itinerary): boolean {
  const start = Date.parse(itinerary.startTime), end = Date.parse(itinerary.endTime);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return false;
  return !incident.activePeriods.length || incident.activePeriods.some(period =>
    (!period.start || Date.parse(period.start) <= end) && (!period.end || Date.parse(period.end) >= start));
}
