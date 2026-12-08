import { transportModes, type RouteLeg, type RouteRecord, type IncidentRecord } from './models';
import { transportLines, stops } from './network';
import { routeRecords } from './routes';
import { incidentRecords } from './incidents';

// Presentation adapter: existing components keep their readable labels while
// relationships and matching use IDs exclusively. No location-specific logic.
export const stopsById = Object.fromEntries(stops.map(stop => [stop.id, stop]));
export const linesById = Object.fromEntries(transportLines.map(line => [line.id, line]));
export type Leg = RouteLeg & { from: string; to: string; mode: string; line: string; operator: string };
export type Journey = Omit<RouteRecord, 'legs'> & { origin: string; destination: string; legs: Leg[] };
export type Incident = IncidentRecord & { line: string };
export const journeys: Journey[] = routeRecords.map(route => ({
  ...route,
  origin: stopsById[route.originId].name,
  destination: stopsById[route.destinationId].name,
  legs: route.legs.map(leg => {
    const line = leg.lineId ? linesById[leg.lineId] : null;
    return { ...leg, from: stopsById[leg.fromId].name, to: stopsById[leg.toId].name,
      mode: transportModes[line?.modeId ?? 'walk'].name, line: line?.name ?? 'A peu', operator: line?.operator ?? '' };
  }),
}));
export const incidents: Incident[] = incidentRecords.map(incident => ({ ...incident, line: linesById[incident.lineId].name }));
