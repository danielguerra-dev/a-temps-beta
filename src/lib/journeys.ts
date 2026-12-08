import { journeys, type Incident, type Journey } from '../data/mock';
import { initialAccessMinutes } from '../data/access';

export const duration = (journey: Journey) => journey.legs.reduce((total, leg, index) => total + leg.minutes + leg.wait + leg.transfer + initialAccessMinutes(leg, index), 0);
export const transfers = (journey: Journey) => Math.max(0, journey.legs.filter(leg => leg.lineId !== null).length - 1);
export const lines = (journey: Journey) => [...new Set(journey.legs.map(leg => leg.line))];
export function formatTime(total: number) {
  const day = Math.floor(total / 1440);
  const time = `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  return day > 0 ? `${time} (+${day} d)` : time;
}
export const arrival = (minutes: number, departure: number) => formatTime(departure + minutes);
export const arrivalFor = (journey: Journey, delay = 0) => arrival(duration(journey) + delay, journey.departureMinutes);
export const affects = (journey: Journey, incident: Incident) => journey.legs.some(leg =>
  leg.lineId === incident.lineId && (!incident.sectionIds.length || leg.sectionIds.some(id => incident.sectionIds.includes(id))));
export function alternativesFor(route: Journey, incident: Incident) {
  return journeys.filter(candidate => candidate.originId === route.originId && candidate.destinationId === route.destinationId && candidate.id !== route.id && !affects(candidate, incident))
    .map(candidate => ({ ...candidate, departureMinutes: route.departureMinutes, targetArrivalMinutes: route.targetArrivalMinutes }))
    .sort((a, b) => duration(a) - duration(b)).slice(0, 3);
}
export const complexity = (route: Journey) => transfers(route) === 0 ? 'Baixa' : transfers(route) === 1 ? 'Mitjana' : 'Alta';
export function difference(minutes: number) {
  return minutes === 0 ? 'Mateixa durada' : `${Math.abs(minutes)} min ${minutes > 0 ? 'més' : 'menys'}`;
}
