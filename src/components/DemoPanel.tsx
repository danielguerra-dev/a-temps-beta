import type { useIncidentSimulation } from '../hooks/useIncidentSimulation';

export default function DemoPanel({ simulation, onRestart, onNormal, onTrigger }: {
  simulation: ReturnType<typeof useIncidentSimulation>;
  onRestart: () => void; onNormal: () => void; onTrigger: (kind: 'relevant' | 'unrelated') => void;
}) {
  return <details className="demo-panel"><summary>Mode demo · Controls de la prova</summary>
    <div className="demo-panel-body">
      <p>Una incidència automàtica al cap de 25 segons. Un avís per cicle, sense repeticions mentre prens una decisió.</p>
      <p className="subtle">{simulation.event ? 'Escenari activat.' : !simulation.running ? 'Simulació aturada.' : simulation.eligible ? 'En espera de la incidència automàtica.' : 'Desa una ruta amb transport públic per començar.'} Canviar la ruta seleccionada no reinicia el temps.</p>
      <div className="demo-actions"><button className="secondary" onClick={onRestart}>Reiniciar prova · 25 s</button><button className="secondary" onClick={() => onTrigger('relevant')}>Activar escenari ara</button><button className="secondary" onClick={onNormal}>Tornar a l’estat normal</button><button className="text-button" onClick={() => onTrigger('unrelated')}>Provar incidència no rellevant</button></div>
      {simulation.notice && <p role="status">{simulation.notice}</p>}
      {simulation.history.length > 0 && <details className="demo-history"><summary>Historial recent de la simulació ({simulation.history.length})</summary><ol>{simulation.history.map(item => <li key={item.id}><time>{new Date(item.detectedAt).toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</time> · {item.incident.line} · +{item.incident.delay} min · {item.source === 'automatic' ? 'Automàtica' : 'Prova interna'}</li>)}</ol></details>}
    </div>
  </details>;
}
