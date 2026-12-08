import type { Incident, IncidentFeed, Impact, Itinerary, Leg, SavedJourney, Selector } from '../shared/types';

function overlaps(incident: Incident, itinerary: Itinerary): boolean {
  const start = Date.parse(itinerary.startTime), end = Date.parse(itinerary.endTime);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return false;
  return incident.activePeriods.length === 0 || incident.activePeriods.some(period =>
    (!period.start || Date.parse(period.start) <= end) && (!period.end || Date.parse(period.end) >= start));
}

// GTFS informed_entity entries are OR; populated fields inside one entry are AND.
function matchSelector(selector: Selector, leg: Leg): 'confirmed' | 'uncertain' | null {
  const ids = ['agencyId', 'routeId', 'tripId', 'directionId'] as const;
  let missing = false;
  if (selector.startDate) {
    if (!leg.serviceDate) missing = true;
    else if (selector.startDate !== leg.serviceDate.replaceAll('-', '')) return null;
  }
  for (const key of ids) {
    if (selector[key] === undefined) continue;
    if (leg[key] === undefined) missing = true;
    else if (selector[key] !== leg[key]) return null;
  }
  if (selector.stopId && !leg.stopIds.includes(selector.stopId)) return null;
  // Line-wide text is insufficient to say that this particular segment is affected.
  const precise = !!selector.stopId || !!selector.tripId;
  if (missing || !precise) return 'uncertain';
  return 'confirmed';
}

export function matchIncident(incident: Incident, itinerary: Itinerary): 'confirmed' | 'uncertain' | null {
  if (!overlaps(incident, itinerary)) return null;
  let uncertain = false;
  for (const leg of itinerary.legs) {
    if (!leg.namespace || leg.namespace !== incident.namespace) continue;
    if (!incident.selectors.length) { uncertain = true; continue; }
    for (const selector of incident.selectors) {
      const result = matchSelector(selector, leg);
      const disruptive = ['NO_SERVICE', 'REDUCED_SERVICE', 'SIGNIFICANT_DELAYS', 'DETOUR', 'STOP_MOVED', 'MODIFIED_SERVICE', 'ACCESSIBILITY_ISSUE'].includes(incident.effect);
      if (result === 'confirmed' && incident.reliability === 'verified' && disruptive) return result;
      if (result) uncertain = true;
    }
  }
  return uncertain ? 'uncertain' : null;
}

export function findImpacts(journeys: SavedJourney[], feeds: IncidentFeed[], now = Date.now()): Impact[] {
  const impacts: Impact[] = [];
  const seen = new Set<string>();
  for (const journey of journeys) {
    // A saved itinerary is an actual dated result, not a fictional recurring timetable.
    if (Date.parse(journey.itinerary.endTime) < now) continue;
    for (const feed of feeds) for (const incident of feed.incidents) {
      let confidence = matchIncident(incident, journey.itinerary);
      if (!confidence) continue;
      const updated = Date.parse(feed.updatedAt ?? '');
      if (feed.state !== 'fresh' || !Number.isFinite(updated) || now - updated > 900_000 || updated > now + 60_000) confidence = 'uncertain';
      const key = `${journey.id}|${journey.occurrence ?? ""}|${incident.namespace}|${incident.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const reason = confidence === 'confirmed'
        ? 'Coincidència de viatge o parada, identificadors oficials i període de vigència.'
        : 'No s’ha pogut determinar l’afectació exacta del teu tram amb dades prou actuals.';
      const selectorStops = incident.selectors.flatMap(selector => selector.stopId ? [selector.stopId] : []);
      impacts.push({ journeyId: journey.id, occurrence: journey.occurrence, incident, confidence, reason,
        operador: incident.provider || null,
        linia: incident.selectors.length === 1 ? incident.selectors[0].routeId ?? null : null,
        tramParades: selectorStops.length ? [...new Set(selectorStops)] : null,
        activePeriod: incident.activePeriods, criteri: reason, font: incident.sourceUrl || null,
        actualitzat_a: incident.updatedAt, certesa: confidence });
    }
  }
  return impacts;
}

export function filterAlternatives(itineraries: Itinerary[], incident: Incident): Itinerary[] {
  // Conservative: do not advertise unresolved potentially affected itineraries as safe alternatives.
  return itineraries.filter(itinerary => itinerary.legs.every(leg => leg.mode === 'WALK' || (leg.namespace && !leg.namespace.startsWith('otp:'))) && matchIncident(incident, itinerary) === null)
    .sort((a, b) => Date.parse(a.endTime) - Date.parse(b.endTime)).slice(0, 3);
}

export function notificationCandidates(impacts: Impact[], journeys: SavedJourney[], sent: Set<string>): Impact[] {
  return impacts.filter(impact => {
    const incident = impact.incident;
    const version = JSON.stringify([incident.title, incident.effect, incident.description, incident.selectors, incident.activePeriods]);
    const key = JSON.stringify([impact.journeyId, impact.occurrence ?? '', incident.provider, incident.namespace, incident.id, version]);
    if (impact.confidence !== 'confirmed' || !journeys.some(journey => journey.id === impact.journeyId && journey.alertsEnabled) || sent.has(key)) return false;
    sent.add(key); return true;
  });
}
