import JourneyMap from './JourneyMap';
import ServerSettings from './ServerSettings';
import PointPicker from './PointPicker';
import { routeLabels, queryTravelMinutes } from './routeComparison';
import { useEffect, useRef, useState } from 'react';
import type { AlternativesResult, Coverage, Impact, Incident, IncidentFeed, Itinerary, Leg, Place, PlanResult, SavedJourney } from '../../shared/types';
import { useAndroidBack } from '../hooks/useAndroidBack';
import { api, errorMessage, safeSource, localBetaBuild } from './api';
import { locate } from './location';
import { itineraryCacheKey, readItineraryCache, readRealRoutes, REAL_ROUTES_KEY, writeItineraryCache, writeRealRoutes } from './storage';
import { nextOccurrence, usableCachedItinerary, overlapsJourney, selectExactItinerary, signatureOf, timeInBarcelona, WEEKDAYS } from './recurrence';
import { alertKey, consumeMatchingAlert, readSeenAlerts, rememberAlerts } from './alerts';
import { coverageBadge } from './coverage';
import PlaceSearch from './PlaceSearch';
import './real.css';

type Screen = 'point' | 'home' | 'search' | 'results' | 'detail' | 'incident' | 'alternatives' | 'confirmation';
type Health = { planner?: Coverage; coverage?: Coverage; message?: string };
type ImpactResponse = { impacts: Impact[]; feeds: IncidentFeed[] };
type RouteMonitoring = { state: 'future' | 'checking' | 'ready' | 'choice' | 'unavailable'; next: string; occurrence: string; message?: string; candidates?: Itinerary[] };
const WEEK_LABELS = ['Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'];
const minutes = (seconds: number) => Math.ceil(seconds / 60);
const clock = (iso: string) => new Date(iso).toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' });
const stamp = (iso: string | null) => iso && Number.isFinite(Date.parse(iso)) ? new Date(iso).toLocaleString('ca-ES', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Madrid' }) : 'No disponible';
const localNow = () => { const date = new Date(); date.setMinutes(date.getMinutes() - date.getTimezoneOffset()); return date.toISOString().slice(0, 16); };
const modeName = (mode: string) => ({ WALK: 'A peu', BUS: 'Autobús', SUBWAY: 'Metro', RAIL: 'Tren', TRAM: 'Tramvia', FERRY: 'Vaixell', FUNICULAR: 'Funicular' }[mode] ?? mode);
const stateName = (state: IncidentFeed['state']) => ({ fresh: 'Dades actualitzades', stale: 'Informació desactualitzada', unavailable: 'Servei temporalment no disponible', unknown: 'Actualitat no verificable', unconfigured: 'Sense cobertura activa' }[state]);

function Source({ value, label = 'Font oficial' }: { value?: string; label?: string }) {
  const href = safeSource(value);
  return href ? <a href={href} target="_blank" rel="noreferrer">{label} ↗</a> : <span>{label}: {value || 'no disponible'}</span>;
}
function Summary({ itinerary }: { itinerary: Itinerary }) {
  return <>
    <div className="real-metrics"><div><strong>{minutes(itinerary.durationSeconds)}<small> min</small></strong><span>Durada total</span></div><div><strong>{clock(itinerary.endTime)}</strong><span>Arribada prevista</span></div></div>
    <div className="real-comparison"><span>{itinerary.transfers} transbordaments</span><span>{minutes(itinerary.walkSeconds)} min a peu</span></div>
    <p className="real-subtle">{itinerary.realtime ? 'Inclou estimacions en temps real; consulta cada tram.' : 'Horari programat · no és una arribada confirmada en temps real.'}</p>
  </>;
}
function JourneyLeg({ leg, prior }: { leg: Leg; prior?: Leg }) {
  const wait = prior ? Math.max(0, Math.round((Date.parse(leg.startTime) - Date.parse(prior.endTime)) / 60000)) : 0;
  return <li className="real-leg"><div className="real-leg-heading"><strong>{modeName(leg.mode)}{leg.routeName ? ` · ${leg.routeName}` : ''}</strong><span>{minutes(leg.durationSeconds)} min</span></div>
    <p><strong>{leg.from.name}</strong> → {leg.to.name}</p>
    <p className="real-subtle">{clock(leg.startTime)} – {clock(leg.endTime)} · {leg.realtime ? 'Estimació actualitzada' : 'Horari programat'}{wait > 0 && ` · espera prevista ${wait} min`}</p>
    <details><summary>Veure detalls del tram</summary><dl>
      <div><dt>Punt de sortida</dt><dd>{leg.from.name}</dd></div>
      {leg.operator && <div><dt>Operador</dt><dd>{leg.operator}</dd></div>}
      {leg.headsign && <div><dt>Direcció</dt><dd>{leg.headsign}</dd></div>}
      {leg.platform && <div><dt>Andana indicada per la font</dt><dd>{leg.platform}</dd></div>}
      <div><dt>Destinació del tram</dt><dd>{leg.to.name}</dd></div>
      {leg.mode === 'WALK' && <div><dt>Desplaçament a peu</dt><dd>{Math.round(leg.distanceMeters)} m · {minutes(leg.durationSeconds)} min</dd></div>}
    </dl>
      {leg.instructions?.length ? <ol className="real-walk-instructions">{leg.instructions.map((text, index) => <li key={index}>{text}</li>)}</ol> : <p className="real-subtle">{leg.mode === 'WALK' ? 'La font no proporciona indicacions de carrer per a aquest tram.' : 'No hi ha informació verificada de l’accés exacte o de l’andana, més enllà de les dades indicades.'}</p>}
    </details>
  </li>;
}
function IncidentCard({ incident }: { incident: Incident }) {
  return <div className={`real-incident real-severity-${incident.severity}`}>
    <p className="eyebrow">{incident.provider} · {incident.severity === 'high' ? 'Afectació important' : incident.severity === 'medium' ? 'Alteració del servei' : 'Gravetat no indicada'}</p>
    <h2>{incident.title}</h2><p>{incident.description}</p>
    <p className="real-subtle">{incident.reliability === 'verified' ? 'Informació oficial amb actualitat verificada' : 'Actualitat o afectació pendent de verificar'} · Dada: {stamp(incident.updatedAt)}</p>
    <Source value={incident.sourceUrl}/>
  </div>;
}

export default function RealApp() {
  const [initial] = useState(() => {
    try { return readRealRoutes(localStorage); } catch { return { routes: [], warning: 'L’emmagatzematge local no està disponible. Les rutes es conservaran durant aquesta sessió.' }; }
  });
  const [routes, setRoutes] = useState<SavedJourney[]>(initial.routes);
  const [storageWarning, setStorageWarning] = useState(initial.warning);
  const [queriedDeparture, setQueriedDeparture] = useState('');
  const [screen, setScreen] = useState<Screen>('home');
  const [activeId, setActiveId] = useState(initial.routes[0]?.id ?? '');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [from, setFrom] = useState<Place | null>(null);
  const [fromPreview, setFromPreview] = useState<Place | null>(null);
  const [toPreview, setToPreview] = useState<Place | null>(null);
  const [picking, setPicking] = useState<'from' | 'to'>('from');
  const [pickerSeed, setPickerSeed] = useState<Place | null>(null);
  const [to, setTo] = useState<Place | null>(null);
  const [dateTime, setDateTime] = useState(localNow);
  const [searchKey, setSearchKey] = useState(0);
  const [result, setResult] = useState<PlanResult | null>(null);
  const [detail, setDetail] = useState<Itinerary | null>(null);
  const [detailParent, setDetailParent] = useState<'results' | 'alternatives' | 'home'>('results');
  const [chosen, setChosen] = useState<Itinerary | null>(null);
  const [currentIncident, setCurrentIncident] = useState<Incident | null>(null);
  const [feeds, setFeeds] = useState<IncidentFeed[]>([]);
  const [impacts, setImpacts] = useState<Impact[]>([]);
  const [feedError, setFeedError] = useState('');
  const [checking, setChecking] = useState(false);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [health, setHealth] = useState<Health | null>(null);
  const [healthError, setHealthError] = useState('');
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [alerts, setAlerts] = useState<Impact[]>([]);
  const [monitoring, setMonitoring] = useState<Record<string, RouteMonitoring>>({});
  const [liveItineraries, setLiveItineraries] = useState<Record<string, Itinerary>>({});
  const cache = useRef((() => { try { return readItineraryCache(localStorage); } catch { return {}; } })());
  const [avoids, setAvoids] = useState<AlternativesResult['avoids']>([]);
  const [offline, setOffline] = useState(!navigator.onLine);
  const [refresh, setRefresh] = useState(0);
  const request = useRef<AbortController | null>(null);
  const [initialSeen] = useState(readSeenAlerts);
  const seen = useRef(initialSeen);
  const heading = useRef<HTMLHeadingElement>(null);
  const active = routes.find(item => item.id === activeId) ?? null;
  const routeImpacts = impacts.filter(item => item.journeyId === active?.id);

  function navigate(next: Screen) { request.current?.abort(); setBusy(false); setError(''); setScreen(next); }
  function back() {
    if (screen === 'home') return false;
    navigate(screen === 'point' ? 'search' : screen === 'detail' ? detailParent : screen === 'alternatives' ? 'incident' : screen === 'confirmation' ? 'alternatives' : screen === 'results' ? 'search' : 'home');
    return true;
  }
  useAndroidBack(back);
  useEffect(() => { heading.current?.focus(); window.scrollTo({ top: 0 }); }, [screen]);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const change = () => setOffline(!navigator.onLine);
    addEventListener('online', change); addEventListener('offline', change);
    return () => { removeEventListener('online', change); removeEventListener('offline', change); };
  }, []);
  useEffect(() => {
    // Persist the legacy schema migration once, without changing demo storage.
    try {
      const raw = JSON.parse(localStorage.getItem(REAL_ROUTES_KEY) ?? '[]');
      if (Array.isArray(raw) && raw.some(item => item && (!item.schedule || !item.signature))) {
        setStorageWarning(writeRealRoutes(localStorage, initial.routes));
      }
    } catch { /* Leave corrupt storage untouched rather than destroy recoverable data. */ }
  }, [initial]);
  useEffect(() => {
    let controller: AbortController | null = null;
    const poll = () => {
      if (document.visibilityState === 'hidden' || offline) return;
      controller?.abort(); controller = new AbortController(); const current = controller;
      api<Health>('/api/health', undefined, current.signal).then(data => {
        if (!current.signal.aborted) { setHealth(data); setHealthError(''); }
      }).catch(error => { if (!current.signal.aborted) { setHealth(null); setHealthError(errorMessage(error)); } });
    };
    poll(); const timer = setInterval(poll, 60000);
    document.addEventListener('visibilitychange', poll);
    return () => { controller?.abort(); clearInterval(timer); document.removeEventListener('visibilitychange', poll); };
  }, [refresh, offline]);
  useEffect(() => {
    let controller: AbortController | null = null;
    let disposed = false;
    const check = async () => {
      if (document.visibilityState === 'hidden' || offline) return;
      controller?.abort(); controller = new AbortController(); const current = controller;
      setChecking(true);
      const now = new Date();
      const statuses: Record<string, RouteMonitoring> = {};
      const currentItineraries: Record<string, Itinerary> = {};
      const datedJourneys: SavedJourney[] = [];
      try {
        // Refresh each upcoming/ongoing occurrence. Saved historic snapshots NEVER go to /api/impacts.
        for (const route of routes) {
          if (current.signal.aborted) return;
          const occurrence = nextOccurrence(route, now);
          if (!occurrence) continue;
          if (!occurrence.withinWindow) {
            statuses[route.id] = { state: 'future', next: occurrence.start, occurrence: occurrence.key };
            continue;
          }
          statuses[route.id] = { state: 'checking', next: occurrence.start, occurrence: occurrence.key };
          try {
            const cached = cache.current[itineraryCacheKey(route.id, occurrence.key)];
            const planned: PlanResult = usableCachedItinerary(cached, route, occurrence, now) ? {itineraries:[cached],source:cached.source,fetchedAt:cached.fetchedAt} : await api<PlanResult>('/api/plan', { from: route.from, to: route.to, dateTime: occurrence.start }, current.signal);
            if (!Array.isArray(planned.itineraries)) throw new Error('El planificador no ha retornat itineraris vàlids.');
            const exact = selectExactItinerary(planned.itineraries, route.signature, occurrence.start);
            if (!exact || Date.parse(exact.endTime) <= now.getTime()) {
              statuses[route.id] = { state: 'choice', next: occurrence.start, occurrence: occurrence.key,
                candidates: planned.itineraries.filter(item => Date.parse(item.endTime) > now.getTime()),
                message: 'No hi ha una coincidència exacta amb les parades i els trams desats. No s’ha canviat la ruta.' };
              continue;
            }
            statuses[route.id] = { state: 'ready', next: occurrence.start, occurrence: occurrence.key };
            currentItineraries[route.id] = exact;
            cache.current[itineraryCacheKey(route.id, occurrence.key)] = exact;
            datedJourneys.push({ ...route, itinerary: exact, occurrence: occurrence.key });
          } catch (error) {
            if (current.signal.aborted) return;
            statuses[route.id] = { state: 'unavailable', next: occurrence.start, occurrence: occurrence.key,
              message: errorMessage(error) };
          }
        }
        if (disposed || current.signal.aborted) return;
        setMonitoring(statuses); setLiveItineraries(currentItineraries);
        try { writeItineraryCache(localStorage, cache.current); } catch { /* No persistent storage available. */ }
        const data = await api<ImpactResponse>('/api/impacts', { journeys: datedJourneys }, current.signal);
        if (disposed || current.signal.aborted) return;
        if (!Array.isArray(data.feeds) || !Array.isArray(data.impacts)) throw new Error('El servei d’incidències no ha retornat dades vàlides.');
        setFeeds(data.feeds); setImpacts(data.impacts); setFeedError(''); setCheckedAt(new Date().toISOString());
        const freshProviders = new Set(data.feeds.filter(feed => feed.state === 'fresh').map(feed => feed.provider));
        const added: Impact[] = [];
        for (const impact of data.impacts) {
          const itinerary = currentItineraries[impact.journeyId];
          if (impact.confidence !== 'confirmed' || impact.incident.reliability !== 'verified' ||
            !freshProviders.has(impact.incident.provider) || !itinerary || !overlapsJourney(impact.incident, itinerary) ||
            !datedJourneys.some(route => route.id === impact.journeyId && route.alertsEnabled && route.occurrence === impact.occurrence)) continue;
          const key = alertKey(impact);
          if (!seen.current.has(key)) { seen.current.add(key); added.push(impact); }
        }
        if (added.length) setAlerts(previous => [...previous, ...added]);
        if (seen.current.size > 500) seen.current = new Set([...seen.current].slice(-250));
        rememberAlerts(seen.current);
      } catch (error) {
        if (!disposed && !current.signal.aborted) { setFeedError(errorMessage(error)); setImpacts([]); setFeeds([]); }
      } finally { if (!disposed && !current.signal.aborted) setChecking(false); }
    };
    void check(); const timer = setInterval(() => { void check(); }, 60000);
    const visible = () => { void check(); }; document.addEventListener('visibilitychange', visible);
    return () => { disposed = true; clearInterval(timer); controller?.abort(); document.removeEventListener('visibilitychange', visible); };
  }, [routes, refresh, offline]);

  function updateRoutes(next: SavedJourney[]) {
    setRoutes(next);
    try { setStorageWarning(writeRealRoutes(localStorage, next)); }
    catch { setStorageWarning('No es poden desar les rutes al dispositiu. Els canvis només es conserven durant aquesta sessió.'); }
  }
  function startSearch(item?: SavedJourney) {
    setFrom(item?.from ?? null); setTo(item?.to ?? null); setDateTime(localNow()); setEditingId(item?.id ?? null);
    setSearchKey(key => key + 1); setResult(null); setNotice(''); navigate('search');
  }
  async function search() {
    if (!from || !to) { setError('Selecciona un origen i una destinació del cercador.'); return; }
    if (!Number.isFinite(Date.parse(dateTime))) { setError('Selecciona una data i hora vàlides.'); return; }
    const controller = new AbortController(); request.current?.abort(); request.current = controller;
    setBusy(true); setError(''); setResult(null);
    try {
      const data = await api<PlanResult>('/api/plan', { from, to, dateTime: new Date(dateTime).toISOString() }, controller.signal);
      if (controller.signal.aborted) return;
      if (!Array.isArray(data.itineraries)) throw new Error('El planificador no ha retornat itineraris vàlids.');
      setQueriedDeparture(new Date(dateTime).toISOString()); setResult(data); setScreen('results');
    } catch (error) { if (!controller.signal.aborted) setError(errorMessage(error)); }
    finally { if (!controller.signal.aborted) setBusy(false); }
  }
  function save(itinerary: Itinerary) {
    const existing = routes.find(item => item.id === editingId);
    const item: SavedJourney = { id: existing?.id ?? crypto.randomUUID(), name: `${itinerary.from.name} → ${itinerary.to.name}`,
      from: itinerary.from, to: itinerary.to, itinerary,
      schedule: existing?.schedule ?? { days: [...WEEKDAYS.days], time: timeInBarcelona(new Date(itinerary.startTime)) },
      signature: signatureOf(itinerary), alertsEnabled: existing?.alertsEnabled ?? false, savedAt: new Date().toISOString() };
    updateRoutes(existing ? routes.map(route => route.id === item.id ? item : route) : [...routes, item]);
    cache.current[itineraryCacheKey(item.id, new Date(itinerary.startTime).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' }))] = itinerary;
    writeItineraryCache(localStorage, cache.current);
    setActiveId(item.id); setEditingId(null); setNotice('Ruta desada al dispositiu. Els horaris corresponen a la consulta indicada.'); navigate('home');
  }
  function openIncident(incident: Incident, journeyId?: string) {
    if (journeyId) setActiveId(journeyId);
    setCurrentIncident(incident);
    if (journeyId) setAlerts(current => consumeMatchingAlert(current, incident, journeyId));
    navigate('incident');
  }
  async function alternatives() {
    if (!active || !currentIncident) return;
    const currentItinerary = liveItineraries[active.id];
    const occurrence = nextOccurrence(active);
    if (!currentItinerary || !occurrence?.withinWindow) {
      setError('No hi ha cap itinerari vigent comprovat per a aquesta ruta. Actualitza les dades abans de consultar alternatives.'); return;
    }
    const controller = new AbortController(); request.current?.abort(); request.current = controller;
    setBusy(true); setError(''); setResult(null);
    try {
      const departure = new Date(Math.max(Date.parse(occurrence.start), Date.now())).toISOString();
      const data = await api<AlternativesResult>('/api/alternatives', {
        journey: { ...active, itinerary: currentItinerary, occurrence: occurrence.key }, incident: currentIncident,
        dateTime: departure,
      }, controller.signal);
      if (controller.signal.aborted) return;
      if (!Array.isArray(data.itineraries)) throw new Error('El planificador no ha retornat alternatives vàlides.');
      setQueriedDeparture(departure); setAvoids(data.avoids ?? []); setResult(data); setScreen('alternatives');
    } catch (error) { if (!controller.signal.aborted) setError(errorMessage(error)); }
    finally { if (!controller.signal.aborted) setBusy(false); }
  }
  function acceptCandidate(route: SavedJourney, itinerary: Itinerary, occurrence: string) {
    const updated = { ...route, signature: signatureOf(itinerary), itinerary };
    cache.current[itineraryCacheKey(route.id, occurrence)] = itinerary;
    writeItineraryCache(localStorage, cache.current);
    updateRoutes(routes.map(item => item.id === route.id ? updated : item));
    setNotice('Has triat explícitament un nou recorregut. Se n’han actualitzat els trams de referència.');
  }
  function updateSchedule(route: SavedJourney, days: number[], time: string) {
    if (!days.length || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return;
    updateRoutes(routes.map(item => item.id === route.id ? { ...item, schedule: { days, time } } : item));
  }
  async function useLocation() {
    setLocating(true); setError('');
    try { setFrom(await locate()); } catch (error) { setError(errorMessage(error)); } finally { setLocating(false); }
  }
  function inspect(itinerary: Itinerary, parent: 'results' | 'alternatives' | 'home') { setDetail(itinerary); setDetailParent(parent); navigate('detail'); }
  const { healthy: badgeOkay, text: badgeText } = coverageBadge({ offline, healthError, feedError, planner: health?.planner, feeds });
  const alert = alerts[0] ?? null;
  const screenTitle = { point: picking === 'from' ? 'Tria l’origen al mapa.' : 'Tria la destinació al mapa.', home: 'El teu trajecte, a punt.', search: 'On vols anar?', results: 'Tria el teu trajecte.', detail: 'El recorregut, tram a tram.', incident: 'Què afecta el teu trajecte?', alternatives: 'Compara altres opcions.', confirmation: 'Ja tens un altre camí.' }[screen];

  return <div className="real-app">
    <header className="header"><div className="header-inner"><a className="brand" href="#" onClick={event => { event.preventDefault(); navigate('home'); }}><img className="app-logo" src="/brand/app.webp" alt="A temps"/></a><span className="prototype">{localBetaBuild ? "BETA LOCAL · AMB" : "MOBILITAT · AMB"}</span></div></header>
    <main>
      <ServerSettings/>
      <div className={`real-mode ${badgeOkay ? 'real-mode-healthy' : 'real-mode-unknown'}`} role="status"><span className="real-mode-dot"/>{badgeText}</div>
      {offline && <div className="real-message real-error" role="status">Sense connexió. Pots consultar les rutes desades; no podem actualitzar horaris ni incidències.</div>}
      {storageWarning && <p className="real-message real-warning" role="status">{storageWarning}</p>}
      {alert && <aside className="real-message real-warning" role="status"><strong>Incidència rellevant per a una ruta amb avisos activats</strong><p>{alert.incident.title}</p><div className="real-actions"><button className="secondary" onClick={() => openIncident(alert.incident, alert.journeyId)}>Obrir incidència</button><button className="text-button" onClick={() => setAlerts(current => current.slice(1))}>Tancar avís</button></div></aside>}
      {screen !== 'home' && <div className="startup-brand"><img src="/brand/startup.webp" alt="En ruta"/><span>Els teus trajectes</span></div>}
      {screen !== 'home' && <button className="back real-back" onClick={back}>‹ Tornar</button>}
      <div className="page-title"><p className="eyebrow">{screen === 'home' ? 'LES TEVES RUTES' : screen === 'incident' ? 'INFORMACIÓ DEL SERVEI' : 'PLANIFICA EL TRAJECTE'}</p><h1 ref={heading} tabIndex={-1}>{screenTitle}</h1></div>
      {error && <p className="real-message real-error" role="alert">{error}</p>}

      {screen === 'home' && <>
        {notice && <p className="real-message" role="status">{notice}</p>}
        <div className="real-home-actions"><button className="primary" onClick={() => startSearch()}>Planifica un trajecte</button><button className="secondary" disabled={checking} onClick={() => setRefresh(value => value + 1)}>{checking ? 'Actualitzant…' : 'Actualitzar dades'}</button></div>
        {!routes.length ? <section className="route-card real-empty"><h2>Un origen. Una destinació. Les dades disponibles.</h2><p>Cerca un trajecte dins de l’AMB i desa’l per consultar-lo més endavant.</p><p className="real-subtle">El cercador només mostra llocs del catàleg oficial connectat. No tots els operadors tenen informació d’incidències disponible.</p></section> : <>
          <div className="real-saved-select"><label htmlFor="real-saved">Ruta habitual</label><select id="real-saved" value={activeId} onChange={event => setActiveId(event.target.value)}>{routes.map(route => <option value={route.id} key={route.id}>{route.name}</option>)}</select></div>
          {active && <section className="route-card real-saved-route"><div className="real-card-top"><p className="eyebrow">RUTA DESADA</p><button className="text-button" onClick={() => startSearch(active)}>Editar i consultar de nou</button></div><h2>{active.name}</h2>
            <fieldset className="real-schedule"><legend>Dies i hora habituals (Barcelona)</legend>
              <div className="real-days">{WEEK_LABELS.map((label, index) => <label key={label}>
                <input type="checkbox" checked={active.schedule.days.includes(index + 1)}
                  onChange={event => updateSchedule(active, event.target.checked ? [...active.schedule.days, index + 1].sort() : active.schedule.days.filter(day => day !== index + 1), active.schedule.time)}/>{label}
              </label>)}</div>
              <label>Hora de sortida <input type="time" value={active.schedule.time} onChange={event => updateSchedule(active, active.schedule.days, event.target.value)}/></label>
            </fieldset>
            {monitoring[active.id] && <p className={`real-message ${monitoring[active.id].state === 'ready' ? '' : 'real-warning'}`} role="status">
              <strong>Propera sortida: {stamp(monitoring[active.id].next)}</strong><br/>
              {monitoring[active.id].state === 'future' ? 'Encara no s’ha consultat cap incidència: la sortida queda fora de les pròximes 3 hores.' :
                monitoring[active.id].state === 'ready' ? 'Itinerari vigent recalculat per a aquesta sortida.' :
                  monitoring[active.id].state === 'checking' ? 'Comprovant el trajecte…' : monitoring[active.id].message}
            </p>}
            {monitoring[active.id]?.state === 'choice' && <div className="real-candidates"><h3>Tria un recorregut per continuar</h3>
              {!monitoring[active.id].candidates?.length ? <p>El planificador no ofereix itineraris vigents per comparar.</p> :
                monitoring[active.id].candidates?.map(candidate => <div className="real-candidate" key={candidate.id}>
                  <p>{candidate.legs.filter(leg => leg.mode !== 'WALK').map(leg => `${leg.routeName ?? leg.mode}: ${leg.from.name} → ${leg.to.name}`).join(' · ') || 'Recorregut a peu'}</p>
                  <p className="real-subtle">Sortida: {clock(candidate.startTime)} · Arribada: {clock(candidate.endTime)}</p>
                  <button className="secondary" onClick={() => acceptCandidate(active, candidate, monitoring[active.id].occurrence)}>Seleccionar aquest recorregut</button>
                </div>)}
            </div>}
            <p className="real-subtle">Últim itinerari desat: {stamp(active.itinerary.startTime)}. No es tracta d’un horari confirmat per a altres dies.</p>
            <p className="real-subtle">{liveItineraries[active.id] ? "Itinerari de la pròxima sortida comprovada:" : "Exemple històric desat (no vigent):"}</p><Summary itinerary={liveItineraries[active.id] ?? active.itinerary}/><div className="tags">{active.itinerary.legs.filter(leg => leg.mode !== 'WALK').map(leg => <span className="tag" key={leg.id}>{leg.routeName ?? modeName(leg.mode)}</span>)}</div>
            
            <div className="real-actions"><button className="secondary" onClick={() => inspect(liveItineraries[active.id] ?? active.itinerary, 'home')}>Veure recorregut desat</button><button className="text-button real-delete" onClick={() => { const next = routes.filter(route => route.id !== active.id); updateRoutes(next); setActiveId(next[0]?.id ?? ''); setAlerts(current => current.filter(alert => alert.journeyId !== active.id)); setNotice('Ruta eliminada.'); }}>Eliminar ruta</button></div>
            <label className="real-toggle"><input type="checkbox" checked={active.alertsEnabled} onChange={event => { const checked = event.target.checked; updateRoutes(routes.map(route => route.id === active.id ? { ...route, alertsEnabled: checked } : route)); if (!checked) setAlerts(current => current.filter(alert => alert.journeyId !== active.id)); }}/><span>Activar avisos per a aquesta ruta dins de l’app</span></label>
            <p className="real-subtle">Es comprova el servei mentre l’app és visible. Les notificacions amb l’app tancada encara no estan disponibles.</p>
            <div className="real-route-impacts"><h3>Incidències relacionades</h3>{checking && <p role="status">Comprovant fonts…</p>}
              {!checking && !routeImpacts.length && <p className="real-subtle">{feedError || monitoring[active.id]?.state !== 'ready'
                ? 'No s’ha comprovat l’afectació d’aquesta sortida. Consulta l’estat de la ruta i les fonts.'
                : 'No s’ha establert cap afectació amb les dades disponibles. Això no confirma que tot el trajecte funcioni amb normalitat.'}</p>}
              {routeImpacts.map(impact => <button key={`${impact.incident.provider}:${impact.incident.id}`} className={`real-impact ${impact.confidence === 'confirmed' ? 'real-confirmed' : ''}`} onClick={() => openIncident(impact.incident, impact.journeyId)}><strong>{impact.incident.title}</strong><span>{impact.confidence === 'confirmed' ? 'Afectació verificada per a aquest trajecte' : 'Afectació exacta no determinada'}</span><small>{impact.reason} · Actualització: {stamp(impact.actualitzat_a)}</small><span>Veure incidència →</span></button>)}
            </div>
          </section>}
        </>}
        <section className="real-service"><h2>Cobertura i actualitat</h2>
          {healthError && <p className="real-message real-error">{healthError}</p>}
          {health?.planner && <p className="real-health"><strong>Planificació</strong><span>{health.planner.message}</span></p>}
          {health?.coverage && <p className="real-health"><strong>Àmbit i cerca</strong><span>{health.coverage.message}</span></p>}
          {feedError && <p className="real-message real-error">{feedError} Una font no disponible no indica normalitat del transport.</p>}
          {!feeds.length && !feedError && <p className="real-subtle">{checking ? 'Consultant fonts oficials…' : 'Encara no s’ha pogut comprovar cap font d’incidències.'}</p>}
          {feeds.map(feed => <article className="real-feed" key={feed.provider}><div className="real-card-top"><strong>{feed.provider}</strong><span className={`real-data-state real-data-${feed.state}`}>{stateName(feed.state)}</span></div>
            <p className="real-subtle">Dada de la font: {stamp(feed.updatedAt)} · Consulta: {stamp(feed.fetchedAt)}</p>
            {feed.message && <p>{feed.message}</p>}
            {feed.state === 'fresh' && !feed.incidents.length && <p>Sense incidències comunicades per aquesta font activa.</p>}
            {feed.incidents.length > 0 && <details><summary>Consultar {feed.incidents.length} avís{feed.incidents.length === 1 ? '' : 'os'} de la font</summary><p className="real-subtle">Aquests avisos no impliquen una afectació de les teves rutes.</p>{feed.incidents.map(incident => <IncidentCard key={incident.id} incident={incident}/>)}</details>}
            <Source value={feed.sourceUrl}/>
          </article>)}
          <p className="real-subtle">Última comprovació de l’app: {stamp(checkedAt)}. Hores del servei mostrades en hora de Barcelona.</p>
        </section>
      </>}

      {screen === 'point' && <PointPicker initial={pickerSeed} onCancel={() => navigate('search')} onConfirm={point => { (picking === 'from' ? setFrom : setTo)(point); navigate('search'); }}/>}
      {screen === 'search' && <form className="route-editor real-editor" onSubmit={event => { event.preventDefault(); void search(); }}>
        <p>Busca municipis, carrers, llocs i estacions dins de l’AMB.</p>
        <div className="real-place-fields" key={searchKey}><div><PlaceSearch label="Origen" value={from} onChange={setFrom} onPreview={setFromPreview}/><button type="button" className="secondary" onMouseDown={event => event.preventDefault()} onClick={() => { setPicking('from'); setPickerSeed(from ?? fromPreview); navigate('point'); }}>Triar origen al mapa</button></div><div><PlaceSearch label="Destinació" value={to} onChange={setTo} onPreview={setToPreview}/><button type="button" className="secondary" onMouseDown={event => event.preventDefault()} onClick={() => { setPicking('to'); setPickerSeed(to ?? toPreview); navigate('point'); }}>Triar destinació al mapa</button></div></div>
        <button type="button" className="text-button real-location" disabled={locating} onClick={() => void useLocation()}>{locating ? 'Obtenint ubicació…' : 'Utilitzar la meva ubicació com a origen'}</button>
        <label className="real-date">Sortida · hora del dispositiu<input type="datetime-local" required value={dateTime} onChange={event => setDateTime(event.target.value)}/></label>
        <p className="real-subtle">La cobertura es comprova també per a la ubicació actual. Si un extrem és fora de l’AMB, el servei no planificarà el trajecte.</p>
        {health?.planner && health.planner.state !== 'fresh' && <p className="real-message real-warning">{health.planner.message}</p>}
        <div className="real-actions"><button className="primary" disabled={busy || !from || !to || offline}>{busy ? 'Consultant itineraris…' : 'Cercar itineraris'}</button><button type="button" className="secondary" onClick={() => navigate('home')}>Cancel·lar</button></div>
      </form>}

      {(screen === 'results' || screen === 'alternatives') && <>
        <p className="real-subtle real-results-caption">{screen === 'alternatives' ? 'Opcions calculades a partir de les dades actuals i de l’afectació coneguda.' : 'Opcions ordenades per arribada per a la mateixa hora de consulta.'}</p>
        {result?.message && <p className="real-message">{result.message}</p>}
        {!result?.itineraries.length && <section className="route-card"><h2>{screen === 'alternatives' ? 'No hi ha alternatives verificades.' : 'No s’han trobat itineraris.'}</h2><p>No hi ha opcions disponibles amb les dades actuals per a aquesta consulta.</p><button className="secondary" onClick={() => screen === 'alternatives' ? void alternatives() : navigate('search')}>{screen === 'alternatives' ? 'Tornar a consultar' : 'Canviar la cerca'}</button></section>}
        {result?.itineraries[0] && <p className="real-route-heading"><strong>{result.itineraries[0].from.name}</strong> → <strong>{result.itineraries[0].to.name}</strong></p>}
        <div className="alternatives-grid real-results">{result?.itineraries.map((itinerary, index) => <article className="alternative real-option" key={itinerary.id}><p className="eyebrow">OPCIÓ {index + 1}</p><h2>Sortida {clock(itinerary.startTime)} · Arribada {clock(itinerary.endTime)}</h2><Summary itinerary={itinerary}/><div className="route-labels">{routeLabels(itinerary,result.itineraries).map(label => <span key={label}>{label}</span>)}</div>{queryTravelMinutes(itinerary,queriedDeparture) && <p className="real-subtle">Des de l’hora consultada: {queryTravelMinutes(itinerary,queriedDeparture)!.total} min · espera abans de sortir: {queryTravelMinutes(itinerary,queriedDeparture)!.initialWait} min</p>}
          <div className="tags">{itinerary.legs.filter(leg => leg.mode !== 'WALK').map(leg => <span className="tag" key={leg.id}>{leg.routeName ?? modeName(leg.mode)}</span>)}</div>
          {screen === 'alternatives' && <p className="real-subtle">{avoids.find(item => item.itineraryId === itinerary.id)?.limitation ?? 'No s’ha pogut verificar que aquesta alternativa eviti totes les afectacions.'}</p>}
          {screen === 'alternatives' && active && liveItineraries[active.id] && <p className="real-subtle">{minutes(itinerary.durationSeconds) - minutes(liveItineraries[active.id].durationSeconds) >= 0 ? '+' : ''}{minutes(itinerary.durationSeconds) - minutes(liveItineraries[active.id].durationSeconds)} min respecte de la durada de referència.</p>}
          <p className="real-subtle">Consulta: {stamp(itinerary.fetchedAt)}</p>
          <div className="real-option-actions"><button className="secondary" onClick={() => inspect(itinerary, screen)}>Veure recorregut</button><button className="primary" onClick={() => screen === 'results' ? save(itinerary) : (setChosen(itinerary), navigate('confirmation'))}>{screen === 'results' ? 'Desar com a ruta habitual' : 'Triar aquesta alternativa'}</button></div>
        </article>)}</div>
        {result && <p className="real-subtle">Font: {result.source} · Consulta: {stamp(result.fetchedAt)}</p>}
      </>}

      {screen === 'detail' && detail && <section className="real-journey"><div className="route-card"><h2>{detail.from.name} → {detail.to.name}</h2><Summary itinerary={detail}/><p className="real-subtle">Sortida: {stamp(detail.startTime)} · Consulta: {stamp(detail.fetchedAt)} · Font: {detail.source}</p></div><JourneyMap itinerary={detail}/><ol className="real-legs">{detail.legs.map((leg, index) => <JourneyLeg leg={leg} prior={detail.legs[index - 1]} key={leg.id}/>)}</ol>
        {detailParent !== 'home' && <button className="primary" onClick={() => detailParent === 'results' ? save(detail) : (setChosen(detail), navigate('confirmation'))}>{detailParent === 'results' ? 'Desar com a ruta habitual' : 'Triar aquesta alternativa'}</button>}
      </section>}

      {screen === 'incident' && currentIncident && <section className="real-incident-page"><IncidentCard incident={currentIncident}/>
        {routeImpacts.filter(item => item.incident.id === currentIncident.id && item.incident.provider === currentIncident.provider).map(item => <p className="real-message real-warning" key={item.journeyId}><strong>{item.confidence === 'confirmed' ? 'Afectació verificada' : 'L’afectació exacta no s’ha pogut determinar'}</strong><br/>
          {item.reason}<br/>Línia: {item.linia ?? 'no determinada'} · Parades afectades identificades: {item.tramParades?.join(', ') || 'no determinades'} · Dada: {stamp(item.actualitzat_a)}</p>)}
        <button className="primary" disabled={busy || offline || !active} onClick={() => void alternatives()}>{busy ? 'Calculant alternatives…' : 'Veure alternatives'}</button>
        <p className="real-subtle">El servei només mostrarà alternatives calculades pel planificador. Si no hi ha dades suficients per evitar l’afectació, t’ho indicarà.</p>
      </section>}

      {screen === 'confirmation' && chosen && <section className="confirmation real-confirmation"><span className="success-icon" aria-hidden="true">✓</span><p className="eyebrow">ALTERNATIVA SELECCIONADA</p><h2>{chosen.from.name} → {chosen.to.name}</h2><Summary itinerary={chosen}/><p>No s’ha reservat cap transport. Els horaris són els de la consulta indicada.</p><button className="secondary" onClick={() => { setDetail(chosen); setDetailParent('alternatives'); navigate('detail'); }}>Consultar els trams</button><button className="primary" onClick={() => navigate('home')}>Tornar a l’inici</button></section>}
      <footer><span>A temps · Fonts oficials i cobertura parcial</span></footer>
    </main>
  </div>;
}
