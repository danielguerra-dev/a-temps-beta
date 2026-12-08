import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Place } from '../../shared/types';
import { baseMap } from './baseMap';
import { mapPoint } from './mapPoint';
import { api, ApiError, errorMessage } from './api';

export default function PointPicker({ initial, onConfirm, onCancel }: { initial: Place | null; onConfirm: (place: Place) => void; onCancel: () => void }) {
  const element = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const [point, setPoint] = useState(() => mapPoint(initial?.lat ?? 41.3874, initial?.lon ?? 2.1686));
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [tilesFailed, setTilesFailed] = useState(false);
  useEffect(() => {
    if (!element.current) return;
    let mounted = true;
    const map = L.map(element.current, { scrollWheelZoom: false }).setView([point.lat, point.lon], initial ? 16 : 12);
    baseMap().on('tileerror', () => setTilesFailed(true)).addTo(map);
    const marker = L.circleMarker(map.getCenter(), { radius: 10, color: '#173f35', fillColor: '#aedb47', fillOpacity: 1, weight: 3 }).addTo(map);
    map.on('move', () => { if (mounted) marker.setLatLng(map.getCenter()); });
    map.on('moveend', () => {
      if (!mounted) return;
      request.current?.abort(); setBusy(false); setError('');
      const center = map.getCenter(); setPoint(mapPoint(center.lat, center.lng));
    });
    map.on('click', (event: L.LeafletMouseEvent) => map.panTo(event.latlng, { animate: false }));
    const observer = new ResizeObserver(() => { if (mounted) map.invalidateSize(); }); observer.observe(element.current);
    return () => { mounted = false; request.current?.abort(); observer.disconnect(); map.off('move moveend click'); map.stop(); map.remove(); };
    // The initial point is a seed; subsequent movement belongs to Leaflet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function confirm() {
    request.current?.abort(); const controller = new AbortController(); request.current = controller;
    setBusy(true); setError('');
    try {
      const result = await api<{ place: Place }>('/api/coverage', { place: point }, controller.signal);
      if (!controller.signal.aborted) onConfirm(result.place);
    } catch (e) {
      if (!controller.signal.aborted) setError(e instanceof ApiError && e.code === 'OUTSIDE_AMB' ? 'Fora de la zona de servei' : errorMessage(e));
    } finally { if (!controller.signal.aborted) setBusy(false); }
  }
  return <section className="point-picker">
    <p>{initial ? `Punt inicial aproximat: ${initial.name}.` : 'Zona de servei: municipis de l’AMB.'} Mou el mapa o toca el punt exacte.</p>
    <div ref={element} className="journey-map point-picker-map" aria-label="Mapa per seleccionar un punt"/>
    <p className="real-subtle" aria-live="polite">{point.lat.toFixed(6)}, {point.lon.toFixed(6)}</p>
    {tilesFailed && <p role="status">No s’ha pogut carregar la cartografia. Comprova la connexió abans d’escollir el punt.</p>}
    {error && <p className="real-message real-warning" role="alert">{error}</p>}
    <div className="real-actions"><button type="button" className="primary" disabled={busy || tilesFailed} onClick={() => void confirm()}>{busy ? 'Comprovant cobertura…' : 'Confirmar aquest punt'}</button><button type="button" className="secondary" onClick={onCancel}>Cancel·lar</button></div>
  </section>;
}
