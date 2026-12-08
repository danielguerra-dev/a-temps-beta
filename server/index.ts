import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { getFeeds, startFeedWorker } from './feeds';
import { tripUpdates } from './realtime';
import { searchPlaces } from './geo/search';
import { assertInCoverage, municipalityFor } from './geo/coverage';
import { planJourney, probePlannerStatus } from './planner/otp';
import { filterAlternatives, findImpacts } from './matching';
import { HttpError } from './http';
import { incidentId, journeys, planRequest, place } from './validation';

const allowedOrigins = new Set((process.env.CORS_ORIGINS ?? 'http://127.0.0.1:5173,http://localhost:5173,http://localhost,https://localhost,capacitor://localhost').split(','));
const counts = new Map<string, { started: number; count: number }>();
function limited(request: IncomingMessage) {
  const key = request.socket.remoteAddress ?? '';
  const entry = counts.get(key);
  if (!entry || Date.now() - entry.started > 60_000) { counts.set(key, { started: Date.now(), count: 1 }); return false; }
  return ++entry.count > 120;
}
const cleanup = setInterval(() => { for (const [key, entry] of counts) if (Date.now() - entry.started > 60_000) counts.delete(key); }, 60_000);
cleanup.unref();
async function body(request: IncomingMessage): Promise<any> {
  if (!(request.headers['content-type'] ?? '').startsWith('application/json')) throw new HttpError(415, 'JSON_REQUIRED', 'Cal enviar JSON.');
  let bytes = 0; const chunks: Buffer[] = [];
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > 1_000_000) throw new HttpError(413, 'REQUEST_TOO_LARGE', 'La consulta és massa gran.');
    chunks.push(chunk);
  }
  try { const data = JSON.parse(Buffer.concat(chunks).toString('utf8')); if (!data || typeof data !== 'object') throw new Error(); return data; }
  catch { throw new HttpError(400, 'INVALID_JSON', 'No s’ha pogut llegir la consulta.'); }
}
function json(response: ServerResponse, status: number, data: unknown) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  response.end(JSON.stringify(data));
}
export const server = createServer(async (request, response) => {
  try {
    const origin = request.headers.origin;
    if (origin && !allowedOrigins.has(origin)) throw new HttpError(403, 'ORIGIN_NOT_ALLOWED', 'Origen no autoritzat.');
    if (origin) { response.setHeader('Access-Control-Allow-Origin', origin); response.setHeader('Vary', 'Origin'); }
    if (request.method === 'OPTIONS') {
      response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      response.setHeader('Access-Control-Allow-Headers', 'Content-Type'); response.writeHead(204); response.end(); return;
    }
    if (limited(request)) throw new HttpError(429, 'TOO_MANY_REQUESTS', 'Massa consultes. Torna-ho a provar en un minut.');
    const url = new URL(request.url ?? '/', 'http://localhost');
    if (request.method === 'GET' && url.pathname === '/internal/fgc/trips.pb') {
      if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress ?? '')) throw new HttpError(403, 'LOCAL_ONLY', 'Accés local.');
      const bytes = await tripUpdates(); response.writeHead(200, {'Content-Type':'application/x-protobuf','Cache-Control':'no-store'}); response.end(bytes); return;
    }
    if (request.method === 'GET' && url.pathname === '/api/health') {
      json(response, 200, { planner: await probePlannerStatus(), coverage: { state: 'fresh', message: 'Límit geogràfic: 36 municipis AMB. Cerca ICGC de llocs i adreces, i estacions FGC. Incidències: FGC i AMB, segons disponibilitat.' }, push: { state: 'unconfigured', message: 'Sense notificacions push. Avisos només dins de l’app oberta.' } }); return;
    }
    if (request.method === 'GET' && url.pathname === '/api/places') {
      const q = (url.searchParams.get('q') ?? '').trim();
      if (q.length > 100) throw new HttpError(400, 'QUERY_TOO_LONG', 'La cerca és massa llarga.');
      json(response, 200, { places: q.length < 2 ? [] : await searchPlaces(q) }); return;
    }
    if (request.method === 'POST' && url.pathname === '/api/coverage') {
      const point = place((await body(request)).place);
      await assertInCoverage(point);
      json(response, 200, { place: { ...point, municipality: await municipalityFor(point) } }); return;
    }
    if (request.method === 'GET' && url.pathname === '/api/incidents') { json(response, 200, { feeds: await getFeeds() }); return; }
    if (request.method === 'POST' && url.pathname === '/api/plan') {
      const query = planRequest(await body(request));
      await assertInCoverage(query.from); await assertInCoverage(query.to);
      json(response, 200, await planJourney(query)); return;
    }
    if (request.method === 'POST' && url.pathname === '/api/impacts') {
      const data = await body(request); const saved = journeys(data.journeys);
      const feeds = await getFeeds(); json(response, 200, { feeds, impacts: findImpacts(saved, feeds) }); return;
    }
    if (request.method === 'POST' && url.pathname === '/api/alternatives') {
      const data = await body(request); const [journey] = journeys([data.journey]);
      const requested = incidentId(data.incident); const feeds = await getFeeds();
      const feed = feeds.find(feed => feed.provider === requested.provider);
      const incident = feed?.incidents.find(incident => incident.id === requested.id);
      if (!incident || feed?.state !== 'fresh') throw new HttpError(409, 'INCIDENT_NOT_CURRENT', 'No hi ha dades prou actuals d’aquest avís. Consulta de nou el trajecte.');
      const query = planRequest({ from: journey.from, to: journey.to, dateTime: data.dateTime });
      await assertInCoverage(query.from); await assertInCoverage(query.to);
      const result = await planJourney({ ...query, avoid: incident.namespace === 'fgc' ? incident.selectors : [] });
      const itineraries = filterAlternatives(result.itineraries, incident);
      json(response, 200, { ...result, itineraries,
        avoids: itineraries.map(itinerary => ({ itineraryId: itinerary.id, incidentId: incident.id,
          selectors: incident.selectors, assessment: 'not_matched_on_available_data',
          limitation: 'La manca de coincidència amb els identificadors disponibles no garanteix absència d’altres incidències.' })),
        message: itineraries.length ? 'Opcions filtrades segons els identificadors disponibles. No se’n garanteix la normalitat.' : 'No hi ha alternatives verificables amb les dades actuals.' }); return;
    }
    throw new HttpError(404, 'NOT_FOUND', 'Servei no trobat.');
  } catch (error) {
    const known = error as { status?: number; code?: string; message?: string };
    const status = Number.isInteger(known.status) ? known.status! : 503;
    json(response, status, { error: { code: known.code ?? 'SERVICE_UNAVAILABLE', message: known.code ? known.message : 'Servei temporalment no disponible. Torna-ho a provar més tard.' } });
  }
});
server.requestTimeout = 30_000;
server.headersTimeout = 15_000;
const port = Number(process.env.API_PORT ?? 3001);
server.listen(port, process.env.API_HOST ?? '127.0.0.1', () => {
  console.log(`A temps API listening on port ${port}; real data only; OTP ${process.env.OTP_URL ? 'configured' : 'not configured'}`);
  startFeedWorker();
});
