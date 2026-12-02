import React from 'react';
import { Bookmark, Check, Headphones, RotateCcw } from 'lucide-react';
import { ReadingStatus, TimelineAxis, TimelineEntry } from '../types/timeline';

interface ChronologicalLedgerProps {
  entries: TimelineEntry[];
  axis: TimelineAxis;
  selectedEntryId: string | null;
  statusMap: Record<string, ReadingStatus>;
  bookmarks: string[];
  onSelectEntry: (entry: TimelineEntry) => void;
  onToggleBookmark: (id: string) => void;
  onCycleStatus: (id: string) => void;
  onResetFilters: () => void;
}

const FORMAT_LABELS: Record<TimelineEntry['format'], string> = {
  novel: 'Novel',
  novella: 'Novella',
  anthology: 'Anthology',
  'audio-drama': 'Audio Drama',
};

export const ChronologicalLedger: React.FC<ChronologicalLedgerProps> = ({
  entries,
  axis,
  selectedEntryId,
  statusMap,
  bookmarks,
  onSelectEntry,
  onToggleBookmark,
  onCycleStatus,
  onResetFilters,
}) => {
  const bookmarkSet = new Set(bookmarks);

  if (entries.length === 0) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-8">
          <p className="font-mono text-xs text-[#57534E]">LEDGER QUERY EMPTY</p>
          <h3 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917]">
            No matching editions found
          </h3>
          <p className="mt-2 text-sm text-[#57534E]">
            Adjust your filters or search term to view entries in the chronological ledger.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#991B1B]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Chronological Ledger"
      className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8"
    >
      <div className="overflow-x-auto rounded-sm border border-[#D6CEBE] bg-[#FBF9F5]">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#D6CEBE] bg-[#EBE6DF]/60 font-mono text-[11px] uppercase tracking-wider text-[#57534E]">
              <th className="py-3 pl-4 pr-3 whitespace-nowrap">
                {axis === 'imperial' ? 'Imperial Date' : 'Pub. Year'}
              </th>
              <th className="py-3 px-3 whitespace-nowrap">
                {axis === 'imperial' ? 'Pub. Year' : 'Imperial Date'}
              </th>
              <th className="py-3 px-3">Title &amp; Series</th>
              <th className="py-3 px-3 whitespace-nowrap">Author</th>
              <th className="py-3 px-3 whitespace-nowrap">Format &amp; Audio</th>
              <th className="py-3 pl-3 pr-4 text-right whitespace-nowrap">Archive Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4DDD0]">
            {entries.map((entry) => {
              const isSelected = entry.id === selectedEntryId;
              const status = statusMap[entry.id] ?? 'unread';
              const isBookmarked = bookmarkSet.has(entry.id);

              return (
                <tr
                  key={entry.id}
                  className={`transition-colors ${
                    isSelected ? 'bg-[#991B1B]/8' : 'hover:bg-[#F7F4EE]'
                  }`}
                >
                  <td className="py-3 pl-4 pr-3 font-mono text-xs font-medium text-[#1C1917] tabular-nums whitespace-nowrap">
                    {axis === 'imperial' ? entry.imperialDateLabel : entry.publicationYear}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-[#57534E] tabular-nums whitespace-nowrap">
                    {axis === 'imperial' ? entry.publicationYear : entry.imperialDateLabel}
                  </td>
                  <td className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => onSelectEntry(entry)}
                      className="text-left group focus-visible:outline-2 focus-visible:outline-[#991B1B]"
                    >
                      <span className="font-serif text-base font-semibold text-[#1C1917] group-hover:text-[#991B1B] group-hover:underline">
                        {entry.title}
                      </span>
                      <div className="mt-0.5 text-xs text-[#57534E]">
                        {entry.series}
                        {entry.seriesOrder ? ` · Book ${entry.seriesOrder}` : ''}
                      </div>
                    </button>
                  </td>
                  <td className="py-3 px-3 text-xs text-[#44403C] whitespace-nowrap">
                    {entry.author}
                  </td>
                  <td className="py-3 px-3 text-xs text-[#57534E] whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[#1C1917]">
                        {FORMAT_LABELS[entry.format]}
                      </span>
                      {entry.hasAudiobook && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#7C2D12] tabular-nums">
                            <Headphones className="h-3 w-3" aria-hidden="true" />
                            <span>{entry.audioDuration ?? 'Audio'}</span>
                          </span>
                        </>
                      )}
                    </div>
                    {entry.narrator && (
                      <div className="mt-0.5 text-[11px] text-[#78716C] truncate max-w-[220px]">
                        Narrated by {entry.narrator}
                      </div>
                    )}
                  </td>
                  <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onCycleStatus(entry.id)}
                        aria-label={`Change reading status for ${entry.title}`}
                        className={`inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                          status === 'completed'
                            ? 'border-[#14532D] bg-[#14532D]/10 text-[#14532D]'
                            : status === 'reading'
                            ? 'border-[#854D0E] bg-[#854D0E]/10 text-[#854D0E]'
                            : 'border-[#D6CEBE] bg-[#F7F4EE] text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]'
                        }`}
                      >
                        {status === 'completed' && (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>
                          {status === 'completed'
                            ? 'Completed'
                            : status === 'reading'
                            ? 'In Progress'
                            : 'Mark Read'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleBookmark(entry.id)}
                        aria-label={
                          isBookmarked
                            ? `Remove ${entry.title} from reading list`
                            : `Save ${entry.title} to reading list`
                        }
                        className={`rounded-sm border p-1.5 transition-colors ${
                          isBookmarked
                            ? 'border-[#991B1B] bg-[#991B1B]/10 text-[#991B1B]'
                            : 'border-[#D6CEBE] bg-[#F7F4EE] text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
