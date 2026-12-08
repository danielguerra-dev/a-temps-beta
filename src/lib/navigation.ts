export type View = 'home' | 'edit' | 'incident' | 'alternatives' | 'journey' | 'confirmation';

// Keep the screen button and Android's system Back action consistent.
export function previousView(view: View): View {
  if (view === 'home' || view === 'edit' || view === 'incident') return 'home';
  return view === 'alternatives' ? 'incident' : 'alternatives';
}
