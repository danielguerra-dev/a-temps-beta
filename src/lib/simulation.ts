import { incidents, type Incident, type Journey } from '../data/mock';
import { affects, alternativesFor } from './journeys';

export const DEMO_DELAY_MS = 25_000;
export type IncidentEvent = { id: number; incident: Incident; detectedAt: number; source: 'automatic' | 'demo' };
export type RouteStatus = { journeyId: string; incident: Incident | null; delay: number };

/** Repeatable scenarios, chosen by relevance; never randomly target another line. */
export function scenarioFor(route: Journey): Incident | null {
  for (const leg of route.legs) {
    const predefined = incidents.find(item => item.lineId === leg.lineId
      && (!item.sectionIds.length || leg.sectionIds.some(id => item.sectionIds.includes(id)))
      && alternativesFor(route, item).length > 0);
    if (predefined) return predefined;
  }
  // Fictitious public-transport lines also support the demo; walking does not.
  for (const leg of route.legs) {
    if (!leg.lineId) continue;
    const candidate: Incident = {
      id: `demo-${route.id}-${leg.lineId}`, lineId: leg.lineId, line: leg.line,
      sectionIds: leg.sectionIds, section: `${leg.from} — ${leg.to}`,
      severity: 'Moderada', type: 'Retard de circulació', delay: 15,
      description: 'Escenari simulat: el servei acumula retard en aquest tram.',
    };
    if (alternativesFor(route, candidate).length > 0) return candidate;
  }
  return null;
}
export function chooseScenario(routes: Journey[], preferredId: string | null): Incident | null {
  const preferred = routes.find(route => route.id === preferredId);
  const ordered = preferred ? [preferred, ...routes.filter(route => route.id !== preferredId)] : routes;
  return ordered.map(scenarioFor).find(Boolean) ?? null;
}
export function routeStatuses(routes: Journey[], event: IncidentEvent | null): RouteStatus[] {
  return routes.map(route => {
    const incident = event && affects(route, event.incident) ? event.incident : null;
    return { journeyId: route.id, incident, delay: incident?.delay ?? 0 };
  });
}
export function unrelatedScenario(routes: Journey[]): Incident | null {
  return incidents.find(incident => routes.every(route => !affects(route, incident))) ?? null;
}
