import { readFile } from 'node:fs/promises';
import type { Place } from '../../shared/types.ts';
import { PlannerError } from '../planner/errors.ts';

type Point = [number, number];
type Polygon = Point[][];
type Geometry = { type: 'Polygon'; coordinates: Polygon } | { type: 'MultiPolygon'; coordinates: Polygon[] };
type Municipality = { properties: { CODIMUNI: string; NOMMUNI: string }; geometry: Geometry };
let features: Promise<Municipality[]> | undefined;

function municipalPolygons() {
  features ??= readFile(new URL('./data/amb-boundaries.geojson', import.meta.url), 'utf8')
    .then(text => {
      const data = JSON.parse(text) as { features: Municipality[] };
      if (data.features.length !== 36) throw new Error('AMB boundary dataset incomplete');
      return data.features;
    }).catch(() => { features = undefined; throw new PlannerError('COVERAGE_UNAVAILABLE', 'No es pot verificar el límit geogràfic de l’AMB.'); });
  return features;
}

export function pointInRing(point: Point, ring: Point[]): boolean {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]; const [xj, yj] = ring[j];
    // Include points exactly on a boundary, without inventing a buffer around the AMB.
    const cross = (x - xi) * (yj - yi) - (y - yi) * (xj - xi);
    if (Math.abs(cross) < 1e-14 && x >= Math.min(xi, xj) && x <= Math.max(xi, xj) && y >= Math.min(yi, yj) && y <= Math.max(yi, yj)) return true;
    if (((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function pointInPolygon(point: Point, rings: Polygon): boolean {
  return rings.length > 0 && pointInRing(point, rings[0]) && !rings.slice(1).some(ring => pointInRing(point, ring));
}

export function validCoordinates(place: Pick<Place, 'lat' | 'lon'>) {
  return Number.isFinite(place?.lat) && Number.isFinite(place?.lon) && Math.abs(place.lat) <= 90 && Math.abs(place.lon) <= 180;
}

export async function municipalityFor(place: Pick<Place, 'lat' | 'lon'>): Promise<string | null> {
  if (!validCoordinates(place)) return null;
  const point: Point = [place.lon, place.lat];
  const municipalities = await municipalPolygons();
  const match = municipalities.find(({geometry}) => geometry.type === 'Polygon'
    ? pointInPolygon(point, geometry.coordinates)
    : geometry.coordinates.some(polygon => pointInPolygon(point, polygon)));
  return match?.properties.NOMMUNI ?? null;
}

export async function assertInCoverage(place: Place): Promise<void> {
  if (!validCoordinates(place)) throw new PlannerError('INVALID_LOCATION', 'La ubicació no conté coordenades vàlides.', 400);
  if (!await municipalityFor(place)) throw new PlannerError('OUTSIDE_AMB', 'Aquest origen o destinació queda fora dels 36 municipis de l’AMB.', 422);
}
