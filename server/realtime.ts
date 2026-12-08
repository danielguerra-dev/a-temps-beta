import { decodeAlerts, fetchBytes } from './providers/gtfs-alerts';
import { HttpError } from './http';
let cached: {bytes: Uint8Array; at: number; timestamp: number} | undefined;
let pending: Promise<Uint8Array> | undefined;
export async function tripUpdates(): Promise<Uint8Array> {
  if (cached && Date.now() - cached.at < 30_000 && Date.now() - cached.timestamp < 180_000) return cached.bytes;
  if (pending) return pending;
  pending = (async () => {
    try {
      const base = 'https://dadesobertes.fgc.cat';
      const path = '/api/explore/v2.1/catalog/datasets/trip-updates-gtfs_realtime';
      const metadata = JSON.parse(new TextDecoder().decode(await fetchBytes(`${base}${path}/records?limit=1`)));
      const url = new URL(metadata.results?.[0]?.file?.url);
      if (url.origin !== base || !url.pathname.startsWith(`${path}/files/`)) throw new Error('Invalid source');
      const bytes = await fetchBytes(url.href);
      const feed = decodeAlerts(bytes);
      const timestamp = Number(feed.header?.timestamp) * 1000;
      if (!Number.isFinite(timestamp) || Date.now() - timestamp > 180_000 || timestamp > Date.now() + 60_000 || feed.header?.incrementality === 'DIFFERENTIAL') throw new Error('Stale feed');
      cached = {bytes, timestamp, at: Date.now()}; return bytes;
    } catch { cached = undefined; throw new HttpError(503, 'REALTIME_UNAVAILABLE', 'No es poden verificar les actualitzacions de pas FGC. Torna-ho a provar més tard.'); }
  })().finally(() => { pending = undefined; });
  return pending;
}
export function realtimeStatus() { return { enabled: process.env.OTP_REALTIME === '1', updatedAt: cached ? new Date(cached.timestamp).toISOString() : null }; }
