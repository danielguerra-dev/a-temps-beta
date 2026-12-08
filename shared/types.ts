export type FeedState = 'fresh' | 'stale' | 'unavailable' | 'unknown' | 'unconfigured';
export type Place = { id: string; name: string; lat: number; lon: number; municipality?: string; source?: string; kind?: 'Municipi' | 'Adreça' | 'Parada' | 'Estació' | 'Lloc' };
export type Selector = { agencyId?: string; routeId?: string; tripId?: string; stopId?: string; directionId?: number; startDate?: string };
export type Incident = {
  id: string; provider: string; namespace: string; title: string; description: string;
  effect: string; severity: 'high' | 'medium' | 'unknown';
  selectors: Selector[]; activePeriods: { start?: string; end?: string }[];
  sourceUrl: string; updatedAt: string | null; receivedAt: string;
  reliability: 'verified' | 'unknown';
};
export type IncidentFeed = {
  provider: string; state: FeedState; sourceUrl: string; fetchedAt: string;
  updatedAt: string | null; incidents: Incident[]; message?: string;
};
export type Leg = {
  id: string; mode: string; from: Place; to: Place; startTime: string; endTime: string;
  durationSeconds: number; distanceMeters: number; routeName?: string; operator?: string;
  namespace?: string; agencyId?: string; routeId?: string; tripId?: string; directionId?: number; serviceDate?: string;
  stopIds: string[]; realtime: boolean; headsign?: string; platform?: string;
  geometry?: string; instructions?: string[];
};
export type Itinerary = {
  id: string; from: Place; to: Place; startTime: string; endTime: string;
  durationSeconds: number; walkSeconds: number; transfers: number; legs: Leg[];
  source: string; fetchedAt: string; realtime: boolean;
};
export type PlanRequest = { from: Place; to: Place; dateTime: string; avoid?: Selector[] };
export type PlanResult = { itineraries: Itinerary[]; fetchedAt: string; source: string; message?: string };
export type RouteSchedule = { days: number[]; time: string }; // 1=Monday ... 7=Sunday (Barcelona time)
export type RouteSegmentSignature = { routeName: string; fromStop: string; toStop: string };
export type SavedJourney = {
  id: string; name: string; from: Place; to: Place; itinerary: Itinerary;
  schedule: RouteSchedule; signature: RouteSegmentSignature[];
  alertsEnabled: boolean; savedAt: string; occurrence?: string; // set only on dated impact checks
};
export type Impact = {
  incident: Incident; journeyId: string; occurrence?: string; confidence: 'confirmed' | 'uncertain'; reason: string;
  operador: string | null; linia: string | null; tramParades: string[] | null;
  activePeriod: { start?: string; end?: string }[]; criteri: string; font: string | null;
  actualitzat_a: string | null; certesa: 'confirmed' | 'uncertain';
};
export type AvoidAssessment = { itineraryId: string; incidentId: string; assessment: 'not_matched_on_available_data';
  selectors: Selector[]; limitation: string };
export type AlternativesResult = PlanResult & { avoids: AvoidAssessment[] };
export type Coverage = { state: FeedState; message: string; sourceUrl?: string };
