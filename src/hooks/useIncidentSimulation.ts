import { useEffect, useRef, useState } from 'react';
import type { Incident, Journey } from '../data/mock';
import { chooseScenario, DEMO_DELAY_MS, routeStatuses, scenarioFor, unrelatedScenario, type IncidentEvent } from '../lib/simulation';

export function useIncidentSimulation(routes: Journey[], preferredId: string | null) {
  const [event, setEvent] = useState<IncidentEvent | null>(null);
  const [history, setHistory] = useState<IncidentEvent[]>([]);
  const [running, setRunning] = useState(true);
  const [cycle, setCycle] = useState(0);
  const [notice, setNotice] = useState('');
  const counter = useRef(0);
  const latest = useRef({ routes, preferredId });
  latest.current = { routes, preferredId };
  // Changing selection does not postpone the event. Editing the catalogue of
  // saved routes restarts a still-pending timer; active events remain stable.
  const routesKey = routes.map(route => route.id).sort().join('|');
  const eligible = routes.some(route => scenarioFor(route) !== null);

  function activate(incident: Incident, source: IncidentEvent['source']) {
    const next = { id: ++counter.current, incident, detectedAt: Date.now(), source };
    setEvent(next); setHistory(previous => [next, ...previous].slice(0, 8)); setNotice('');
  }
  useEffect(() => {
    if (!running || event || !eligible) return;
    const timer = window.setTimeout(() => {
      const current = latest.current;
      const incident = chooseScenario(current.routes, current.preferredId);
      if (incident) activate(incident, 'automatic');
    }, DEMO_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [running, event, eligible, routesKey, cycle]);

  function restart() {
    setEvent(null); setHistory([]); setRunning(true); setNotice(''); setCycle(value => value + 1);
  }
  function normal() { setEvent(null); setRunning(false); setNotice('Simulació aturada. Totes les rutes tornen a l’estat normal.'); }
  function trigger(kind: 'relevant' | 'unrelated') {
    const target = routes.find(route => route.id === preferredId);
    const incident = kind === 'relevant' ? target && scenarioFor(target) : unrelatedScenario(routes);
    if (!incident) { setNotice(kind === 'relevant' ? 'Aquesta ruta no té cap escenari de transport compatible. Prova una altra ruta.' : 'No hi ha cap escenari extern al conjunt de rutes desades.'); return; }
    activate(incident, 'demo');
  }
  return { event, history, running, eligible, notice, restart, normal, trigger, statuses: routeStatuses(routes, event) };
}
