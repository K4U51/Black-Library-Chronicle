import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Headphones,
  RotateCcw,
} from 'lucide-react';
import {
  EraId,
  ReadingStatus,
  TimelineAxis,
  TimelineEntry,
  TimelineLayoutResult,
} from '../types/timeline';
import { ZoomDensity } from '../utils/timelineEngine';

interface HorizontalTimelineProps {
  layout: TimelineLayoutResult;
  axis: TimelineAxis;
  zoom: ZoomDensity;
  selectedEntryId: string | null;
  scrollToTarget: { xPx: number; nonce: number } | null;
  statusMap: Record<string, ReadingStatus>;
  bookmarks: string[];
  onSelectEntry: (entry: TimelineEntry) => void;
  onActiveEraChange: (eraId: EraId) => void;
  onResetFilters: () => void;
}

const CARD_WIDTH_BY_ZOOM: Record<ZoomDensity, number> = {
  compact: 216,
  standard: 248,
  expanded: 280,
};

const LANE_TOP_PX: Record<0 | 1 | 2 | 3, number> = {
  0: 76,
  1: 192,
  2: 338,
  3: 454,
};

const SPINE_Y = 314;
const CARD_HEIGHT = 108;

function formatShortLabel(format: TimelineEntry['format']): string {
  switch (format) {
    case 'audio-drama':
      return 'Audio Drama';
    case 'anthology':
      return 'Anthology';
    case 'novella':
      return 'Novella';
    default:
      return 'Novel';
  }
}

export const HorizontalTimeline: React.FC<HorizontalTimelineProps> = ({
  layout,
  axis,
  zoom,
  selectedEntryId,
  scrollToTarget,
  statusMap,
  bookmarks,
  onSelectEntry,
  onActiveEraChange,
  onResetFilters,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const minimapRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startScrollLeft: 0,
  });

  const [scrollLeft, setScrollLeft] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(1200);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);

  const cardWidth = CARD_WIDTH_BY_ZOOM[zoom];
  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  // Track viewport width
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const updateSize = () => {
      setViewportWidth(el.clientWidth || 1200);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Programmatic scroll when user clicks an Era jump or neighbor link
  useEffect(() => {
    if (!scrollToTarget || !scrollRef.current) return;
    const el = scrollRef.current;
    const targetLeft = Math.max(0, scrollToTarget.xPx - el.clientWidth * 0.25);
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [scrollToTarget]);

  // Determine centered date & active Imperial era on scroll
  const centeredInfo = useMemo(() => {
    if (layout.items.length === 0) {
      return { dateLabel: '—', eraLabel: 'No entries' };
    }
    const centerX = scrollLeft + viewportWidth * 0.45;
    let closest = layout.items[0];
    let minDist = Math.abs(closest.xPx - centerX);
    for (const item of layout.items) {
      const dist = Math.abs(item.xPx + cardWidth / 2 - centerX);
      if (dist < minDist) {
        minDist = dist;
        closest = item;
      }
    }
    return {
      dateLabel:
        axis === 'imperial'
          ? closest.entry.imperialDateLabel
          : String(closest.entry.publicationYear),
      eraId: closest.entry.eraId,
      series: closest.entry.series,
    };
  }, [layout.items, scrollLeft, viewportWidth, cardWidth, axis]);

  const lastReportedEraRef = useRef<EraId | null>(null);
  useEffect(() => {
    if (
      centeredInfo.eraId &&
      centeredInfo.eraId !== lastReportedEraRef.current &&
      axis === 'imperial'
    ) {
      lastReportedEraRef.current = centeredInfo.eraId;
      onActiveEraChange(centeredInfo.eraId);
    }
  }, [centeredInfo.eraId, axis, onActiveEraChange]);

  const handleScroll = () => {
    if (scrollRef.current) {
      setScrollLeft(scrollRef.current.scrollLeft);
    }
  };

  const panBy = (deltaPx: number) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: deltaPx, behavior: 'smooth' });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Ignore drags starting on interactive buttons inside cards
    if ((e.target as HTMLElement).closest('button')) return;
    if (!scrollRef.current) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startScrollLeft: scrollRef.current.scrollLeft,
    };
    setIsDraggingCanvas(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || !scrollRef.current) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 5) {
      dragStateRef.current.moved = true;
    }
    scrollRef.current.scrollLeft = dragStateRef.current.startScrollLeft - dx;
  };

  const endDrag = () => {
    dragStateRef.current.active = false;
    setIsDraggingCanvas(false);
    setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 50);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      panBy(320);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      panBy(-320);
    }
  };

  const handleMinimapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!minimapRef.current || !scrollRef.current) return;
    const rect = minimapRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetScroll =
      ratio * layout.totalWidthPx - scrollRef.current.clientWidth * 0.5;
    scrollRef.current.scrollTo({
      left: Math.max(0, targetScroll),
      behavior: 'smooth',
    });
  };

  if (layout.items.length === 0) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-8">
          <p className="font-mono text-xs text-[#57534E]">ARCHIVE QUERY EMPTY</p>
          <h3 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917]">
            No matching editions found
          </h3>
          <p className="mt-2 text-sm text-[#57534E]">
            Try clearing your search query or adjusting the era, faction, or format filters.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#991B1B] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>
    );
  }

  const maxScroll = Math.max(1, layout.totalWidthPx - viewportWidth);
  const thumbWidthPct = Math.min(100, (viewportWidth / layout.totalWidthPx) * 100);
  const thumbLeftPct = Math.min(
    100 - thumbWidthPct,
    (scrollLeft / layout.totalWidthPx) * 100
  );

  return (
    <section aria-label="Interactive History Timeline" className="bg-[#F7F4EE]">
      {/* Timeline Stage Header Bar */}
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8 border-b border-[#E4DDD0]">
        <div className="flex items-center gap-3 font-mono text-xs text-[#57534E] tabular-nums">
          <span>
            FOCUS DATE:{' '}
            <strong className="font-medium text-[#1C1917]">{centeredInfo.dateLabel}</strong>
          </span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="hidden sm:inline truncate max-w-[260px]">
            {centeredInfo.series}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden md:inline text-xs text-[#78716C] mr-2">
            Drag track, scroll horizontally, or use arrow keys
          </span>
          <button
            type="button"
            onClick={() => panBy(-560)}
            aria-label="Pan timeline earlier"
            className="inline-flex items-center gap-1 rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Earlier</span>
          </button>
          <button
            type="button"
            onClick={() => panBy(560)}
            aria-label="Pan timeline later"
            className="inline-flex items-center gap-1 rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Later</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable Horizontal Chronological Canvas */}
      <div
        ref={scrollRef}
        data-testid="timeline-viewport"
        tabIndex={0}
        role="region"
        aria-label="Chronological Timeline Canvas"
        onScroll={handleScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={endDrag}
        onMouseLeave={endDrag}
        onKeyDown={handleKeyDown}
        className={`timeline-scroll relative w-full overflow-x-auto overflow-y-hidden focus:outline-none ${
          isDraggingCanvas ? 'cursor-grabbing select-none' : 'cursor-grab'
        }`}
        style={{ height: '578px' }}
      >
        <div
          className="relative h-full"
          style={{ width: `${layout.totalWidthPx}px` }}
        >
          {/* Alternating Era Background Bands */}
          {layout.eraBands.map((band, idx) => (
            <div
              key={band.id}
              className={`absolute inset-y-0 overflow-hidden border-r border-[#D6CEBE]/80 ${
                idx % 2 === 0 ? 'bg-[#F7F4EE]' : 'bg-[#F1ECE2]/65'
              }`}
              style={{
                left: `${band.xStart}px`,
                width: `${Math.max(120, band.xEnd - band.xStart)}px`,
              }}
            >
              {/* Era Band Top Header */}
              <div className="sticky left-4 inline-flex items-center gap-2 px-4 py-2 border-b border-[#E4DDD0] max-w-full">
                <span
                  className="font-mono text-xs font-medium tabular-nums"
                  style={{ color: band.accentHex }}
                >
                  {band.romanNumeral}. {band.spanLabel}
                </span>
                <span aria-hidden="true" className="text-[#928774]">·</span>
                <span className="font-serif text-sm font-semibold text-[#1C1917] truncate">
                  {band.title}
                </span>
              </div>
            </div>
          ))}

          {/* Top Calibration Ruler Strip */}
          <div className="absolute left-0 right-0 top-[38px] h-[28px] border-y border-[#D6CEBE] bg-[#FBF9F5]/80">
            {layout.ticks.map((tick, idx) => (
              <div
                key={`${tick.label}-${idx}`}
                className="absolute top-0 bottom-0 flex flex-col justify-between"
                style={{ left: `${tick.xPx}px` }}
              >
                <div
                  className={`w-px ${
                    tick.isMajor ? 'h-2.5 bg-[#1C1917]' : 'h-1.5 bg-[#A8A29E]'
                  }`}
                />
                <span
                  className={`-translate-x-1/2 pb-1 font-mono text-[10px] tabular-nums whitespace-nowrap ${
                    tick.isMajor ? 'font-medium text-[#1C1917]' : 'text-[#78716C]'
                  }`}
                >
                  {tick.label}
                </span>
              </div>
            ))}
          </div>

          {/* Central Historical Meridian Spine */}
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 h-[2px] bg-[#A69B86]"
            style={{ top: `${SPINE_Y}px` }}
          />

          {/* Historical Milestone Pins along the Spine */}
          {layout.milestones.map((ms, idx) => (
            <div
              key={`${ms.label}-${idx}`}
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${ms.xPx}px`, top: `${SPINE_Y}px` }}
            >
              <div className="flex items-center gap-1.5 rounded-sm border border-[#1C1917] bg-[#1C1917] px-2 py-0.5 text-[10px] font-mono text-[#FBF9F5] shadow-xs whitespace-nowrap">
                <span className="text-[#E7C873]" aria-hidden="true">◆</span>
                <span>{ms.label}</span>
              </div>
            </div>
          ))}

          {/* Chronological Book / Audiobook Cards & Connector Stems */}
          {layout.items.map((item) => {
            const { entry, xPx, lane, isAboveSpine } = item;
            const topPx = LANE_TOP_PX[lane];
            const stemX = xPx + 24;
            const stemTop = isAboveSpine ? topPx + CARD_HEIGHT : SPINE_Y;
            const stemHeight = isAboveSpine
              ? SPINE_Y - (topPx + CARD_HEIGHT)
              : topPx - SPINE_Y;

            const isSelected = selectedEntryId === entry.id;
            const status = statusMap[entry.id] ?? 'unread';
            const isBookmarked = bookmarkSet.has(entry.id);

            return (
              <React.Fragment key={entry.id}>
                {/* Vertical Connector Stem */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute z-0 w-px transition-colors ${
                    isSelected ? 'bg-[#991B1B] w-[1.5px]' : 'bg-[#C4BBA8]'
                  }`}
                  style={{
                    left: `${stemX}px`,
                    top: `${stemTop}px`,
                    height: `${stemHeight}px`,
                  }}
                />

                {/* Spine Node Dot */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-transform ${
                    isSelected
                      ? 'scale-125 border-[#991B1B] bg-[#991B1B]'
                      : entry.isKeystone
                      ? 'border-[#1C1917] bg-[#991B1B]'
                      : 'border-[#57534E] bg-[#FBF9F5]'
                  }`}
                  style={{ left: `${stemX}px`, top: `${SPINE_Y}px` }}
                />

                {/* Work Card Button */}
                <button
                  type="button"
                  onClick={() => {
                    if (dragStateRef.current.moved) return;
                    onSelectEntry(entry);
                  }}
                  aria-label={`${entry.title} by ${entry.author}, ${
                    axis === 'imperial' ? entry.imperialDateLabel : entry.publicationYear
                  }`}
                  className={`group absolute z-10 flex flex-col justify-between rounded-sm border p-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#991B1B] ${
                    isSelected
                      ? 'z-20 border-[#991B1B] bg-[#FFFFFF] shadow-md ring-1 ring-[#991B1B]'
                      : 'border-[#D6CEBE] bg-[#FBF9F5] hover:z-20 hover:border-[#1C1917] hover:bg-[#FFFFFF] hover:shadow-sm'
                  }`}
                  style={{
                    left: `${xPx}px`,
                    top: `${topPx}px`,
                    width: `${cardWidth}px`,
                    height: `${CARD_HEIGHT}px`,
                  }}
                >
                  {/* Top Metadata Row: Unboxed clean typography */}
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#57534E] tabular-nums truncate">
                      <span className="font-medium text-[#1C1917]">
                        {axis === 'imperial'
                          ? entry.imperialDateLabel
                          : entry.publicationYear}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {axis === 'imperial'
                          ? entry.publicationYear
                          : entry.imperialDateLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {entry.hasAudiobook && (
                        <span
                          className="inline-flex items-center gap-1 font-mono text-[10px] text-[#7C2D12] tabular-nums"
                          title={
                            entry.narrator
                              ? `Audiobook narrated by ${entry.narrator}`
                              : 'Audio edition available'
                          }
                        >
                          <Headphones className="h-3 w-3" aria-hidden="true" />
                          {entry.audioDuration && <span>{entry.audioDuration}</span>}
                        </span>
                      )}
                      {status === 'completed' && (
                        <Check
                          className="h-3.5 w-3.5 text-[#14532D]"
                          aria-label="Completed"
                        />
                      )}
                      {isBookmarked && (
                        <Bookmark
                          className="h-3 w-3 fill-[#991B1B] text-[#991B1B]"
                          aria-label="Bookmarked"
                        />
                      )}
                    </div>
                  </div>

                  {/* Middle: Title & Author */}
                  <div className="my-auto">
                    <h3 className="font-serif text-[15px] font-semibold leading-tight text-[#1C1917] line-clamp-2 group-hover:text-[#991B1B] transition-colors">
                      {entry.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#57534E] truncate">
                      {entry.author}
                    </p>
                  </div>

                  {/* Bottom: Series & Format */}
                  <div className="flex items-center justify-between gap-2 border-t border-[#E4DDD0] pt-1 text-[11px] text-[#78716C]">
                    <span className="truncate">
                      {entry.series}
                      {entry.seriesOrder ? ` #${entry.seriesOrder}` : ''}
                    </span>
                    <span className="shrink-0 font-medium text-[#57534E]">
                      {formatShortLabel(entry.format)}
                    </span>
                  </div>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Bottom Interactive Chronological Scrubber Minimap */}
      <div className="border-t border-[#D6CEBE] bg-[#FBF9F5] px-4 py-3 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-center justify-between text-[11px] text-[#57534E] mb-1.5">
            <span className="font-mono uppercase tracking-wider">
              Chronological Overview Scrubber
            </span>
            <span className="font-mono tabular-nums">
              Click anywhere on the bar to jump across history ({Math.round((scrollLeft / maxScroll) * 100)}% scrolled)
            </span>
          </div>

          <div
            ref={minimapRef}
            onClick={handleMinimapClick}
            role="slider"
            aria-label="Timeline position scrubber"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round((scrollLeft / maxScroll) * 100)}
            tabIndex={0}
            className="relative h-8 w-full cursor-pointer overflow-hidden rounded-sm border border-[#D6CEBE] bg-[#EBE6DF]"
          >
            {/* Era segments inside minimap */}
            {layout.eraBands.map((band) => {
              const leftPct = (band.xStart / layout.totalWidthPx) * 100;
              const widthPct = ((band.xEnd - band.xStart) / layout.totalWidthPx) * 100;
              return (
                <div
                  key={band.id}
                  className="absolute inset-y-0 border-r border-[#C4BBA8] flex items-end px-1.5 pb-0.5"
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                >
                  <span
                    className="font-mono text-[9px] font-medium truncate"
                    style={{ color: band.accentHex }}
                  >
                    {band.romanNumeral}
                  </span>
                </div>
              );
            })}

            {/* Tiny tick for every item */}
            {layout.items.map((item) => {
              const leftPct = (item.xPx / layout.totalWidthPx) * 100;
              return (
                <div
                  key={item.entry.id}
                  className={`absolute top-1.5 w-[1.5px] ${
                    item.entry.id === selectedEntryId
                      ? 'h-5 bg-[#991B1B]'
                      : item.entry.isKeystone
                      ? 'h-3.5 bg-[#1C1917]'
                      : 'h-2.5 bg-[#78716C]/60'
                  }`}
                  style={{ left: `${leftPct}%` }}
                />
              );
            })}

            {/* Active Viewport Window Indicator */}
            <div
              className="pointer-events-none absolute inset-y-0 border-2 border-[#1C1917] bg-[#1C1917]/10"
              style={{
                left: `${thumbLeftPct}%`,
                width: `${Math.max(4, thumbWidthPct)}%`,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
