import { stopsById, type Journey, type Leg } from './mock';
import type { AccessPoint } from './models';

export type LegAccess = AccessPoint & {
  start: string; destination: string; walkingMinutes: number; walkingMeters: number;
  includedIn: 'walk' | 'transfer' | 'initial' | 'this-leg';
};
export function initialAccessMinutes(leg: Leg, index: number) {
  return index === 0 ? leg.initialAccessMinutes : 0;
}
export function getLegAccess(journey: Journey, index: number): LegAccess {
  const leg = journey.legs[index];
  const previous = journey.legs[index - 1];
  const stop = stopsById[leg.fromId];
  const location = leg.lineId ? stop.accesses[leg.lineId] : stop.walkingAccess;
  const includedIn = !leg.lineId ? 'this-leg' : previous && !previous.lineId ? 'walk' : index === 0 ? 'initial' : 'transfer';
  const walkingMinutes = !leg.lineId ? leg.minutes : includedIn === 'walk' ? previous.minutes : includedIn === 'initial' ? leg.initialAccessMinutes : leg.transfer;
  const start = includedIn === 'walk' ? previous.from : index === 0 ? `${leg.from} · exterior` : `${leg.from} · arribada del tram anterior`;
  return { ...location, start, destination: leg.to, walkingMinutes, walkingMeters: leg.walkingMeters, includedIn };
}
