import type { Coverage, IncidentFeed } from '../../shared/types';

export function coverageBadge({ offline, healthError, feedError, planner, feeds }: {
  offline: boolean; healthError: string; feedError: string; planner?: Coverage; feeds: IncidentFeed[];
}): { healthy: boolean; text: string } {
  if (offline) return { healthy: false, text: 'Sense connexió' };
  if (healthError || feedError || !planner) return { healthy: false, text: 'Cobertura desconeguda' };
  if (planner.state !== 'fresh') return { healthy: false, text: 'Planificador no disponible' };
  if (!feeds.length || !feeds.some(feed => feed.state === 'fresh')) return { healthy: false, text: 'Cobertura desconeguda' };
  return { healthy: true, text: 'Fonts actualitzades · cobertura parcial' };
}
