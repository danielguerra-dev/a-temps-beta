import type { SavedRoutes } from '../data/models';
import { journeys } from '../data/mock';

export const storageKey = 'a-temps-user-routes-v3';
const legacyKey = 'a-temps-route-v2';
export const emptyRoutes = (): SavedRoutes => ({ version: 3, routes: [], activeId: null });
const validJourney = (id: unknown): id is string => typeof id === 'string' && journeys.some(route => route.id === id);

export function loadUserRoutes(storage: Pick<Storage, 'getItem'>): { state: SavedRoutes; notice: string } {
  try {
    const raw = storage.getItem(storageKey);
    if (raw !== null) {
      const data: unknown = JSON.parse(raw);
      if (!data || typeof data !== 'object' || !('version' in data) || data.version !== 3 || !('routes' in data) || !Array.isArray(data.routes)) throw new Error('Invalid saved routes');
      const state = emptyRoutes();
      for (const item of data.routes) {
        if (item && typeof item.id === 'string' && item.id && validJourney(item.journeyId) && !state.routes.some(route => route.id === item.id || route.journeyId === item.journeyId)) {
          state.routes.push({ id: item.id, journeyId: item.journeyId });
        }
      }
      const activeId = 'activeId' in data ? data.activeId : null;
      state.activeId = state.routes.some(route => route.id === activeId) ? activeId as string : state.routes[0]?.id ?? null;
      return { state, notice: state.routes.length < data.routes.length ? 'Algunes rutes desades ja no són al catàleg. Les altres s’han conservat.' : '' };
    }
    const legacy = storage.getItem(legacyKey);
    if (validJourney(legacy)) {
      return { state: { version: 3, routes: [{ id: 'migrated-route', journeyId: legacy }], activeId: 'migrated-route' }, notice: 'Hem recuperat la teva ruta habitual anterior.' };
    }
    return { state: emptyRoutes(), notice: '' };
  } catch {
    return { state: emptyRoutes(), notice: 'No s’han pogut llegir les rutes desades. Pots configurar-ne una per a aquesta sessió.' };
  }
}

export function persistUserRoutes(state: SavedRoutes, storage: Pick<Storage, 'setItem'>): boolean {
  try { storage.setItem(storageKey, JSON.stringify(state)); return true; }
  catch { return false; }
}
