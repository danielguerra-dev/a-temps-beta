import { useEffect, useState } from 'react';
import type { Journey } from '../data/mock';
import type { IncidentEvent } from '../lib/simulation';

export default function IncidentNotice({ event, affected, onOpen }: { event: IncidentEvent | null; affected: Journey[]; onOpen: (journeyId: string) => void }) {
  const [dismissed, setDismissed] = useState<number | null>(null);
  const [highlight, setHighlight] = useState(false);
  const relevantKey = event && affected.length ? event.id : null;
  useEffect(() => {
    if (relevantKey === null) return;
    setHighlight(true);
    const timer = window.setTimeout(() => setHighlight(false), 8_000);
    return () => window.clearTimeout(timer);
  }, [relevantKey]);
  // Keep a live region mounted so updates are announced without taking focus.
  return <div className="notification-region" aria-live="polite" aria-atomic="true">
    {event && affected.length > 0 && dismissed !== event.id && <section className={`incident-notice ${highlight ? 'new-incident' : ''}`} aria-label="Nova incidència detectada">
      <div><p className="eyebrow">NOVA INCIDÈNCIA DETECTADA · SIMULADA</p><strong>{event.incident.line} · +{event.incident.delay} min</strong><p>{affected[0].origin} → {affected[0].destination}{affected.length > 1 && ` · ${affected.length} rutes afectades`}</p></div>
      <div className="notification-actions"><button className="primary" onClick={() => { setDismissed(event.id); onOpen(affected[0].id); }}>Obrir alerta</button><button className="text-button" onClick={() => setDismissed(event.id)}>Tancar avís</button></div>
    </section>}
  </div>;
}
