import type { LegAccess } from '../data/access';

export default function AccessDiagram({ access, line, walking }: { access: LegAccess; line: string; walking: boolean }) {
  return <figure className="access-map">
    <figcaption>Diagrama d’accés · Simulat, no a escala</figcaption>
    <ol className="map-stops">
      <li><span className="map-dot">1</span><div><span className="subtle">{walking ? 'Inici del tram a peu' : 'Punt de partida simulat'}</span><strong>{walking ? access.station : access.start}</strong></div></li>
      {!walking && <li className="map-pickup"><span className="map-dot">2</span><div><span className="map-link-label">A peu · {access.walkingMinutes} min · {access.walkingMeters} m aprox.</span><span className="subtle">On agafar {line}</span><strong>{access.station}</strong><span>{access.entrance}</span></div></li>}
      <li><span className="map-dot">{walking ? '2' : '3'}</span><div><span className="map-link-label">{walking ? `A peu · ${access.walkingMinutes} min · ${access.walkingMeters} m aprox.` : `Trajecte amb ${line}`}</span><span className="subtle">Destinació del tram</span><strong>{access.destination}</strong></div></li>
    </ol>
    <p className="subtle">Els punts indiquen l’ordre del trajecte, no la teva ubicació real ni un recorregut per carrers.</p>
  </figure>;
}
