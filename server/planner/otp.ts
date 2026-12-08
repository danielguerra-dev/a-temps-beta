import { createHash } from 'node:crypto';
import type { Coverage, Itinerary, Leg, Place, PlanRequest, PlanResult, Selector } from '../../shared/types.ts';
import { assertInCoverage } from '../geo/coverage.ts';
import { PlannerError } from './errors.ts';
import { tripUpdates, realtimeStatus } from '../realtime';

// Verified against the official schema at tag v2.10.0. No removed REST or deprecated plan API.
export const PLAN_QUERY = `query ATempsPlan($origin: PlanLabeledLocationInput!, $destination: PlanLabeledLocationInput!, $dateTime: PlanDateTimeInput!, $preferences: PlanPreferencesInput) {
  planConnection(origin: $origin, destination: $destination, dateTime: $dateTime, first: 6,
    modes: { direct: [WALK], transit: { access: [WALK], transfer: [WALK], egress: [WALK] } }, preferences: $preferences) {
    routingErrors { code description }
    edges { node {
      start end duration walkTime numberOfTransfers
      legs {
        id mode duration distance headsign serviceDate
        start { scheduledTime estimated { time } }
        end { scheduledTime estimated { time } }
        from { name lat lon stop { gtfsId platformCode } }
        to { name lat lon stop { gtfsId platformCode } }
        agency { gtfsId name }
        route { gtfsId shortName longName }
        trip { gtfsId directionId }
        tripOnServiceDate { realTimeTripState { updated canceled } }
        stopCalls { stopLocation { ... on Stop { gtfsId } } }
        legGeometry { points }
        steps { streetName relativeDirection distance bogusName }
      }
    } }
  }
}`;

type OtpTime = { scheduledTime: string; estimated?: {time: string} | null };
type OtpPlace = { name?: string; lat: number; lon: number; stop?: {gtfsId: string; platformCode?: string} | null };
type OtpLeg = {
  id?: string; mode: string; duration: number; distance: number; headsign?: string; serviceDate?: string;
  start: OtpTime; end: OtpTime; from: OtpPlace; to: OtpPlace;
  agency?: {gtfsId: string;name:string}; route?: {gtfsId:string;shortName?:string;longName?:string};
  trip?: {gtfsId:string;directionId?:string}; tripOnServiceDate?: {realTimeTripState?: {updated:boolean;canceled:boolean}};
  stopCalls?: {stopLocation:{gtfsId?:string}}[]; legGeometry?: {points:string};
  steps?: {streetName?:string;relativeDirection?:string;distance?:number;bogusName?:boolean}[];
};
type OtpItinerary = {start: string; end: string; duration: number; walkTime: number; numberOfTransfers:number; legs:OtpLeg[]};
export type OtpResponse = { errors?: {message?:string}[]; data?: {planConnection?: {routingErrors?:{code:string;description?:string}[];edges?:{node:OtpItinerary}[]}} };
const SOURCE = 'OpenTripPlanner 2 · GTFS + OpenStreetMap';
// Publication date of the two authorized NAP files; update with each feed replacement.
const TRAM_SOURCE = 'Powered by TRAM Barcelona · NAP, 03/12/2026';
const includesTram = (legs: Leg[]) => legs.some(leg => /^(trambaix|trambesos):/.test(leg.routeId ?? ''));
const AMB_SOURCE = 'AMB Informació · NAP, 02/12/2026';
function sourcesFor(legs: Leg[]) {
  return [SOURCE, includesTram(legs) ? TRAM_SOURCE : '', legs.some(leg => leg.routeId?.startsWith('ambbus:')) ? AMB_SOURCE : '', legs.some(leg => leg.routeId?.startsWith('rodalies:')) ? 'Renfe · GTFS Rodalies (subconjunt), 08/12/2026 · CC BY 4.0' : ''].filter(Boolean).join(' · ');
}
const validTime = (time: unknown): time is string => typeof time === 'string' && Number.isFinite(Date.parse(time));
const nonnegative = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const rawId = (id: string | undefined, feedId: string) => id?.startsWith(`${feedId}:`) ? id.slice(feedId.length + 1) : id;

function namespace(routeId: string | undefined, fgcFeed: string, ambFeed: string) {
  if (!routeId) return undefined;
  if (fgcFeed && routeId.startsWith(`${fgcFeed}:`)) return 'fgc';
  if (ambFeed && routeId.startsWith(`${ambFeed}:`)) return 'amb';
  return undefined;
}
function place(item: OtpPlace, fallback: string): Place {
  if (!Number.isFinite(item?.lat) || !Number.isFinite(item?.lon)) throw new PlannerError('INVALID_OTP_RESPONSE','El planificador ha retornat coordenades incompletes.');
  return {id:item.stop?.gtfsId ?? fallback,name:item.name || fallback,lat:item.lat,lon:item.lon,source:SOURCE};
}
const turns: Record<string,string> = { DEPART:'Comença', CONTINUE:'Continua', LEFT:'Gira a l’esquerra', RIGHT:'Gira a la dreta', SLIGHTLY_LEFT:'Gira lleugerament a l’esquerra', SLIGHTLY_RIGHT:'Gira lleugerament a la dreta', HARD_LEFT:'Gira a l’esquerra', HARD_RIGHT:'Gira a la dreta', CIRCLE_CLOCKWISE:'Segueix la rotonda', CIRCLE_COUNTERCLOCKWISE:'Segueix la rotonda', ELEVATOR:'Agafa l’ascensor' };

export function normalizePlan(body: OtpResponse, request: PlanRequest, fetchedAt: string, fgcFeed = process.env.OTP_FGC_FEED_ID || 'fgc', ambFeed = process.env.OTP_AMB_FEED_ID || ''): PlanResult {
  if (body.errors?.length || !body.data?.planConnection || !Array.isArray(body.data.planConnection.edges)) throw new PlannerError('INVALID_OTP_RESPONSE','La resposta del planificador no és compatible o és incompleta.');
  const result = body.data.planConnection;
  const itineraries: Itinerary[] = [];
  for (const {node} of result.edges!) {
    if (!node || !validTime(node.start) || !validTime(node.end) || !nonnegative(node.duration) || !nonnegative(node.walkTime) || !Number.isInteger(node.numberOfTransfers) || node.numberOfTransfers < 0 || !node.legs?.length) throw new PlannerError('INVALID_OTP_RESPONSE','El planificador ha retornat un itinerari incomplet.');
    if (node.legs.some(leg => leg.tripOnServiceDate?.realTimeTripState?.canceled)) continue;
    const legs = node.legs.map((item, index): Leg => {
      const start = item.start?.estimated?.time ?? item.start?.scheduledTime;
      const end = item.end?.estimated?.time ?? item.end?.scheduledTime;
      if (!validTime(start) || !validTime(end) || Date.parse(end) < Date.parse(start) || !nonnegative(item.duration) || !nonnegative(item.distance)) throw new PlannerError('INVALID_OTP_RESPONSE','Falten els horaris o les distàncies d’un tram.');
      const ns = namespace(item.route?.gtfsId, fgcFeed, ambFeed);
      const id = (value: string | undefined) => ns === 'fgc' ? rawId(value,fgcFeed) : ns === 'amb' ? rawId(value,ambFeed) : value;
      return {
        id:item.id ?? `${index}:${start}`,mode:item.mode,from:place(item.from,`Origen ${index+1}`),to:place(item.to,`Destinació ${index+1}`),
        startTime:start,endTime:end,durationSeconds:item.duration,distanceMeters:item.distance,
        routeName:item.route?.shortName || item.route?.longName,operator:item.agency?.name,namespace:ns,
        agencyId:id(item.agency?.gtfsId),routeId:id(item.route?.gtfsId),tripId:id(item.trip?.gtfsId),
        directionId:item.trip?.directionId === '0' ? 0 : item.trip?.directionId === '1' ? 1 : undefined,
        serviceDate:item.serviceDate,stopIds:[...new Set([item.from?.stop?.gtfsId,...(item.stopCalls ?? []).map(call=>call.stopLocation?.gtfsId),item.to?.stop?.gtfsId].filter((value):value is string => !!value).map(value=>id(value)!))],
        realtime:!!item.start?.estimated || !!item.end?.estimated,
        headsign:item.headsign,platform:item.from.stop?.platformCode,geometry:item.legGeometry?.points,
        instructions:item.steps?.map(step => `${turns[step.relativeDirection ?? ''] ?? 'Continua'}${step.streetName && !step.bogusName ? ` per ${step.streetName}` : ''}${nonnegative(step.distance) ? ` · ${Math.round(step.distance)} m` : ''}`),
      };
    });
    const fingerprint = JSON.stringify(legs.map(leg=>[leg.mode,leg.from.id,leg.to.id,leg.tripId,leg.startTime]));
    itineraries.push({id:createHash('sha256').update(fingerprint).digest('hex').slice(0,24),from:request.from,to:request.to,startTime:node.start,endTime:node.end,durationSeconds:node.duration,walkSeconds:node.walkTime,transfers:node.numberOfTransfers,legs,source:sourcesFor(legs),fetchedAt,realtime:legs.some(leg=>leg.realtime)});
  }
  const unique = [...new Map(itineraries.map(item=>[item.id,item])).values()].sort((a,b)=>Date.parse(a.endTime)-Date.parse(b.endTime));
  return {itineraries:unique,fetchedAt,source:sourcesFor(unique.flatMap(item => item.legs)),message:!unique.length ? 'No s’han trobat itineraris vàlids per a aquesta data amb les dades del planificador.' : undefined};
}

export function planVariables(request: PlanRequest, feedId = process.env.OTP_FGC_FEED_ID || 'fgc') {
  // Only fully scoped route exclusions. Stop/trip-specific exclusions are post-filtered by the caller.
  const banned = [...new Set((request.avoid ?? []).filter((item:Selector)=>item.routeId && !item.stopId && !item.tripId && item.directionId === undefined).map(item=>`${feedId}:${item.routeId}`))];
  return {origin:{label:request.from.name,location:{coordinate:{latitude:request.from.lat,longitude:request.from.lon}}},destination:{label:request.to.name,location:{coordinate:{latitude:request.to.lat,longitude:request.to.lon}}},dateTime:{earliestDeparture:request.dateTime},preferences:{transit:{timetable:{includePlannedCancellations:false,includeRealTimeCancellations:false},...(banned.length ? {filters:[{exclude:[{routes:banned}]}]} : {})}}};
}

export function plannerStatus(): Coverage {
  return process.env.OTP_URL
    ? {state:'unknown',message:'Planificador configurat. La disponibilitat i els horaris es comproven en consultar una ruta.'}
    : {state:'unconfigured',message:'El servidor de rutes encara no està configurat. Les parades i els avisos oficials es poden consultar; no es poden calcular itineraris.'};
}

// A configured URL is not evidence that the route planner actually responds.
export async function probePlannerStatus(fetcher: typeof fetch = fetch): Promise<Coverage> {
  if (!process.env.OTP_URL) return plannerStatus();
  try {
    const url = new URL(process.env.OTP_URL);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('URL invalid');
    const response = await fetcher(url, { method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'query Health { __typename }' }), signal: AbortSignal.timeout(4000) });
    const data = await response.json() as { data?: { __typename?: string }; errors?: unknown[] };
    if (!response.ok || !data.data?.__typename || data.errors?.length) throw new Error('Response invalid');
    return { state: 'fresh', message: 'El planificador respon. Els horaris específics es comproven en calcular cada ruta.' };
  } catch {
    return { state: 'unavailable', message: 'El planificador configurat no respon correctament. No es pot garantir la planificació ara mateix.' };
  }
}

export async function planJourney(request: PlanRequest, fetcher: typeof fetch = fetch): Promise<PlanResult> {
  await Promise.all([assertInCoverage(request.from),assertInCoverage(request.to)]);
  if (!validTime(request.dateTime) || !/(Z|[+-]\d\d:\d\d)$/.test(request.dateTime)) throw new PlannerError('INVALID_DATE','Selecciona una data i hora vàlides amb zona horària.',400);
  const endpoint = process.env.OTP_URL;
  if (!endpoint) throw new PlannerError('PLANNER_UNCONFIGURED',plannerStatus().message);
  if (process.env.OTP_REALTIME === '1') await tripUpdates();
  let url: URL;
  try { url = new URL(endpoint); if (!['http:','https:'].includes(url.protocol)) throw new Error(); }
  catch { throw new PlannerError('PLANNER_UNCONFIGURED','La configuració del planificador no és vàlida.'); }
  try {
    const response = await fetcher(url,{method:'POST',headers:{'Content-Type':'application/json','Accept-Language':'ca'},body:JSON.stringify({query:PLAN_QUERY,variables:planVariables(request)}),signal:AbortSignal.timeout(20000)});
    if (!response.ok) throw new PlannerError('PLANNER_UNAVAILABLE','El planificador no està disponible temporalment.');
    const result = normalizePlan(await response.json() as OtpResponse,request,new Date().toISOString());
    const rt = realtimeStatus();
    if (rt.enabled && result.itineraries.length) result.message = `Actualitzacions FGC consultades: ${rt.updatedAt}. Només els trams amb una estimació retornada pel motor s’indiquen en temps real.`;
    return result;
  } catch (error) {
    if (error instanceof PlannerError) throw error;
    throw new PlannerError('PLANNER_UNAVAILABLE','No s’ha pogut connectar amb el planificador. No s’han generat rutes alternatives.');
  }
}
