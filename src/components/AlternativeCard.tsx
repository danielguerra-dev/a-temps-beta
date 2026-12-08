import type { Journey } from '../data/mock';
import { arrivalFor, complexity, difference, duration, lines, transfers } from '../lib/journeys';

export default function AlternativeCard({ option, original, delay, fastest, index, onSelect, onDetails }: { option: Journey; original: Journey; delay: number; fastest: boolean; index: number; onSelect: () => void; onDetails: () => void }) {
  const minutes = duration(option);
  return <section className="alternative">
    <div className="option-heading"><span className="option-number">0{index + 1}</span><span className={fastest ? 'fastest' : 'subtle'}>{fastest ? 'Més ràpida' : `Complexitat ${complexity(option).toLowerCase()}`}</span></div>
    <h2>{option.title}</h2><p className="alternative-endpoints">{option.origin} → {option.destination}</p><div className="tags">{lines(option).map(line => <span className="tag" key={line}>{line}</span>)}</div>
    <dl className="metrics"><div><dt>Durada aprox.</dt><dd>{minutes}<small> min</small></dd></div><div><dt>Arribada aprox.</dt><dd>{arrivalFor(option)}</dd></div><div><dt>Transbordos</dt><dd>{transfers(option)}</dd></div></dl>
    <p className="comparison">Complexitat: <strong>{complexity(option)}</strong><span>{difference(minutes - duration(original))} que la ruta habitual sense incidència.</span><span><strong>{difference(minutes - duration(original) - delay)}</strong> que mantenir la ruta amb el retard.</span></p>
    <div className="alternative-actions"><button className="secondary" onClick={onDetails}>Veure recorregut<span className="sr-only">: {option.title}</span></button>
    <button className={fastest ? 'primary' : 'secondary'} onClick={onSelect}>Triar aquesta ruta<span className="sr-only">: {option.title}</span></button></div>
  </section>;
}
