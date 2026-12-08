import type { Incident, Place, PlanRequest, SavedJourney } from '../shared/types';
import { HttpError } from './http';
function invalid(): never { throw new HttpError(400, 'INVALID_REQUEST', 'Revisa les dades de la consulta.'); }
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
export function place(value: unknown): Place {
  if (!object(value) || typeof value.name !== 'string' || value.name.length > 200 || typeof value.id !== 'string' || value.id.length > 200 ||
    typeof value.lat !== 'number' || typeof value.lon !== 'number' || !Number.isFinite(value.lat) || !Number.isFinite(value.lon) || Math.abs(value.lat) > 90 || Math.abs(value.lon) > 180) invalid();
  return value as Place;
}
export function planRequest(value: unknown): PlanRequest {
  if (!object(value) || typeof value.dateTime !== 'string' || !Number.isFinite(Date.parse(value.dateTime))) invalid();
  return { from: place(value.from), to: place(value.to), dateTime: value.dateTime };
}
export function journeys(value: unknown): SavedJourney[] {
  if (!Array.isArray(value) || value.length > 30) invalid();
  for (const item of value) {
    if (!object(item) || typeof item.id !== 'string' || typeof item.alertsEnabled !== 'boolean' || !object(item.itinerary) || !Array.isArray(item.itinerary.legs) || item.itinerary.legs.length > 50 ||
      typeof item.itinerary.startTime !== 'string' || typeof item.itinerary.endTime !== 'string' || !Number.isFinite(Date.parse(item.itinerary.startTime)) || !Number.isFinite(Date.parse(item.itinerary.endTime))) invalid();
    place(item.from); place(item.to);
    if (item.occurrence !== undefined && (typeof item.occurrence !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.occurrence))) invalid();
    for (const leg of item.itinerary.legs) if (!object(leg) || !Array.isArray(leg.stopIds) || leg.stopIds.some((id: unknown) => typeof id !== 'string')) invalid();
  }
  return value as SavedJourney[];
}
export function incidentId(value: unknown): Pick<Incident, 'id' | 'provider'> {
  if (!object(value) || typeof value.id !== 'string' || typeof value.provider !== 'string') invalid();
  return { id: value.id, provider: value.provider };
}
