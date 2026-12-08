import type { Journey } from '../data/mock';
import { duration } from '../lib/journeys';
import { getLegAccess } from '../data/access';
import AccessDiagram from './AccessDiagram';

export default function JourneyDetails({ journey }: { journey: Journey }) {
  return <div className="journey-details">
    <ol className="journey-legs">{journey.legs.map((leg, index) => {
      const access = getLegAccess(journey, index);
      const walking = leg.lineId === null;
      return <li key={`${journey.id}-${index}`}>
      <div className="leg-heading"><span className="option-number">{index + 1}</span><strong>{leg.mode}{leg.mode !== 'A peu' && ` · ${leg.line}`}</strong><span>{leg.minutes} min</span></div>
      <p className="boarding-station">{access.station} → {leg.to}</p>
      <details className="access-disclosure"><summary>Veure detalls<span className="sr-only"> del tram {index + 1}: {leg.line}</span></summary>
        <dl className="access-facts">
          <div><dt>{walking ? 'Punt de sortida' : 'Estació / parada exacta'}</dt><dd>{access.station}</dd></div>
          <div><dt>Transport / operador</dt><dd>{leg.mode}{leg.operator && ` · ${leg.operator}`}</dd></div><div><dt>Adreça / ubicació</dt><dd>{access.address}</dd></div>
          <div><dt>Accés i referència</dt><dd>{access.entrance}. {access.reference}.</dd></div>
          <div><dt>{walking ? 'Recorregut a peu' : 'Com arribar al punt d’embarcament'}</dt><dd>{walking ? `De ${access.station} fins a ${leg.to}` : `De ${access.start} fins a ${access.station}, per ${access.entrance.toLocaleLowerCase('ca')}`}<br/><strong>{access.walkingMinutes} min a peu · {access.walkingMeters} m aprox.</strong></dd></div>
          <div><dt>Destinació del tram{!walking && ' / sentit de viatge'}</dt><dd>{leg.to}</dd></div>
          {!walking && <div><dt>Espera estimada abans de pujar</dt><dd>{leg.wait} min</dd></div>}
          {leg.transfer > 0 && <div><dt>Transbordament</dt><dd>{leg.transfer} min, inclòs el camí fins a l’accés.</dd></div>}
        </dl>
        {journey.legs[index + 1] && <p className="subtle">Següent tram: {journey.legs[index + 1].line} · {journey.legs[index + 1].from} → {journey.legs[index + 1].to}</p>}<p className="access-timing">{access.includedIn === 'walk' ? 'Aquest accés ja està inclòs en el tram a peu anterior; no se suma dues vegades.' : access.includedIn === 'transfer' ? 'Aquest camí està inclòs en el temps de transbordament.' : access.includedIn === 'initial' ? 'Aquest accés inicial està inclòs en la durada total, a més del temps dins del vehicle.' : 'Aquesta distància i aquest temps corresponen al tram a peu complet.'}</p>
        <p className="subtle">Adreça, accessos i referències simulats per a la prova.</p>
      </details>
      <details className="access-disclosure map-disclosure"><summary>Veure diagrama d’accés<span className="sr-only"> del tram {index + 1}: {leg.line}</span></summary><AccessDiagram access={access} line={leg.line} walking={walking}/></details>
    </li>;})}</ol>
    <p className="detail-total">Total: <strong>{duration(journey)} min</strong> · Inclou accessos a peu, trajectes, esperes i transbordaments.</p>
  </div>;
}
