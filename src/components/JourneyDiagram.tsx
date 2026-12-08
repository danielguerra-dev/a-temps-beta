import type { Journey } from '../data/mock';
import { getLegAccess } from '../data/access';

export default function JourneyDiagram({ journey }: { journey: Journey }) {
  return <figure className="journey-diagram"><figcaption>Recorregut complet · Diagrama simulat</figcaption>
    <ol>
      <li className="diagram-end"><span>Origen</span><strong>{journey.origin}</strong></li>
      {journey.legs.map((leg, index) => {
        const access = getLegAccess(journey, index);
        return <li key={index} className="diagram-leg">
          {access.includedIn === 'initial' && <p className="diagram-connection">Accés a peu · {access.walkingMinutes} min</p>}
          {leg.transfer > 0 && <p className="diagram-connection">Transbordament a {leg.from} · {leg.transfer} min a peu</p>}
          <strong>{leg.mode}{leg.lineId && ` · ${leg.line}`} · {leg.minutes} min</strong>
          <p>{leg.from} → {leg.to}</p>
          {leg.lineId && <p className="subtle">Espera: {leg.wait} min · {access.entrance}</p>}
        </li>;
      })}
      <li className="diagram-end"><span>Destinació</span><strong>{journey.destination}</strong></li>
    </ol><p className="subtle">Ordre dels trams, no un plànol de carrers ni navegació en temps real.</p>
  </figure>;
}
