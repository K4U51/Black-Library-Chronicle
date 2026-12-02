import React from 'react';
import { Search, X, RotateCcw } from 'lucide-react';
import {
  FormatFilter,
  TimelineAxis,
  TimelineDisplayMode,
  TimelineFilters,
} from '../types/timeline';
import { ZoomDensity } from '../utils/timelineEngine';

interface FilterToolbarProps {
  axis: TimelineAxis;
  onChangeAxis: (axis: TimelineAxis) => void;
  displayMode: TimelineDisplayMode;
  onChangeDisplayMode: (mode: TimelineDisplayMode) => void;
  zoom: ZoomDensity;
  onChangeZoom: (zoom: ZoomDensity) => void;
  filters: TimelineFilters;
  onUpdateFilters: (patch: Partial<TimelineFilters>) => void;
  onResetFilters: () => void;
  allFactions: string[];
  allSeries: string[];
  filteredCount: number;
  totalCount: number;
  audioCount: number;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  axis,
  onChangeAxis,
  displayMode,
  onChangeDisplayMode,
  zoom,
  onChangeZoom,
  filters,
  onUpdateFilters,
  onResetFilters,
  allFactions,
  allSeries,
  filteredCount,
  totalCount,
  audioCount,
}) => {
  const formatOptions: Array<{ id: FormatFilter; label: string }> = [
    { id: 'all', label: 'All Works' },
    { id: 'novel', label: 'Novels' },
    { id: 'has-audiobook', label: 'Audiobooks' },
    { id: 'audio-drama', label: 'Audio Dramas' },
    { id: 'anthology', label: 'Anthologies' },
    { id: 'novella', label: 'Novellas' },
  ];

  const hasActiveFilters =
    filters.searchQuery.trim() !== '' ||
    filters.eraId !== 'all' ||
    filters.formatFilter !== 'all' ||
    filters.faction !== 'all' ||
    filters.series !== 'all' ||
    filters.readingStatus !== 'all';

  return (
    <section
      aria-label="Timeline Controls and Filters"
      className="border-b border-[#D6CEBE] bg-[#FBF9F5]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-2.5 sm:px-6 lg:px-8 space-y-2">
        {/* Row 1: Axis, View Mode, and Format Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Axis Toggle */}
            <div
              role="group"
              aria-label="Timeline Chronology Axis"
              className="inline-flex rounded-sm border border-[#D6CEBE] bg-[#EBE6DF] p-0.5"
            >
              <button
                type="button"
                onClick={() => onChangeAxis('imperial')}
                aria-pressed={axis === 'imperial'}
                className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                  axis === 'imperial'
                    ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                In-Universe (M30–M42)
              </button>
              <button
                type="button"
                onClick={() => onChangeAxis('publication')}
                aria-pressed={axis === 'publication'}
                className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                  axis === 'publication'
                    ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Publication Year (1990–2024)
              </button>
            </div>

            {/* Display Mode Toggle */}
            <div
              role="group"
              aria-label="Timeline Presentation Mode"
              className="inline-flex rounded-sm border border-[#D6CEBE] bg-[#EBE6DF] p-0.5"
            >
              <button
                type="button"
                onClick={() => onChangeDisplayMode('horizontal')}
                aria-pressed={displayMode === 'horizontal'}
                className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                  displayMode === 'horizontal'
                    ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                History Timeline
              </button>
              <button
                type="button"
                onClick={() => onChangeDisplayMode('ledger')}
                aria-pressed={displayMode === 'ledger'}
                className={`px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                  displayMode === 'ledger'
                    ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Chronological Ledger
              </button>
            </div>
          </div>

          {/* Format Segmented Filter */}
          <div
            role="group"
            aria-label="Filter by Book or Audio Format"
            className="flex flex-wrap items-center gap-1"
          >
            {formatOptions.map((opt) => {
              const active = filters.formatFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateFilters({ formatFilter: opt.id })}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                      : 'border-transparent text-[#57534E] hover:border-[#D6CEBE] hover:bg-[#F7F4EE] hover:text-[#1C1917]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 2: Search, Dropdowns, Zoom, and Results Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-1 flex-wrap items-center gap-2.5 min-w-[260px]">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <label htmlFor="archive-search" className="sr-only">
                Search books, authors, narrators, or series
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]"
                aria-hidden="true"
              />
              <input
                id="archive-search"
                type="text"
                value={filters.searchQuery}
                onChange={(e) => onUpdateFilters({ searchQuery: e.target.value })}
                placeholder="Search title, author, narrator, series..."
                className="w-full rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] py-1.5 pl-8 pr-8 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1C1917] focus:outline-none"
              />
              {filters.searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search query"
                  onClick={() => onUpdateFilters({ searchQuery: '' })}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-[#78716C] hover:text-[#1C1917]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Faction Select */}
            <div>
              <label htmlFor="faction-filter" className="sr-only">
                Filter by Faction
              </label>
              <select
                id="faction-filter"
                value={filters.faction}
                onChange={(e) => onUpdateFilters({ faction: e.target.value })}
                className="rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] px-2.5 py-1.5 text-xs text-[#1C1917] focus:border-[#1C1917] focus:outline-none"
              >
                <option value="all">All Factions</option>
                {allFactions.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            {/* Series Select */}
            <div>
              <label htmlFor="series-filter" className="sr-only">
                Filter by Series
              </label>
              <select
                id="series-filter"
                value={filters.series}
                onChange={(e) => onUpdateFilters({ series: e.target.value })}
                className="max-w-[210px] rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] px-2.5 py-1.5 text-xs text-[#1C1917] focus:border-[#1C1917] focus:outline-none"
              >
                <option value="all">All Series</option>
                {allSeries.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] px-2.5 py-1.5 text-xs font-medium text-[#991B1B] hover:border-[#991B1B] whitespace-nowrap shrink-0 transition-colors"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          {/* Right: Zoom Controls + Metadata Count */}
          <div className="flex flex-wrap items-center gap-4">
            {displayMode === 'horizontal' && (
              <div
                role="group"
                aria-label="Timeline Spacing Scale"
                className="inline-flex items-center gap-1 rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] px-2 py-1"
              >
                <span className="text-[11px] font-medium text-[#57534E] mr-1">
                  Scale:
                </span>
                {(['compact', 'standard', 'expanded'] as ZoomDensity[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => onChangeZoom(level)}
                    aria-pressed={zoom === level}
                    className={`px-2 py-0.5 text-[11px] font-medium rounded-[2px] capitalize whitespace-nowrap shrink-0 ${
                      zoom === level
                        ? 'bg-[#1C1917] text-[#FBF9F5]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            )}

            <div className="font-mono text-xs text-[#57534E] tabular-nums whitespace-nowrap">
              <span>
                Showing <strong className="font-medium text-[#1C1917]">{filteredCount}</strong> of{' '}
                {totalCount}
              </span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{audioCount} audio editions</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
