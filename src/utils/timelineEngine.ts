import { IMPERIAL_ERAS, PUBLICATION_ERAS } from '../data/eras';
import {
  EraBandLayout,
  EraId,
  PositionedEntry,
  ReadingStatus,
  SeriesGroup,
  TimelineAxis,
  TimelineEntry,
  TimelineFilters,
  TimelineLayoutResult,
  TimelineTick,
} from '../types/timeline';

export type ZoomDensity = 'compact' | 'standard' | 'expanded';

const ZOOM_CONFIG: Record<
  ZoomDensity,
  { cardWidth: number; laneGap: number; baseStep: number; eraBoundaryGap: number }
> = {
  compact: { cardWidth: 216, laneGap: 18, baseStep: 82, eraBoundaryGap: 96 },
  standard: { cardWidth: 248, laneGap: 24, baseStep: 112, eraBoundaryGap: 128 },
  expanded: { cardWidth: 280, laneGap: 30, baseStep: 148, eraBoundaryGap: 160 },
};

/**
 * Parses an Imperial date string such as "M31.005" or "M41.999" into a sortable numeric value.
 */
export function parseImperialDate(label: string): number {
  const match = label.trim().match(/^M(\d{2})(?:\.(\d{1,3}))?/i);
  if (!match) return 41000;
  const millennium = Number.parseInt(match[1], 10);
  const year = match[2] ? Number.parseInt(match[2].padEnd(3, '0').slice(0, 3), 10) : 0;
  return millennium * 1000 + year;
}

export function getPublicationEraId(year: number): string {
  const found = PUBLICATION_ERAS.find((era) => year >= era.minYear && year <= era.maxYear);
  return found ? found.id : PUBLICATION_ERAS[PUBLICATION_ERAS.length - 1].id;
}

export function getImperialEraIdByYear(imperialYear: number): EraId {
  if (imperialYear < 31005) return 'great-crusade';
  if (imperialYear < 31015) return 'horus-heresy';
  if (imperialYear < 41000) return 'scouring-interregnum';
  if (imperialYear < 42000) return 'time-of-ending';
  return 'era-indomitus';
}

export function sortEntriesByAxis(
  entries: TimelineEntry[],
  axis: TimelineAxis
): TimelineEntry[] {
  return [...entries].sort((a, b) => {
    if (axis === 'imperial') {
      if (a.imperialYearNumeric !== b.imperialYearNumeric) {
        return a.imperialYearNumeric - b.imperialYearNumeric;
      }
      const orderA = a.seriesOrder ?? 9999;
      const orderB = b.seriesOrder ?? 9999;
      if (orderA !== orderB && a.series === b.series) {
        return orderA - orderB;
      }
      if (a.publicationYear !== b.publicationYear) {
        return a.publicationYear - b.publicationYear;
      }
      return a.title.localeCompare(b.title);
    }

    // Publication history axis
    if (a.publicationYear !== b.publicationYear) {
      return a.publicationYear - b.publicationYear;
    }
    if (a.series === b.series) {
      const orderA = a.seriesOrder ?? 9999;
      const orderB = b.seriesOrder ?? 9999;
      if (orderA !== orderB) return orderA - orderB;
    }
    if (a.imperialYearNumeric !== b.imperialYearNumeric) {
      return a.imperialYearNumeric - b.imperialYearNumeric;
    }
    return a.title.localeCompare(b.title);
  });
}

export function filterEntries(
  entries: TimelineEntry[],
  filters: TimelineFilters,
  statusMap: Record<string, ReadingStatus>,
  bookmarks: string[]
): TimelineEntry[] {
  const q = filters.searchQuery.trim().toLowerCase();
  const bookmarkSet = new Set(bookmarks);

  return entries.filter((entry) => {
    if (filters.eraId !== 'all' && entry.eraId !== filters.eraId) {
      return false;
    }

    if (filters.formatFilter === 'has-audiobook') {
      if (!entry.hasAudiobook) return false;
    } else if (filters.formatFilter !== 'all') {
      if (entry.format !== filters.formatFilter) return false;
    }

    if (filters.faction !== 'all' && !entry.factions.includes(filters.faction)) {
      return false;
    }

    if (filters.series !== 'all' && entry.series !== filters.series) {
      return false;
    }

    if (filters.onlyBookmarked && !bookmarkSet.has(entry.id)) {
      return false;
    }

    if (filters.readingStatus !== 'all') {
      const st = statusMap[entry.id] ?? 'unread';
      if (st !== filters.readingStatus) return false;
    }

    if (q.length > 0) {
      const haystack = [
        entry.title,
        entry.author,
        entry.narrator ?? '',
        entry.series,
        entry.imperialDateLabel,
        String(entry.publicationYear),
        entry.catalogNumber,
        ...entry.factions,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

/**
 * Computes collision-free horizontal positions across 4 vertical lanes (2 above, 2 below spine)
 * plus era boundary bands, chronological ticks, and historical milestone pins.
 */
export function computeTimelineLayout(
  entries: TimelineEntry[],
  axis: TimelineAxis,
  zoom: ZoomDensity = 'standard'
): TimelineLayoutResult {
  const sorted = sortEntriesByAxis(entries, axis);
  const cfg = ZOOM_CONFIG[zoom];

  if (sorted.length === 0) {
    return {
      items: [],
      ticks: [],
      eraBands: [],
      milestones: [],
      totalWidthPx: 1000,
    };
  }

  const paddingLeft = 72;
  const paddingRight = 140;
  const laneCycle: Array<0 | 1 | 2 | 3> = [0, 2, 1, 3];
  const laneMinNextX: Record<0 | 1 | 2 | 3, number> = {
    0: paddingLeft,
    1: paddingLeft,
    2: paddingLeft,
    3: paddingLeft,
  };

  const items: PositionedEntry[] = [];
  let cursorX = paddingLeft;
  let maxPlacedRight = paddingLeft;
  let prevEraKey =
    axis === 'imperial'
      ? getImperialEraIdByYear(sorted[0].imperialYearNumeric)
      : getPublicationEraId(sorted[0].publicationYear);

  const eraBounds = new Map<string, { xStart: number; xEnd: number }>();

  for (let i = 0; i < sorted.length; i++) {
    const entry = sorted[i];
    const eraKey =
      axis === 'imperial'
        ? getImperialEraIdByYear(entry.imperialYearNumeric)
        : getPublicationEraId(entry.publicationYear);

    if (i > 0) {
      if (eraKey !== prevEraKey) {
        const eraStartTarget = Math.max(
          cursorX + cfg.eraBoundaryGap,
          maxPlacedRight + 72
        );
        cursorX = eraStartTarget;
        laneMinNextX[0] = eraStartTarget;
        laneMinNextX[1] = eraStartTarget;
        laneMinNextX[2] = eraStartTarget;
        laneMinNextX[3] = eraStartTarget;
      } else {
        const prev = sorted[i - 1];
        const delta =
          axis === 'imperial'
            ? Math.max(0, entry.imperialYearNumeric - prev.imperialYearNumeric)
            : Math.max(0, entry.publicationYear - prev.publicationYear);
        const extraGap =
          axis === 'imperial'
            ? Math.min(84, Math.sqrt(delta) * 5)
            : Math.min(90, delta * 26);
        cursorX += cfg.baseStep + extraGap;
      }
    }

    // Choose preferred lane in cycle, or whichever lane frees up closest to cursorX
    const preferredLane = laneCycle[i % laneCycle.length];
    let chosenLane: 0 | 1 | 2 | 3 = preferredLane;
    let bestX = Math.max(cursorX, laneMinNextX[preferredLane]);

    for (const candidate of laneCycle) {
      const candidateX = Math.max(cursorX, laneMinNextX[candidate]);
      if (candidateX < bestX - 40) {
        bestX = candidateX;
        chosenLane = candidate;
      }
    }

    cursorX = Math.max(cursorX, bestX);
    maxPlacedRight = Math.max(maxPlacedRight, bestX + cfg.cardWidth);
    laneMinNextX[chosenLane] = bestX + cfg.cardWidth + cfg.laneGap;

    const existingBound = eraBounds.get(eraKey);
    if (!existingBound) {
      eraBounds.set(eraKey, { xStart: bestX, xEnd: bestX + cfg.cardWidth });
    } else {
      existingBound.xEnd = Math.max(existingBound.xEnd, bestX + cfg.cardWidth);
    }

    items.push({
      entry,
      xPx: bestX,
      lane: chosenLane,
      isAboveSpine: chosenLane === 0 || chosenLane === 1,
    });

    prevEraKey = eraKey;
  }

  const maxCardRight = items.reduce(
    (max, item) => Math.max(max, item.xPx + cfg.cardWidth),
    paddingLeft + 400
  );
  const totalWidthPx = maxCardRight + paddingRight;

  // Build Era Bands
  const eraBands: EraBandLayout[] = [];
  if (axis === 'imperial') {
    for (const era of IMPERIAL_ERAS) {
      const bound = eraBounds.get(era.id);
      if (bound) {
        eraBands.push({
          id: era.id,
          romanNumeral: era.romanNumeral,
          title: era.title,
          spanLabel: era.imperialSpan,
          accentHex: era.accentHex,
          xStart: Math.max(0, bound.xStart - 28),
          xEnd: bound.xEnd + 28,
        });
      }
    }
  } else {
    for (const era of PUBLICATION_ERAS) {
      const bound = eraBounds.get(era.id);
      if (bound) {
        eraBands.push({
          id: era.id,
          romanNumeral: era.romanNumeral,
          title: era.title,
          spanLabel: era.yearSpan,
          accentHex: era.accentHex,
          xStart: Math.max(0, bound.xStart - 28),
          xEnd: bound.xEnd + 28,
        });
      }
    }
  }

  // Build Ruler Ticks (spaced at least 150px apart so labels never overlap)
  const ticks: TimelineTick[] = [];
  let lastTickX = -999;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const centerX = item.xPx + 24;
    if (centerX - lastTickX >= 170 || i === 0 || item.entry.isKeystone) {
      if (centerX - lastTickX >= 110 || i === 0) {
        ticks.push({
          label:
            axis === 'imperial'
              ? item.entry.imperialDateLabel
              : String(item.entry.publicationYear),
          xPx: centerX,
          isMajor: Boolean(item.entry.isKeystone) || i === 0,
        });
        lastTickX = centerX;
      }
    }
  }

  // Build Milestone Pins from keystone entries
  const milestones = items
    .filter((item) => Boolean(item.entry.milestoneLabel))
    .map((item) => ({
      label: item.entry.milestoneLabel as string,
      dateLabel:
        axis === 'imperial'
          ? item.entry.imperialDateLabel
          : String(item.entry.publicationYear),
      xPx: item.xPx + cfg.cardWidth / 2,
    }));

  return {
    items,
    ticks,
    eraBands,
    milestones,
    totalWidthPx,
  };
}

export function groupBySeries(
  entries: TimelineEntry[],
  statusMap: Record<string, ReadingStatus>
): SeriesGroup[] {
  const bySeries = new Map<string, TimelineEntry[]>();

  for (const entry of entries) {
    const list = bySeries.get(entry.series) ?? [];
    list.push(entry);
    bySeries.set(entry.series, list);
  }

  const groups: SeriesGroup[] = [];
  for (const [name, list] of bySeries.entries()) {
    const sorted = [...list].sort((a, b) => {
      const oa = a.seriesOrder ?? 9999;
      const ob = b.seriesOrder ?? 9999;
      if (oa !== ob) return oa - ob;
      return a.imperialYearNumeric - b.imperialYearNumeric;
    });

    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const eraSpan =
      first.imperialDateLabel === last.imperialDateLabel
        ? first.imperialDateLabel
        : `${first.imperialDateLabel} — ${last.imperialDateLabel}`;

    groups.push({
      name,
      entries: sorted,
      eraSpan,
      audiobookCount: sorted.filter((e) => e.hasAudiobook).length,
      completedCount: sorted.filter((e) => statusMap[e.id] === 'completed').length,
    });
  }

  return groups.sort((a, b) => {
    if (b.entries.length !== a.entries.length) {
      return b.entries.length - a.entries.length;
    }
    return a.name.localeCompare(b.name);
  });
}

export function getNeighborWorks(
  target: TimelineEntry,
  allEntries: TimelineEntry[],
  axis: TimelineAxis
): {
  prevInSeries: TimelineEntry | null;
  nextInSeries: TimelineEntry | null;
  prevChrono: TimelineEntry | null;
  nextChrono: TimelineEntry | null;
} {
  const chronoSorted = sortEntriesByAxis(allEntries, axis);
  const chronoIdx = chronoSorted.findIndex((e) => e.id === target.id);

  const seriesEntries = allEntries
    .filter((e) => e.series === target.series)
    .sort((a, b) => {
      const oa = a.seriesOrder ?? 9999;
      const ob = b.seriesOrder ?? 9999;
      if (oa !== ob) return oa - ob;
      return a.imperialYearNumeric - b.imperialYearNumeric;
    });
  const seriesIdx = seriesEntries.findIndex((e) => e.id === target.id);

  return {
    prevInSeries: seriesIdx > 0 ? seriesEntries[seriesIdx - 1] : null,
    nextInSeries:
      seriesIdx >= 0 && seriesIdx < seriesEntries.length - 1
        ? seriesEntries[seriesIdx + 1]
        : null,
    prevChrono: chronoIdx > 0 ? chronoSorted[chronoIdx - 1] : null,
    nextChrono:
      chronoIdx >= 0 && chronoIdx < chronoSorted.length - 1
        ? chronoSorted[chronoIdx + 1]
        : null,
  };
}

export function findEraById(eraId: EraId) {
  return IMPERIAL_ERAS.find((e) => e.id === eraId) ?? IMPERIAL_ERAS[0];
}
