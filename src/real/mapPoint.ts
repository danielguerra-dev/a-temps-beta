import type { Place } from '../../shared/types';

export function mapPoint(lat: number, lon: number): Place {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new Error('Coordenades no vàlides.');
  const latitude = Number(lat.toFixed(6)), longitude = Number(lon.toFixed(6));
  return { id: `map:${latitude.toFixed(6)},${longitude.toFixed(6)}`, name: 'Punt seleccionat al mapa', lat: latitude, lon: longitude, kind: 'Lloc', source: 'Selecció manual al mapa' };
}
