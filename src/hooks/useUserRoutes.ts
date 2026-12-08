import { useState } from 'react';
import { journeys, type Journey } from '../data/mock';
import type { SavedRoutes } from '../data/models';
import { emptyRoutes, loadUserRoutes, persistUserRoutes } from '../lib/storage';

function readSaved() {
  try { return loadUserRoutes(window.localStorage); }
  catch { return { state: emptyRoutes(), notice: 'El navegador no permet desar rutes. Pots utilitzar-les durant aquesta sessió.' }; }
}
export function useUserRoutes() {
  const [loaded] = useState(readSaved);
  const [state, setState] = useState(loaded.state);
  const [notice, setNotice] = useState(loaded.notice);
  const current = state.routes.find(route => route.id === state.activeId);
  const route = journeys.find(journey => journey.id === current?.journeyId) ?? null;

  function commit(next: SavedRoutes, message: string) {
    setState(next);
    try {
      setNotice(persistUserRoutes(next, window.localStorage) ? message : 'Canvi aplicat a aquesta sessió. El navegador no permet desar-lo.');
    } catch { setNotice('Canvi aplicat a aquesta sessió. El navegador no permet desar-lo.'); }
  }
  function save(journey: Journey, editingId: string | null) {
    const duplicate = state.routes.find(item => item.journeyId === journey.id && item.id !== editingId);
    if (duplicate) { select(duplicate.id); return; }
    const item = { id: editingId ?? crypto.randomUUID(), journeyId: journey.id };
    const routes = editingId ? state.routes.map(route => route.id === editingId ? item : route) : [...state.routes, item];
    commit({ version: 3, routes, activeId: item.id }, 'Ruta habitual desada.');
  }
  function select(id: string) {
    if (state.routes.some(item => item.id === id)) commit({ ...state, activeId: id }, 'Ruta seleccionada.');
  }
  function remove(id: string) {
    const routes = state.routes.filter(item => item.id !== id);
    const activeId = state.activeId === id ? routes[0]?.id ?? null : state.activeId;
    commit({ version: 3, routes, activeId }, 'Ruta eliminada.');
  }
  return { state, route, notice, save, select, remove, clearNotice: () => setNotice('') };
}
