import gtfs from 'gtfs-realtime-bindings';
import { createHash } from 'node:crypto';
import type { Incident, IncidentFeed, Selector } from '../../shared/types.ts';

type Text = { translation?: { text?: string; language?: string }[] };
type Entity = { id?: string; isDeleted?: boolean; alert?: {
  activePeriod?: { start?: string | number; end?: string | number }[];
  informedEntity?: { agencyId?: string; routeId?: string; directionId?: number; stopId?: string;
    trip?: { tripId?: string; routeId?: string; directionId?: number; startDate?: string } }[];
  effect?: string; severityLevel?: string; headerText?: Text; descriptionText?: Text;
} };
export type AlertData = { header?: { timestamp?: string | number; incrementality?: string; gtfsRealtimeVersion?: string }; entity?: Entity[] };
export type Provider = { name: string; namespace: string; sourceUrl: string };
export const MAX_AGE_MS = 15 * 60_000;

// Render text only. Decode common provider entities, never insert provider HTML.
function plain(value: string) {
  const named: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", rsquo: '’', lsquo: '‘', middot: '·', agrave: 'à', egrave: 'è', igrave: 'ì', ograve: 'ò', ugrave: 'ù', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ccedil: 'ç', ntilde: 'ñ', uuml: 'ü', iuml: 'ï' };
  return value.replace(/<[^>]*>/g, '').replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, entity: string) => {
    if (!entity.startsWith('#')) return named[entity] ?? whole;
    const code = entity.startsWith('#x') ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  }).trim().slice(0, 20_000);
}
function translated(value?: Text): string {
  const texts = value?.translation ?? [];
  return plain((texts.find(item => item.language?.startsWith('ca')) ?? texts.find(item => item.language?.startsWith('es')) ?? texts[0])?.text ?? '');
}
function iso(seconds?: string | number) {
  const value = Number(seconds);
  return Number.isFinite(value) && value > 0 && value < 8.64e12 ? new Date(value * 1000).toISOString() : undefined;
}
export function decodeAlerts(bytes: Uint8Array): AlertData {
  return gtfs.transit_realtime.FeedMessage.toObject(gtfs.transit_realtime.FeedMessage.decode(bytes), { longs: String, enums: String }) as AlertData;
}
export function normalizeAlerts(data: AlertData, provider: Provider, now = new Date()): IncidentFeed {
  if (!data.header?.gtfsRealtimeVersion) throw new Error('Invalid GTFS-Realtime header');
  if (data.header.incrementality === 'DIFFERENTIAL') throw new Error('Differential GTFS-Realtime needs stateful merging; not enabled');
  const fetchedAt = now.toISOString();
  const updatedAt = iso(data.header.timestamp) ?? null;
  const age = updatedAt ? now.getTime() - Date.parse(updatedAt) : NaN;
  const state = !Number.isFinite(age) || age < -300_000 ? 'unknown' : age > MAX_AGE_MS ? 'stale' : 'fresh';
  const seen = new Set<string>();
  const incidents: Incident[] = [];
  for (const entity of data.entity ?? []) {
    if (entity.isDeleted || !entity.alert) continue;
    const alert = entity.alert;
    const title = translated(alert.headerText) || 'Avís del servei';
    const description = translated(alert.descriptionText);
    const selectors: Selector[] = (alert.informedEntity ?? []).map(item => ({
      ...(item.agencyId ? { agencyId: item.agencyId } : {}),
      ...(item.routeId || item.trip?.routeId ? { routeId: item.routeId ?? item.trip?.routeId } : {}),
      ...(item.stopId ? { stopId: item.stopId } : {}),
      ...(item.trip?.tripId ? { tripId: item.trip.tripId } : {}),
      ...(item.trip?.startDate ? { startDate: item.trip.startDate } : {}),
      ...(item.directionId !== undefined || item.trip?.directionId !== undefined ? { directionId: item.directionId ?? item.trip?.directionId } : {}),
    }));
    const periods = (alert.activePeriod ?? []).map(period => ({ start: iso(period.start), end: iso(period.end) }));
    const fingerprint = createHash('sha256').update(JSON.stringify([title, description, selectors, periods, alert.effect])).digest('hex').slice(0, 24);
    if (seen.has(fingerprint)) continue;
    seen.add(fingerprint);
    incidents.push({ id: `${provider.namespace}:${entity.id || fingerprint}`, provider: provider.name, namespace: provider.namespace,
      title, description, effect: alert.effect ?? 'UNKNOWN_EFFECT',
      severity: alert.severityLevel === 'SEVERE' || alert.effect === 'NO_SERVICE' ? 'high'
        : alert.severityLevel === 'WARNING' || ['REDUCED_SERVICE', 'SIGNIFICANT_DELAYS', 'DETOUR', 'STOP_MOVED'].includes(alert.effect ?? '') ? 'medium' : 'unknown',
      selectors, activePeriods: periods, sourceUrl: provider.sourceUrl, updatedAt, receivedAt: fetchedAt,
      reliability: state === 'fresh' ? 'verified' : 'unknown' });
  }
  const message = state === 'fresh' ? undefined : state === 'stale'
    ? 'El proveïdor respon, però la marca temporal del feed és antiga. No confirma l’estat actual del servei.'
    : 'No s’ha pogut verificar l’actualitat del feed. No equival a absència d’incidències.';
  return { provider: provider.name, state, sourceUrl: provider.sourceUrl, fetchedAt, updatedAt, incidents, message };
}

export async function fetchBytes(url: string, fetcher: typeof fetch = fetch, signal = AbortSignal.timeout(12_000)) {
  const response = await fetcher(url, { signal, redirect: 'error', headers: { Accept: 'application/octet-stream, application/json', 'User-Agent': 'A-temps-university-PMV/1.0' } });
  if (!response.ok) throw new Error(`Provider HTTP ${response.status}`);
  const maxBytes = 5 * 1024 * 1024;
  if (Number(response.headers.get('content-length')) > maxBytes) throw new Error('Provider response too large');
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Empty provider response');
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > maxBytes) { await reader.cancel(); throw new Error('Provider response too large'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return bytes;
}
export function unavailable(provider: Provider, now: Date, error: unknown): IncidentFeed {
  const reason = error instanceof Error && error.message.startsWith('Provider HTTP') ? error.message : 'Error de connexió o dades no vàlides';
  return { provider: provider.name, state: 'unavailable', sourceUrl: provider.sourceUrl, fetchedAt: now.toISOString(), updatedAt: null, incidents: [],
    message: `${reason}. No es pot determinar l’estat del servei.` };
}
