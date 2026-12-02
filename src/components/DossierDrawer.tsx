import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Headphones,
  X,
} from 'lucide-react';
import { IMPERIAL_ERAS } from '../data/eras';
import { ReadingStatus, TimelineAxis, TimelineEntry } from '../types/timeline';
import { getNeighborWorks } from '../utils/timelineEngine';

interface DossierDrawerProps {
  entry: TimelineEntry | null;
  allEntries: TimelineEntry[];
  axis: TimelineAxis;
  status: ReadingStatus;
  isBookmarked: boolean;
  onClose: () => void;
  onSetStatus: (id: string, status: ReadingStatus) => void;
  onToggleBookmark: (id: string) => void;
  onNavigateEntry: (entry: TimelineEntry) => void;
}

const FORMAT_NAMES: Record<TimelineEntry['format'], string> = {
  novel: 'Full-Length Novel',
  novella: 'Novella',
  anthology: 'Short Fiction Anthology',
  'audio-drama': 'Full-Cast Audio Drama',
};

export const DossierDrawer: React.FC<DossierDrawerProps> = ({
  entry,
  allEntries,
  axis,
  status,
  isBookmarked,
  onClose,
  onSetStatus,
  onToggleBookmark,
  onNavigateEntry,
}) => {
  useEffect(() => {
    if (!entry) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [entry, onClose]);

  if (!entry) return null;

  const era = IMPERIAL_ERAS.find((e) => e.id === entry.eraId);
  const neighbors = getNeighborWorks(entry, allEntries, axis);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1917]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-xl flex-col border-l border-[#D6CEBE] bg-[#FBF9F5] shadow-2xl">
        {/* Top Accession Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#D6CEBE] bg-[#F7F4EE] px-6 py-4">
          <div className="font-mono text-xs text-[#57534E] tabular-nums">
            <span>{entry.catalogNumber}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{entry.imperialDateLabel}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>Published {entry.publicationYear}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close accession dossier"
            className="rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-1.5 text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Header Block */}
          <div>
            <div className="text-xs font-medium text-[#991B1B]">
              {era ? `${era.romanNumeral}. ${era.title}` : entry.eraId}
            </div>
            <h2
              id="dossier-title"
              className="mt-1.5 font-serif text-3xl font-semibold leading-tight text-[#1C1917] [text-wrap:balance]"
            >
              {entry.title}
            </h2>
            <p className="mt-1.5 text-sm text-[#44403C]">
              By <span className="font-medium text-[#1C1917]">{entry.author}</span>
              <span aria-hidden="true" className="mx-2 text-[#928774]">·</span>
              <span>
                {entry.series}
                {entry.seriesOrder ? `, Book ${entry.seriesOrder}` : ''}
              </span>
            </p>
          </div>

          {/* Reading / Listening Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#E4DDD0] py-3.5">
            <div
              role="group"
              aria-label="Reading Progress Status"
              className="inline-flex rounded-sm border border-[#D6CEBE] bg-[#EBE6DF] p-0.5"
            >
              {(['unread', 'reading', 'completed'] as ReadingStatus[]).map((st) => {
                const active = status === st;
                const label =
                  st === 'unread' ? 'Unread' : st === 'reading' ? 'In Progress' : 'Completed';
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onSetStatus(entry.id, st)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#1C1917] text-[#FBF9F5]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {st === 'completed' && active && (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onToggleBookmark(entry.id)}
              className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                isBookmarked
                  ? 'border-[#991B1B] bg-[#991B1B] text-[#FBF9F5]'
                  : 'border-[#D6CEBE] bg-[#F7F4EE] text-[#1C1917] hover:border-[#1C1917]'
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{isBookmarked ? 'Saved to List' : 'Save to Reading List'}</span>
            </button>
          </div>

          {/* Synopsis & Historical Placement */}
          <div className="space-y-4">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#78716C]">
                Archival Synopsis
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#292524]">
                {entry.synopsis}
              </p>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#78716C]">
                Historical Placement
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#44403C]">
                {entry.historicalNote}
              </p>
            </div>
          </div>

          {/* Audio Edition & Specimen Metadata Table */}
          <dl className="divide-y divide-[#E4DDD0] border-y border-[#D6CEBE] text-xs">
            <div className="grid grid-cols-3 py-2.5">
              <dt className="font-medium text-[#57534E]">Format</dt>
              <dd className="col-span-2 text-[#1C1917]">{FORMAT_NAMES[entry.format]}</dd>
            </div>
            <div className="grid grid-cols-3 py-2.5">
              <dt className="font-medium text-[#57534E]">Imperial Date</dt>
              <dd className="col-span-2 font-mono text-[#1C1917] tabular-nums">
                {entry.imperialDateLabel}
              </dd>
            </div>
            <div className="grid grid-cols-3 py-2.5">
              <dt className="font-medium text-[#57534E]">Published</dt>
              <dd className="col-span-2 font-mono text-[#1C1917] tabular-nums">
                {entry.publicationYear}
              </dd>
            </div>
            <div className="grid grid-cols-3 py-2.5">
              <dt className="font-medium text-[#57534E]">Audio Edition</dt>
              <dd className="col-span-2 text-[#1C1917]">
                {entry.hasAudiobook ? (
                  <div className="space-y-0.5">
                    <div className="inline-flex items-center gap-1.5 font-medium text-[#7C2D12]">
                      <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {entry.format === 'audio-drama'
                          ? 'Full-Cast Audio Drama'
                          : 'Unabridged Audiobook Available'}
                      </span>
                    </div>
                    {entry.narrator && (
                      <div className="text-[#44403C]">Narrator: {entry.narrator}</div>
                    )}
                    {entry.audioDuration && (
                      <div className="inline-flex items-center gap-1 font-mono text-[#57534E] tabular-nums">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <span>Runtime: {entry.audioDuration}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-[#78716C]">Print / eBook edition only</span>
                )}
              </dd>
            </div>
            <div className="grid grid-cols-3 py-2.5">
              <dt className="font-medium text-[#57534E]">Factions</dt>
              <dd className="col-span-2 text-[#1C1917]">{entry.factions.join(' · ')}</dd>
            </div>
          </dl>

          {/* Series & Chronological Navigation */}
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#78716C]">
              Continue Along the Timeline
            </h3>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {neighbors.prevInSeries && (
                <button
                  type="button"
                  onClick={() => onNavigateEntry(neighbors.prevInSeries!)}
                  className="flex flex-col items-start rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] p-3 text-left hover:border-[#1C1917] transition-colors"
                >
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#57534E]">
                    <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                    <span>PREVIOUS IN SERIES</span>
                  </span>
                  <span className="mt-1 font-serif text-sm font-semibold text-[#1C1917] line-clamp-1">
                    {neighbors.prevInSeries.title}
                  </span>
                </button>
              )}

              {neighbors.nextInSeries && (
                <button
                  type="button"
                  onClick={() => onNavigateEntry(neighbors.nextInSeries!)}
                  className="flex flex-col items-start rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] p-3 text-left hover:border-[#1C1917] transition-colors"
                >
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#991B1B]">
                    <span>NEXT IN SERIES</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span className="mt-1 font-serif text-sm font-semibold text-[#1C1917] line-clamp-1">
                    {neighbors.nextInSeries.title}
                  </span>
                </button>
              )}

              {neighbors.prevChrono &&
                neighbors.prevChrono.id !== neighbors.prevInSeries?.id && (
                  <button
                    type="button"
                    onClick={() => onNavigateEntry(neighbors.prevChrono!)}
                    className="flex flex-col items-start rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] p-3 text-left hover:border-[#1C1917] transition-colors"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#57534E]">
                      <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                      <span>EARLIER ({neighbors.prevChrono.imperialDateLabel})</span>
                    </span>
                    <span className="mt-1 font-serif text-sm font-semibold text-[#1C1917] line-clamp-1">
                      {neighbors.prevChrono.title}
                    </span>
                  </button>
                )}

              {neighbors.nextChrono &&
                neighbors.nextChrono.id !== neighbors.nextInSeries?.id && (
                  <button
                    type="button"
                    onClick={() => onNavigateEntry(neighbors.nextChrono!)}
                    className="flex flex-col items-start rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] p-3 text-left hover:border-[#1C1917] transition-colors"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#57534E]">
                      <span>LATER ({neighbors.nextChrono.imperialDateLabel})</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span className="mt-1 font-serif text-sm font-semibold text-[#1C1917] line-clamp-1">
                      {neighbors.nextChrono.title}
                    </span>
                  </button>
                )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
