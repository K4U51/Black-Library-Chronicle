import { HERESY_CATALOG } from './catalogHeresy';
import { IMPERIUM_CATALOG } from './catalogImperium';
import { TimelineEntry } from '../types/timeline';

export const ALL_WORKS: TimelineEntry[] = [...HERESY_CATALOG, ...IMPERIUM_CATALOG];

export const ALL_FACTIONS: string[] = Array.from(
  new Set(ALL_WORKS.flatMap((entry) => entry.factions))
).sort((a, b) => a.localeCompare(b));

export const ALL_SERIES: string[] = Array.from(
  new Set(ALL_WORKS.map((entry) => entry.series))
).sort((a, b) => a.localeCompare(b));
