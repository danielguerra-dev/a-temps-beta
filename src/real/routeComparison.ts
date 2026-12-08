import type { Itinerary } from '../../shared/types';

// Compare only options from the same query. Earliest arrival is not shortest in-vehicle duration.
export function routeLabels(item: Itinerary, options: Itinerary[]): string[] {
  if (options.length < 2) return [];
  const metrics: [string, (i: Itinerary) => number][] = [
    ['Arribada més aviat', i => Date.parse(i.endTime)],
    ['Menys caminada', i => i.walkSeconds],
    ['Menys transbordaments', i => i.transfers],
  ];
  return metrics.filter(([, value]) => value(item) === Math.min(...options.map(value)) && options.some(i => value(i) > value(item))).map(([label]) => label);
}
export function queryTravelMinutes(item: Itinerary, departure: string) {
  const start = Date.parse(departure);
  if (!Number.isFinite(start) || Date.parse(item.startTime) < start) return null;
  return { total: Math.ceil((Date.parse(item.endTime) - start) / 60000), initialWait: Math.max(0, Math.ceil((Date.parse(item.startTime) - start) / 60000)) };
}
