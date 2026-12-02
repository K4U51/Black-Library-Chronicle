/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { ChronologicalLedger } from './components/ChronologicalLedger';
import { DatingGuideModal } from './components/DatingGuideModal';
import { DossierDrawer } from './components/DossierDrawer';
import { EraAtlasView } from './components/EraAtlasView';
import { ExhibitionHero } from './components/ExhibitionHero';
import { FilterToolbar } from './components/FilterToolbar';
import { HorizontalTimeline } from './components/HorizontalTimeline';
import { ReadingListView } from './components/ReadingListView';
import { SeriesIndexView } from './components/SeriesIndexView';
import { TopBar } from './components/TopBar';
import { ALL_FACTIONS, ALL_SERIES, ALL_WORKS } from './data/catalog';
import {
  EraId,
  ReadingStatus,
  TimelineAxis,
  TimelineDisplayMode,
  TimelineEntry,
  TimelineFilters,
  ViewTab,
} from './types/timeline';
import {
  computeTimelineLayout,
  filterEntries,
  sortEntriesByAxis,
  ZoomDensity,
} from './utils/timelineEngine';

const STORAGE_STATUS_KEY = 'bl_chronicle_status_v1';
const STORAGE_BOOKMARKS_KEY = 'bl_chronicle_bookmarks_v1';

const DEFAULT_FILTERS: TimelineFilters = {
  searchQuery: '',
  eraId: 'all',
  formatFilter: 'all',
  faction: 'all',
  series: 'all',
  onlyBookmarked: false,
  readingStatus: 'all',
};

function loadInitialStatus(): Record<string, ReadingStatus> {
  try {
    const raw = window.localStorage.getItem(STORAGE_STATUS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ReadingStatus>) : {};
  } catch {
    return {};
  }
}

function loadInitialBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewTab>('timeline');
  const [axis, setAxis] = useState<TimelineAxis>('imperial');
  const [displayMode, setDisplayMode] = useState<TimelineDisplayMode>('horizontal');
  const [zoom, setZoom] = useState<ZoomDensity>('standard');
  const [filters, setFilters] = useState<TimelineFilters>(DEFAULT_FILTERS);
  const [focusedEraId, setFocusedEraId] = useState<EraId>('great-crusade');
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const [scrollToTarget, setScrollToTarget] = useState<{
    xPx: number;
    nonce: number;
  } | null>(null);

  const [statusMap, setStatusMap] = useState<Record<string, ReadingStatus>>(loadInitialStatus);
  const [bookmarks, setBookmarks] = useState<string[]>(loadInitialBookmarks);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STATUS_KEY, JSON.stringify(statusMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [statusMap]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookmarks]);

  const filteredEntries = useMemo(
    () => filterEntries(ALL_WORKS, filters, statusMap, bookmarks),
    [filters, statusMap, bookmarks]
  );

  const sortedFilteredEntries = useMemo(
    () => sortEntriesByAxis(filteredEntries, axis),
    [filteredEntries, axis]
  );

  const layout = useMemo(
    () => computeTimelineLayout(sortedFilteredEntries, axis, zoom),
    [sortedFilteredEntries, axis, zoom]
  );

  const eraWorkCounts = useMemo(() => {
    const counts: Record<EraId, number> = {
      'great-crusade': 0,
      'horus-heresy': 0,
      'scouring-interregnum': 0,
      'time-of-ending': 0,
      'era-indomitus': 0,
    };
    for (const w of ALL_WORKS) {
      counts[w.eraId] = (counts[w.eraId] ?? 0) + 1;
    }
    return counts;
  }, []);

  const audioCount = useMemo(
    () => sortedFilteredEntries.filter((w) => w.hasAudiobook).length,
    [sortedFilteredEntries]
  );

  const selectedEntry = useMemo(
    () => ALL_WORKS.find((w) => w.id === selectedEntryId) ?? null,
    [selectedEntryId]
  );

  const readingListCount = useMemo(() => {
    const ids = new Set(bookmarks);
    for (const [id, st] of Object.entries(statusMap)) {
      if (st !== 'unread') ids.add(id);
    }
    return ids.size;
  }, [bookmarks, statusMap]);

  const handleUpdateFilters = (patch: Partial<TimelineFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const triggerScrollToX = (xPx: number) => {
    setScrollToTarget({ xPx, nonce: Date.now() + Math.random() });
  };

  const handleJumpToEra = (eraId: EraId) => {
    setFocusedEraId(eraId);
    setActiveView('timeline');

    // If a different era filter was restricting the timeline, clear it so the jump is visible
    if (filters.eraId !== 'all' && filters.eraId !== eraId) {
      setFilters((prev) => ({ ...prev, eraId: 'all' }));
    }

    const band = layout.eraBands.find((b) => b.id === eraId);
    if (band) {
      triggerScrollToX(band.xStart + 28);
    } else {
      // Fallback: filter to that era if band isn't present in current filtered view
      setFilters((prev) => ({ ...prev, eraId }));
    }
  };

  const handleFilterEra = (eraId: EraId | 'all') => {
    setFilters((prev) => ({ ...prev, eraId }));
    if (eraId !== 'all') {
      setFocusedEraId(eraId);
    }
  };

  const handleSelectEntry = (entry: TimelineEntry) => {
    setSelectedEntryId(entry.id);
    setFocusedEraId(entry.eraId);
    const positioned = layout.items.find((i) => i.entry.id === entry.id);
    if (positioned && activeView === 'timeline' && displayMode === 'horizontal') {
      triggerScrollToX(positioned.xPx);
    }
  };

  const handleSetStatus = (id: string, status: ReadingStatus) => {
    setStatusMap((prev) => ({ ...prev, [id]: status }));
  };

  const handleCycleStatus = (id: string) => {
    const cur = statusMap[id] ?? 'unread';
    const next: ReadingStatus =
      cur === 'unread' ? 'reading' : cur === 'reading' ? 'completed' : 'unread';
    handleSetStatus(id, next);
  };

  const handleToggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleJumpToSeriesOnTimeline = (seriesName: string) => {
    setFilters({ ...DEFAULT_FILTERS, series: seriesName });
    setActiveView('timeline');
    setDisplayMode('horizontal');
  };

  const handleExploreEraFromAtlas = (eraId: EraId) => {
    setFilters({ ...DEFAULT_FILTERS, eraId });
    setFocusedEraId(eraId);
    setActiveView('timeline');
    setDisplayMode('horizontal');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#1C1917]">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenGuide={() => setIsGuideOpen(true)}
        readingListCount={readingListCount}
      />

      <main className="flex-1">
        {activeView === 'timeline' && (
          <>
            <ExhibitionHero
              focusedEraId={filters.eraId !== 'all' ? filters.eraId : focusedEraId}
              selectedEraFilter={filters.eraId}
              axis={axis}
              onJumpToEra={handleJumpToEra}
              onFilterEra={handleFilterEra}
              eraWorkCounts={eraWorkCounts}
              totalWorks={ALL_WORKS.length}
            />

            <FilterToolbar
              axis={axis}
              onChangeAxis={setAxis}
              displayMode={displayMode}
              onChangeDisplayMode={setDisplayMode}
              zoom={zoom}
              onChangeZoom={setZoom}
              filters={filters}
              onUpdateFilters={handleUpdateFilters}
              onResetFilters={handleResetFilters}
              allFactions={ALL_FACTIONS}
              allSeries={ALL_SERIES}
              filteredCount={sortedFilteredEntries.length}
              totalCount={ALL_WORKS.length}
              audioCount={audioCount}
            />

            {displayMode === 'horizontal' ? (
              <HorizontalTimeline
                layout={layout}
                axis={axis}
                zoom={zoom}
                selectedEntryId={selectedEntryId}
                scrollToTarget={scrollToTarget}
                statusMap={statusMap}
                bookmarks={bookmarks}
                onSelectEntry={handleSelectEntry}
                onActiveEraChange={setFocusedEraId}
                onResetFilters={handleResetFilters}
              />
            ) : (
              <ChronologicalLedger
                entries={sortedFilteredEntries}
                axis={axis}
                selectedEntryId={selectedEntryId}
                statusMap={statusMap}
                bookmarks={bookmarks}
                onSelectEntry={handleSelectEntry}
                onToggleBookmark={handleToggleBookmark}
                onCycleStatus={handleCycleStatus}
                onResetFilters={handleResetFilters}
              />
            )}
          </>
        )}

        {activeView === 'series' && (
          <SeriesIndexView
            entries={ALL_WORKS}
            statusMap={statusMap}
            onSelectEntry={handleSelectEntry}
            onJumpToSeriesOnTimeline={handleJumpToSeriesOnTimeline}
          />
        )}

        {activeView === 'eras' && (
          <EraAtlasView
            entries={ALL_WORKS}
            onExploreEraOnTimeline={handleExploreEraFromAtlas}
          />
        )}

        {activeView === 'reading-list' && (
          <ReadingListView
            allEntries={ALL_WORKS}
            statusMap={statusMap}
            bookmarks={bookmarks}
            onSelectEntry={handleSelectEntry}
            onSetStatus={handleSetStatus}
            onToggleBookmark={handleToggleBookmark}
            onGoToTimeline={() => setActiveView('timeline')}
          />
        )}
      </main>

      <footer className="border-t border-[#D6CEBE] bg-[#FBF9F5] px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 text-xs text-[#57534E]">
          <p>
            Black Library Chronicle — Unofficial Warhammer 40,000 &amp; Horus Heresy Literary
            Archive ({ALL_WORKS.length} cataloged editions).
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              className="hover:text-[#1C1917] underline-offset-4 hover:underline"
            >
              Imperial Dating Guide
            </button>
            <button
              type="button"
              onClick={() => setActiveView('series')}
              className="hover:text-[#1C1917] underline-offset-4 hover:underline"
            >
              Series Reading Orders
            </button>
          </div>
        </div>
      </footer>

      <DossierDrawer
        entry={selectedEntry}
        allEntries={ALL_WORKS}
        axis={axis}
        status={selectedEntry ? statusMap[selectedEntry.id] ?? 'unread' : 'unread'}
        isBookmarked={selectedEntry ? bookmarks.includes(selectedEntry.id) : false}
        onClose={() => setSelectedEntryId(null)}
        onSetStatus={handleSetStatus}
        onToggleBookmark={handleToggleBookmark}
        onNavigateEntry={handleSelectEntry}
      />

      <DatingGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}
