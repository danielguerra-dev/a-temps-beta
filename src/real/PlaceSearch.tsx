import { useEffect, useId, useRef, useState } from 'react';
import type { Place } from '../../shared/types';
import { api, errorMessage } from './api';

export default function PlaceSearch({ label, value, onChange, onPreview }: { label: string; value: Place | null; onChange: (value: Place | null) => void; onPreview?: (value: Place | null) => void }) {
  const id = useId();
  const [query, setQuery] = useState(value?.name ?? '');
  const [results, setResults] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (value) { setQuery(value.name); setOpen(false); } }, [value]);
  useEffect(() => {
    setResults([]); setActive(-1); setMessage(''); setLoading(false);
    onPreview?.(null);
    if (query.trim().length < 2 || value?.name === query) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      api<{ places: Place[]; message?: string } | Place[]>(`/api/places?q=${encodeURIComponent(query.trim())}`, undefined, controller.signal)
        .then(data => {
          if (controller.signal.aborted) return;
          const places = Array.isArray(data) ? data : data.places;
          if (!Array.isArray(places)) throw new Error('El cercador no ha retornat resultats vàlids.');
          setResults(places); setMessage(places.length ? '' : (!Array.isArray(data) && data.message) || 'No s’han trobat llocs dins de l’AMB.');
          onPreview?.(places[0] ?? null);
        }).catch(error => { if (!controller.signal.aborted) setMessage(errorMessage(error)); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, value, onPreview]);
  function choose(place: Place) { onChange(place); setQuery(place.name); setOpen(false); setResults([]); input.current?.focus(); }
  return <div className="real-place">
    <label htmlFor={id}>{label}</label>
    <input id={id} ref={input} role="combobox" aria-expanded={open && results.length > 0} aria-autocomplete="list" aria-controls={`${id}-results`}
      aria-activedescendant={open && active >= 0 ? `${id}-result-${active}` : undefined} aria-describedby={`${id}-help`}
      autoComplete="off" placeholder="Municipi, carrer o estació" value={query} onFocus={() => setOpen(true)}
      onBlur={event => { if (!event.currentTarget.parentElement?.contains(event.relatedTarget)) setOpen(false); }}
      onChange={event => { const text = event.target.value; if (value) onChange(null); setQuery(text); setOpen(true); }}
      onKeyDown={event => {
        if (event.key === 'Escape') { setOpen(false); return; }
        if (event.key === 'ArrowDown') { event.preventDefault(); setOpen(true); setActive(index => Math.min(index + 1, results.length - 1)); }
        if (event.key === 'ArrowUp') { event.preventDefault(); setActive(index => Math.max(index - 1, 0)); }
        if (event.key === 'Enter' && open && active >= 0 && results[active]) { event.preventDefault(); choose(results[active]); }
      }}/>
    <div id={`${id}-help`} className="real-search-help" role="status">{loading ? 'Cercant llocs…' : value ? `${value.municipality ?? 'Punt seleccionat'} · ${value.kind ?? 'Lloc'}` : message || 'Selecciona un resultat del catàleg oficial.'}</div>
    {open && results.length > 0 && <ul id={`${id}-results`} role="listbox" aria-label={`Resultats: ${label}`} className="real-suggestions">
      {results.map((place, index) => <li role="option" id={`${id}-result-${index}`} aria-selected={active === index} key={`${place.id}-${index}`}>
        <button type="button" tabIndex={-1} onMouseDown={event => event.preventDefault()} onClick={() => choose(place)}><strong>{place.name}</strong><span>{place.kind ?? 'Lloc'} · {place.municipality ?? ''}</span></button>
      </li>)}
    </ul>}
  </div>;
}
