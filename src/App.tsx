import { useEffect, useRef, useState } from 'react';
import { journeys, type Journey } from './data/mock';
import { alternativesFor, arrivalFor, duration, formatTime, lines, transfers } from './lib/journeys';
import RouteEditor from './components/RouteEditor';
import { initialAccessMinutes } from './data/access';
import JourneyDetails from './components/JourneyDetails';
import AlternativeCard from './components/AlternativeCard';
import { useUserRoutes } from './hooks/useUserRoutes';
import { useIncidentSimulation } from './hooks/useIncidentSimulation';
import DemoPanel from './components/DemoPanel';
import IncidentNotice from './components/IncidentNotice';
import JourneyDiagram from './components/JourneyDiagram';
import { useAndroidBack } from './hooks/useAndroidBack';
import { previousView, type View } from './lib/navigation';

function Icon({ kind, size = 22 }: { kind: 'train' | 'clock' | 'alert' | 'check' | 'walk'; size?: number }) {
  const paths = { train: <><rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 11h14M12 3v8M8 21l2-3m6 3-2-3M8 14h.01M16 14h.01"/></>, clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>, alert: <><path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5m0 3h.01"/></>, check: <path d="m5 12 4 4L19 6"/>, walk: <><circle cx="14" cy="4" r="2"/><path d="m7 12 3-4 4 1 3 4 3 1M11 9l-1 7-4 5m4-5 5 1 1 5"/></> };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>;
}
function Tags({ tags }: { tags: string[] }) { return <div className="tags">{tags.map((tag, i) => <span className={`tag ${tag === 'A peu' ? 'walking' : ''}`} key={`${tag}-${i}`}>{tag === 'A peu' && <Icon kind="walk" size={15}/>} {tag}</span>)}</div>; }

export default function App() {
  const [view, setView] = useState<View>('home');
  useAndroidBack(() => {
    if (view === 'home') return false;
    setView(previousView(view));
    return true;
  });
  const [inspected, setInspected] = useState<Journey | null>(null);
  const [selected, setSelected] = useState<Journey | null>(null);
  const saved = useUserRoutes();
  const { route } = saved;
  const [editingId, setEditingId] = useState<string | null>(null);
  const savedJourneys = saved.state.routes.map(item => journeys.find(journey => journey.id === item.journeyId)!);
  const simulation = useIncidentSimulation(savedJourneys, route?.id ?? null);

  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const incident = simulation.statuses.find(status => status.journeyId === route?.id)?.incident ?? null;
  const affectedJourneys = savedJourneys.filter(journey => simulation.statuses.some(status => status.journeyId === journey.id && status.incident));
  const alternatives = route && incident ? alternativesFor(route, incident) : [];
  function saveRoute(next: Journey) {
    saved.save(next, editingId); setSelected(null); setView('home');
  }
  function editRoute(create = false) {
    setEditingId(create ? null : saved.state.activeId); setView('edit');
  }
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    heading.current?.focus();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [view]);
  function reset() { simulation.restart(); saved.clearNotice(); setSelected(null); setInspected(null); setView('home'); }
  function demoAction(action: () => void) { action(); setSelected(null); setInspected(null); setView('home'); }
  function openAlert(journeyId: string) {
    const item = saved.state.routes.find(item => item.journeyId === journeyId);
    if (item) { saved.select(item.id); setSelected(null); setInspected(null); setView('incident'); }
  }
  const step = view === 'home' || view === 'edit' ? 0 : view === 'incident' ? 1 : 2;
  return <>
    <header className="header"><div className="header-inner"><a className="brand" href="#" onClick={e => { e.preventDefault(); setView('home'); }} aria-label="A temps, inici"><span className="brand-mark">a<span>·</span></span>A temps</a><span className="prototype">PMV <span> / </span> MOBILITAT</span></div></header>
    <main>
      <div className="demo"><span className="demo-dot"/>Demostració · Dades i horaris simulats</div>
      <IncidentNotice event={simulation.event} affected={affectedJourneys} onOpen={openAlert}/><nav aria-label="Progrés" className="progress">{['La teva ruta', 'Incidència', 'Alternatives'].map((label, i) => <span key={label} className={step === i ? 'active' : ''} aria-current={step === i ? 'step' : undefined}><b>{String(i + 1).padStart(2, '0')}</b>{label}</span>)}</nav>
      {view !== 'home' && <button className="back" onClick={() => setView(previousView(view))}>‹ {view === 'incident' || view === 'edit' ? 'Tornar a l’inici' : view === 'alternatives' ? 'Tornar a la incidència' : 'Tornar a les alternatives'}</button>}
      {view === 'edit' && <><div className="page-title"><p className="eyebrow">RUTA HABITUAL</p><h1 ref={heading} tabIndex={-1}>El teu trajecte, a la teva manera.</h1></div><RouteEditor route={editingId ? route : null} savedJourneyIds={saved.state.routes.map(item => item.journeyId)} onSave={saveRoute} onCancel={() => setView('home')}/></>}
      {view === 'home' && <>
        {saved.notice && <p role="status" className="save-notice notice-banner">{saved.notice}</p>}
        {!route ? <section className="route-card empty-routes"><p className="eyebrow">ELS TEUS TRAJECTES</p><h1 ref={heading} tabIndex={-1}>On vols anar?</h1><p>Configura els teus trajectes habituals i t’ajudarem a reaccionar ràpidament quan una incidència els afecti.</p><button className="primary" onClick={() => editRoute(true)}>Crear ruta habitual</button></section> : <>
        <div className="saved-routes-bar"><div><label htmlFor="saved-route">Les teves rutes habituals</label><select id="saved-route" value={saved.state.activeId ?? ''} onChange={event => { saved.select(event.target.value); setSelected(null); setInspected(null); }}>
          {saved.state.routes.map(item => { const journey = journeys.find(route => route.id === item.journeyId)!; return <option key={item.id} value={item.id}>{journey.origin} → {journey.destination} · {journey.title}</option>; })}
        </select></div><button className="secondary" onClick={() => editRoute(true)}>Afegir ruta</button></div>
        {savedJourneys.length > 1 && <ul className="route-status-list" aria-label="Estat de totes les rutes">{saved.state.routes.map(item => {
          const journey = journeys.find(candidate => candidate.id === item.journeyId)!;
          const status = simulation.statuses.find(candidate => candidate.journeyId === journey.id)!;
          return <li key={item.id}><button className={`route-state ${status.incident ? 'route-affected' : ''}`} aria-pressed={saved.state.activeId === item.id} onClick={() => { saved.select(item.id); setSelected(null); setInspected(null); }}><strong>{journey.origin} → {journey.destination}</strong><span>{status.incident ? `${status.incident.line} · +${status.delay} min` : 'Sense incidències'}</span></button></li>;
        })}</ul>}
        <div className="page-title"><p className="eyebrow">EL TEU TRAJECTE HABITUAL</p><h1 ref={heading} tabIndex={-1}>El teu trajecte, a punt.</h1><p>{route.origin} — {route.destination}</p></div>
        <div className="home-grid"><section className="route-card" aria-labelledby="route-title"><div className="card-top"><span className="eyebrow">RUTA GUARDADA</span><button className="text-button" onClick={() => editRoute()}>Editar ruta</button></div><h2 id="route-title">{route.title}</h2><p className="subtle">Sortida · {formatTime(route.departureMinutes)}. Arribar abans de les {formatTime(route.targetArrivalMinutes)}</p><ol className="route-line">{route.legs.map((leg, index) => <li key={index}><span className="station-dot"/><div><h3>{leg.from}</h3><p>{leg.minutes} min · {leg.mode}{initialAccessMinutes(leg, index) > 0 && ` · accés inicial ${initialAccessMinutes(leg, index)} min a peu`}{leg.wait > 0 && ` · espera ${leg.wait} min`}{leg.transfer > 0 && ` · transbordament ${leg.transfer} min`}</p><span className={`tag ${leg.mode === 'A peu' ? 'walking' : ''}`}>{leg.line}</span></div></li>)}<li><span className="station-dot"/><div><h3>{route.destination}</h3><p>Arribada habitual · {arrivalFor(route)}</p></div></li></ol><div className="route-bottom"><span><Icon kind="clock"/> <b>{duration(route)} min</b> habituals</span><span>{transfers(route)} transbordos</span></div><button className="text-button delete-route" onClick={() => { if (saved.state.activeId) saved.remove(saved.state.activeId); setSelected(null); }}>Eliminar ruta</button></section>
        <section className="status-column" aria-label="Estat del trajecte">{incident ? <div className="status-card affected" role="status"><span className="status-icon"><Icon kind="alert" size={27}/></span><p className="eyebrow">INCIDÈNCIA DETECTADA</p><h2>Hi ha un canvi<br/>en el teu trajecte.</h2><p><strong>{incident.line} · +{incident.delay} min</strong><br/>{incident.type}</p><p className="alert-arrival">{incident.section}<br/>Arribada amb retard: <strong>{arrivalFor(route, incident.delay)}</strong></p><button className="primary" onClick={() => setView('alternatives')}>Veure alternatives</button><button className="text-button" onClick={() => setView('incident')}>Veure incidència</button></div> : <div className="status-card normal"><span className="status-icon"><Icon kind="check" size={28}/></span><p className="eyebrow">TOT EN ORDRE</p><h2>La teva ruta,<br/>sense incidències.</h2><p>Arribada prevista a la destinació</p><div className="large-time">{arrivalFor(route)}<span>h</span></div><span className="status-foot">T’avisarem si una incidència afecta el trajecte.</span></div>}
        </section></div>
      </>}</>}
      {view === 'incident' && route && incident && <>
        <div className="page-title"><p className="eyebrow">INCIDÈNCIA A LA TEVA RUTA</p><h1 ref={heading} tabIndex={-1}>{incident.line}: el teu trajecte té retard.</h1><p>{route.origin} — {route.destination}</p></div>
        <section className="incident-card"><div className="incident-heading"><span className="status-icon"><Icon kind="alert" size={27}/></span><div><span className="tag">{incident.line}</span><h2>{incident.type}</h2></div></div><p>{incident.description}</p><dl className="incident-details"><div><dt>Tram afectat</dt><dd>{incident.section}</dd></div><div><dt>Gravetat</dt><dd>{incident.severity}</dd></div><div><dt>Retard aproximat</dt><dd className="delay">+{incident.delay} min</dd></div></dl><div className="impact"><Icon kind="clock"/><div>Si mantens la ruta habitual<strong>Arribada cap a les {arrivalFor(route, incident.delay)}</strong><span>{route.departureMinutes + duration(route) + incident.delay > route.targetArrivalMinutes ? `Després de les ${formatTime(route.targetArrivalMinutes)}, la teva hora límit.` : `Dins de l’hora límit de les ${formatTime(route.targetArrivalMinutes)}.`} Retard estimat del trajecte: {incident.delay} min.</span></div></div><button className="primary" onClick={() => setView('alternatives')}>Veure alternatives</button></section>
      </>}
      {view === 'alternatives' && route && incident && <>
        <div className="page-title"><p className="eyebrow">UN ALTRE CAMÍ A LA DESTINACIÓ</p><h1 ref={heading} tabIndex={-1}>Com vols continuar?</h1><p>Sortida a les {formatTime(route.departureMinutes)} · {route.origin} — {route.destination}</p></div>
        <div className="alternatives-grid">{alternatives.map((option, i) => <AlternativeCard key={option.id} option={option} original={route} delay={incident?.delay ?? 0} index={i} fastest={duration(option) === duration(alternatives[0])} onDetails={() => { setInspected(option); setView('journey'); }} onSelect={() => { setSelected(option); setView('confirmation'); }}/>)}</div>{alternatives.length === 0 && <p role="status">No hi ha alternatives disponibles per a aquest escenari del catàleg.</p>}<p className="estimate-note">Les durades inclouen els trams a peu i les esperes. Complexitat segons els canvis de transport: baixa (0), mitjana (1), alta (2 o més). Tot el trajecte és simulat.</p>
      </>}
      {view === 'journey' && route && incident && inspected && <section className="journey-page">
        <div className="page-title"><p className="eyebrow">DETALL DE L’ALTERNATIVA</p><h1 ref={heading} tabIndex={-1}>{inspected.title}</h1><p>{inspected.origin} → {inspected.destination}</p></div>
        <div className="journey-summary"><strong>{duration(inspected)} min</strong><span>Arribada {arrivalFor(inspected)}</span><span>{transfers(inspected)} transbordos</span></div>
        <JourneyDiagram journey={inspected}/>
        <h2 className="details-heading">Trams, esperes i accessos</h2><JourneyDetails journey={inspected}/>
        <button className="primary" onClick={() => { setSelected(inspected); setView('confirmation'); }}>Triar aquesta ruta</button>
      </section>}
      {view === 'confirmation' && selected && <section className="confirmation"><span className="success-icon"><Icon kind="check" size={38}/></span><p className="eyebrow">ALTERNATIVA SELECCIONADA</p><h1 ref={heading} tabIndex={-1}>Ja tens un altre camí.</h1><p>Has triat: <strong>{selected.title.toLocaleLowerCase('ca')}</strong>.</p><Tags tags={lines(selected)}/><div className="confirmation-time"><span>Arribada aproximada · {selected.destination}</span><strong>{arrivalFor(selected)}<small> h</small></strong><span>{duration(selected)} min · {transfers(selected)} transbordos</span></div><JourneyDiagram journey={selected}/><h2 className="details-heading">Trams i accessos</h2><JourneyDetails journey={selected}/><p className="subtle">Selecció de prova. No s’ha reservat cap transport.</p><button className="primary" onClick={() => setView('home')}>Tornar a l’inici</button></section>}
      <DemoPanel simulation={simulation} onRestart={reset} onNormal={() => demoAction(simulation.normal)} onTrigger={kind => demoAction(() => simulation.trigger(kind))}/>
      <footer><span>A temps <span aria-hidden="true">/</span> Prototip de mobilitat</span><span>Mobilitat quotidiana · Dades simulades</span></footer>
    </main>
  </>;
}



