import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Headphones } from 'lucide-react';
import { ReadingStatus, TimelineEntry } from '../types/timeline';
import { groupBySeries } from '../utils/timelineEngine';

interface SeriesIndexViewProps {
  entries: TimelineEntry[];
  statusMap: Record<string, ReadingStatus>;
  onSelectEntry: (entry: TimelineEntry) => void;
  onJumpToSeriesOnTimeline: (seriesName: string) => void;
}

export const SeriesIndexView: React.FC<SeriesIndexViewProps> = ({
  entries,
  statusMap,
  onSelectEntry,
  onJumpToSeriesOnTimeline,
}) => {
  const groups = useMemo(() => groupBySeries(entries, statusMap), [entries, statusMap]);
  const [expandedSeries, setExpandedSeries] = useState<Record<string, boolean>>({
    'The Horus Heresy': true,
    'Siege of Terra': true,
    'Gaunt’s Ghosts': true,
    Eisenhorn: true,
  });

  const toggleSeries = (name: string) => {
    setExpandedSeries((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <section
      aria-label="Series Reading Order Index"
      className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="border-b border-[#D6CEBE] pb-5">
        <p className="font-mono text-xs text-[#57534E]">
          CURATED READING ORDERS · {groups.length} SERIES &amp; STANDALONE CYCLES
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
          Series &amp; Reading Order Index
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#44403C]">
          Follow every major Warhammer 40,000 and Horus Heresy series in sequence, track your
          reading or audiobook progress, or isolate any cycle directly on the timeline.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {groups.map((group) => {
          const isOpen = Boolean(expandedSeries[group.name]);
          const pct = Math.round((group.completedCount / group.entries.length) * 100);

          return (
            <div
              key={group.name}
              className="rounded-sm border border-[#D6CEBE] bg-[#FBF9F5]"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                <button
                  type="button"
                  onClick={() => toggleSeries(group.name)}
                  aria-expanded={isOpen}
                  className="flex flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#991B1B]"
                >
                  {isOpen ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#57534E]" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#57534E]" aria-hidden="true" />
                  )}
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                      {group.name}
                    </h2>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-xs text-[#57534E] tabular-nums">
                      <span>{group.entries.length} volumes</span>
                      <span aria-hidden="true">·</span>
                      <span>{group.eraSpan}</span>
                      <span aria-hidden="true">·</span>
                      <span>{group.audiobookCount} audio editions</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {group.completedCount}/{group.entries.length} completed ({pct}%)
                      </span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onJumpToSeriesOnTimeline(group.name)}
                  className="rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors whitespace-nowrap shrink-0"
                >
                  View on Timeline
                </button>
              </div>

              {isOpen && (
                <div className="border-t border-[#E4DDD0] divide-y divide-[#E4DDD0]">
                  {group.entries.map((entry, idx) => {
                    const status = statusMap[entry.id] ?? 'unread';
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => onSelectEntry(entry)}
                        className="flex w-full flex-wrap items-center justify-between gap-4 px-5 py-3 text-left hover:bg-[#F7F4EE] transition-colors"
                      >
                        <div className="flex items-baseline gap-4 min-w-[240px]">
                          <span className="w-7 font-mono text-xs text-[#78716C] tabular-nums">
                            {String(entry.seriesOrder ?? idx + 1).padStart(2, '0')}.
                          </span>
                          <div>
                            <span className="font-serif text-base font-semibold text-[#1C1917]">
                              {entry.title}
                            </span>
                            <span className="ml-2 text-xs text-[#57534E]">
                              by {entry.author}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 font-mono text-xs text-[#57534E] tabular-nums">
                          <span>{entry.imperialDateLabel}</span>
                          <span>{entry.publicationYear}</span>
                          {entry.hasAudiobook && (
                            <span className="inline-flex items-center gap-1 text-[#7C2D12]">
                              <Headphones className="h-3 w-3" aria-hidden="true" />
                              <span>{entry.audioDuration ?? 'Audio'}</span>
                            </span>
                          )}
                          {status === 'completed' && (
                            <span className="inline-flex items-center gap-1 text-[#14532D] font-sans font-medium">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Completed</span>
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
