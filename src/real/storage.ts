import type { Itinerary, Place, SavedJourney } from '../../shared/types';
import { signatureOf, timeInBarcelona, validSchedule, WEEKDAYS } from './recurrence';

export const REAL_ROUTES_KEY = 'a-temps-real-v1';
export const REAL_CACHE_KEY = 'a-temps-real-itinerary-cache-v1';

function validPlace(value: unknown): value is Place {
  if (!value || typeof value !== 'object') return false;
  const place = value as Place;
  return typeof place.id === 'string' && typeof place.name === 'string' && Number.isFinite(place.lat) && Number.isFinite(place.lon)
    && Math.abs(place.lat) <= 90 && Math.abs(place.lon) <= 180;
}
function validItinerary(value: unknown): value is Itinerary {
  if (!value || typeof value !== 'object') return false;
  const route = value as Itinerary;
  return typeof route.id === 'string' && Array.isArray(route.legs) && route.legs.length > 0
    && Number.isFinite(route.durationSeconds) && Number.isFinite(route.walkSeconds) && Number.isFinite(route.transfers)
    && Number.isFinite(Date.parse(route.startTime)) && Number.isFinite(Date.parse(route.endTime))
    && typeof route.source === 'string' && Number.isFinite(Date.parse(route.fetchedAt))
    && route.legs.every(leg => typeof leg.id === 'string' && typeof leg.mode === 'string' && validPlace(leg.from) && validPlace(leg.to)
      && Array.isArray(leg.stopIds) && leg.stopIds.every(id => typeof id === 'string')
      && Number.isFinite(leg.durationSeconds) && Number.isFinite(leg.distanceMeters)
      && Number.isFinite(Date.parse(leg.startTime)) && Number.isFinite(Date.parse(leg.endTime)));
}
function validSaved(value: unknown): value is SavedJourney {
  if (!value || typeof value !== 'object') return false;
  const item = value as SavedJourney;
  return typeof item.id === 'string' && typeof item.name === 'string' && typeof item.alertsEnabled === 'boolean'
    && Number.isFinite(Date.parse(item.savedAt)) && validPlace(item.from) && validPlace(item.to)
    && validItinerary(item.itinerary);
}
function migrate(item: SavedJourney): SavedJourney {
  const legacy = item as SavedJourney & { schedule?: SavedJourney['schedule']; signature?: SavedJourney['signature'] };
  const schedule = validSchedule(legacy.schedule) ? legacy.schedule : {
    days: [...WEEKDAYS.days], time: timeInBarcelona(new Date(item.itinerary.startTime)),
  };
  const signature = Array.isArray(legacy.signature) && legacy.signature.every(segment =>
    segment && typeof segment.routeName === 'string' && typeof segment.fromStop === 'string' && typeof segment.toStop === 'string')
    ? legacy.signature : signatureOf(item.itinerary);
  return { ...item, schedule, signature };
}

export function readRealRoutes(storage: Pick<Storage, 'getItem'>): { routes: SavedJourney[]; warning: string } {
  try {
    const raw = storage.getItem(REAL_ROUTES_KEY);
    if (!raw) return { routes: [], warning: '' };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('Invalid storage');
    const routes = parsed.filter(validSaved).map(migrate);
    const unique = routes.filter((item, index) => routes.findIndex(other => other.id === item.id) === index);
    return { routes: unique, warning: unique.length !== parsed.length ? 'Algunes rutes desades no es poden recuperar. Torna a cercar-les.' : '' };
  } catch { return { routes: [], warning: 'No s’han pogut recuperar les rutes desades. Pots continuar amb aquesta sessió.' }; }
}

export function writeRealRoutes(storage: Pick<Storage, 'setItem'>, routes: SavedJourney[]): string {
  try { storage.setItem(REAL_ROUTES_KEY, JSON.stringify(routes)); return ''; }
  catch { return 'No s’han pogut desar els canvis al dispositiu. Es conservaran només durant aquesta sessió.'; }
}

// A dated itinerary is a cache, not the identity of the habitual route.
export type ItineraryCache = Record<string, Itinerary>;
export function itineraryCacheKey(routeId: string, date: string) { return `${routeId}|${date}`; }
export function readItineraryCache(storage: Pick<Storage, 'getItem'>): ItineraryCache {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(REAL_CACHE_KEY) ?? '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([key, value]) => /^.+\|\d{4}-\d{2}-\d{2}$/.test(key) && validItinerary(value)));
  } catch { return {}; }
}
export function writeItineraryCache(storage: Pick<Storage, 'setItem'>, cache: ItineraryCache): string {
  try { storage.setItem(REAL_CACHE_KEY, JSON.stringify(Object.fromEntries(Object.entries(cache).slice(-100)))); return ''; }
  catch { return 'No s’ha pogut conservar la memòria temporal dels itineraris.'; }
}
