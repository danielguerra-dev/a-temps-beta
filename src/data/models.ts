/** Stable IDs separate the network and saved user choices from presentation labels. */
export type ModeId = 'train' | 'metro' | 'bus' | 'tram' | 'fgc' | 'walk';
export const transportModes: Record<ModeId, { name: string; publicTransport: boolean }> = {
  train: { name: 'Tren', publicTransport: true },
  metro: { name: 'Metro', publicTransport: true },
  bus: { name: 'Autobús', publicTransport: true },
  tram: { name: 'Tramvia', publicTransport: true },
  fgc: { name: 'FGC', publicTransport: true },
  walk: { name: 'A peu', publicTransport: false },
};
export type Line = { id: string; name: string; modeId: ModeId; operator: string };
export type AccessPoint = { station: string; address: string; entrance: string; reference: string };
export type Stop = {
  id: string; name: string; address: string;
  coordinates: { lat: number; lon: number };
  lineIds: string[]; accesses: Record<string, AccessPoint>; walkingAccess: AccessPoint;
};
export type RouteLeg = {
  fromId: string; toId: string; lineId: string | null; sectionIds: string[];
  minutes: number; wait: number; transfer: number;
  initialAccessMinutes: number; walkingMeters: number;
};
export type RouteRecord = {
  id: string; title: string; originId: string; destinationId: string;
  departureMinutes: number; targetArrivalMinutes: number; legs: RouteLeg[];
};
export type IncidentRecord = {
  id: string; lineId: string; sectionIds: string[]; section: string;
  severity: 'Moderada' | 'Alta'; type: string; delay: number; description: string;
};
export type UserRoute = { id: string; journeyId: string };
export type SavedRoutes = { version: 3; routes: UserRoute[]; activeId: string | null };
