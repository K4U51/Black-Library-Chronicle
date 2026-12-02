import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_WORKS } from '../data/catalog';
import {
  computeTimelineLayout,
  filterEntries,
  getNeighborWorks,
  groupBySeries,
  parseImperialDate,
  sortEntriesByAxis,
} from './timelineEngine';
import { TimelineFilters } from '../types/timeline';

const DEFAULT_FILTERS: TimelineFilters = {
  searchQuery: '',
  eraId: 'all',
  formatFilter: 'all',
  faction: 'all',
  series: 'all',
  onlyBookmarked: false,
  readingStatus: 'all',
};

test('parseImperialDate converts Mxx.yyy labels accurately', () => {
  assert.equal(parseImperialDate('M31.005'), 31005);
  assert.equal(parseImperialDate('M41.999'), 41999);
  assert.equal(parseImperialDate('M30.79'), 30790);
});

test('catalog contains substantial books, audiobooks, and audio dramas across all 5 eras', () => {
  assert.ok(ALL_WORKS.length >= 100, `Expected >= 100 works, got ${ALL_WORKS.length}`);
  const eras = new Set(ALL_WORKS.map((w) => w.eraId));
  assert.equal(eras.size, 5);
  const audioDramas = ALL_WORKS.filter((w) => w.format === 'audio-drama');
  assert.ok(audioDramas.length >= 5);
});

test('sortEntriesByAxis orders Imperial and Publication timelines deterministically', () => {
  const imperial = sortEntriesByAxis(ALL_WORKS, 'imperial');
  for (let i = 1; i < imperial.length; i++) {
    assert.ok(
      imperial[i].imperialYearNumeric >= imperial[i - 1].imperialYearNumeric,
      `Imperial out of order at ${imperial[i - 1].title} -> ${imperial[i].title}`
    );
  }

  const pub = sortEntriesByAxis(ALL_WORKS, 'publication');
  for (let i = 1; i < pub.length; i++) {
    assert.ok(
      pub[i].publicationYear >= pub[i - 1].publicationYear,
      `Publication out of order at ${pub[i - 1].title} -> ${pub[i].title}`
    );
  }
});

test('filterEntries filters accurately by search, format, era, bookmark, and reading status', () => {
  const eisenhornMatches = filterEntries(
    ALL_WORKS,
    { ...DEFAULT_FILTERS, searchQuery: 'Eisenhorn' },
    {},
    []
  );
  assert.ok(eisenhornMatches.some((w) => w.id === 'eisenhorn-xenos'));

  const audioDramas = filterEntries(
    ALL_WORKS,
    { ...DEFAULT_FILTERS, formatFilter: 'audio-drama' },
    {},
    []
  );
  assert.ok(audioDramas.length >= 5);
  assert.ok(audioDramas.every((w) => w.format === 'audio-drama'));

  const bookmarked = filterEntries(
    ALL_WORKS,
    { ...DEFAULT_FILTERS, onlyBookmarked: true },
    { 'hh-01-horus-rising': 'completed' },
    ['hh-01-horus-rising']
  );
  assert.equal(bookmarked.length, 1);
  assert.equal(bookmarked[0].id, 'hh-01-horus-rising');
});

test('computeTimelineLayout produces zero overlapping cards within any lane and contiguous era bands', () => {
  const layout = computeTimelineLayout(ALL_WORKS, 'imperial', 'standard');
  assert.equal(layout.items.length, ALL_WORKS.length);
  assert.equal(layout.eraBands.length, 5);
  assert.ok(layout.milestones.length >= 5);

  for (let i = 1; i < layout.eraBands.length; i++) {
    assert.ok(
      layout.eraBands[i].xStart >= layout.eraBands[i - 1].xEnd,
      `Era band overlap between ${layout.eraBands[i - 1].id} and ${layout.eraBands[i].id}`
    );
  }

  const byLane = new Map<number, typeof layout.items>();
  for (const item of layout.items) {
    const arr = byLane.get(item.lane) ?? [];
    arr.push(item);
    byLane.set(item.lane, arr);
  }

  const cardWidth = 248;
  for (const [lane, laneItems] of byLane.entries()) {
    laneItems.sort((a, b) => a.xPx - b.xPx);
    for (let i = 1; i < laneItems.length; i++) {
      assert.ok(
        laneItems[i].xPx >= laneItems[i - 1].xPx + cardWidth,
        `Overlap detected in lane ${lane}: ${laneItems[i - 1].entry.title} and ${laneItems[i].entry.title}`
      );
    }
  }
});

test('groupBySeries and getNeighborWorks link series sequences accurately', () => {
  const groups = groupBySeries(ALL_WORKS, { 'hh-01-horus-rising': 'completed' });
  const hh = groups.find((g) => g.name === 'The Horus Heresy');
  assert.ok(hh);
  assert.ok(hh.entries.length >= 50);
  assert.equal(hh.completedCount, 1);

  const horusRising = ALL_WORKS.find((w) => w.id === 'hh-01-horus-rising')!;
  const neighbors = getNeighborWorks(horusRising, ALL_WORKS, 'imperial');
  assert.equal(neighbors.nextInSeries?.id, 'hh-02-false-gods');
  assert.ok(neighbors.nextChrono);
});
