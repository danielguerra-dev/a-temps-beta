import { useState } from 'react';
import { journeys, stopsById, type Journey } from '../data/mock';
import { arrivalFor, duration, formatTime, lines, transfers } from '../lib/journeys';

type Props = { route: Journey | null; savedJourneyIds: string[]; onSave: (route: Journey) => void; onCancel: () => void };
export default function RouteEditor({ route, savedJourneyIds, onSave, onCancel }: Props) {
  const [originId, setOriginId] = useState(route?.originId ?? '');
  const [destinationId, setDestinationId] = useState(route?.destinationId ?? '');
  const [selectedId, setSelectedId] = useState(route?.id ?? '');
  const origins = [...new Set(journeys.map(item => item.originId))];
  const destinations = [...new Set(journeys.filter(item => item.originId === originId).map(item => item.destinationId))];
  const options = journeys.filter(item => item.originId === originId && item.destinationId === destinationId);
  const selected = options.find(item => item.id === selectedId);
  const unavailable = (id: string) => savedJourneyIds.includes(id) && id !== route?.id;
  function changeOrigin(id: string) {
    setOriginId(id); setDestinationId(''); setSelectedId('');
  }
  return <form className="route-editor" onSubmit={event => {
    event.preventDefault();
    if (selected && !unavailable(selected.id)) onSave(selected);
  }}>
    <p className="subtle">Tria l’origen, la destinació i els transports del teu trajecte.</p>
    <div className="editor-fields">
      <div><label htmlFor="route-origin">Origen</label><select id="route-origin" required value={originId} onChange={e => changeOrigin(e.target.value)}>
        <option value="" disabled>Tria un origen</option>{origins.map(id => <option key={id} value={id}>{stopsById[id].name}</option>)}
      </select></div>
      <div><label htmlFor="route-destination">Destinació</label><select id="route-destination" required disabled={!originId} value={destinationId} onChange={e => { setDestinationId(e.target.value); setSelectedId(''); }}>
        <option value="" disabled>Tria una destinació</option>{destinations.map(id => <option key={id} value={id}>{stopsById[id].name}</option>)}
      </select></div>
    </div>
    {options.length > 0 && <fieldset><legend>Transports, parades i transbordos</legend>{options.map(option => <label className="route-choice" key={option.id}>
      <input type="radio" name="journey" required disabled={unavailable(option.id)} value={option.id} checked={selectedId === option.id} onChange={() => setSelectedId(option.id)}/>
      <span><strong>{lines(option).join(' + ')}</strong>
        <span>{option.title} · {duration(option)} min · {transfers(option)} transbordos · Arribada {arrivalFor(option)}</span>
        <span>{[...option.legs.map(leg => leg.from), option.destination].join(' → ')}</span>
        {unavailable(option.id) && <span>Ja desada a les teves rutes</span>}
      </span>
    </label>)}</fieldset>}
    <p className="subtle">{selected && `Sortida simulada: ${formatTime(selected.departureMinutes)}. `}Només es mostren combinacions del catàleg de demostració. La ruta es desa en aquest navegador.</p>
    <div className="editor-actions"><button className="primary" type="submit" disabled={!selected || unavailable(selected.id)}>Desar ruta habitual</button><button className="secondary" type="button" onClick={onCancel}>Cancel·lar</button></div>
  </form>;
}
