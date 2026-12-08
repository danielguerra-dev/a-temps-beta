import { decodeAlerts, fetchBytes, normalizeAlerts, unavailable } from './gtfs-alerts.ts';
import type { IncidentFeed } from '../../shared/types.ts';

export const AMB_ALERTS_URL = 'https://www.ambmobilitat.cat/transit/alerts/alerts.bin';
export const AMB_PROVIDER = { name: 'AMB', namespace: 'amb', sourceUrl: 'https://www.amb.cat/es/web/area-metropolitana/dades-obertes/cataleg/detall/-/dataset/servicio-gtfs-alertas/10869345/11692' };

export async function fetchAmbAlerts(fetcher: typeof fetch = fetch, now = new Date()): Promise<IncidentFeed> {
  try { return normalizeAlerts(decodeAlerts(await fetchBytes(AMB_ALERTS_URL, fetcher)), AMB_PROVIDER, now); }
  catch (error) { return unavailable(AMB_PROVIDER, now, error); }
}
