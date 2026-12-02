import React from 'react';
import { Bookmark, Check, Download, Headphones, Trash2 } from 'lucide-react';
import { ReadingStatus, TimelineEntry } from '../types/timeline';

interface ReadingListViewProps {
  allEntries: TimelineEntry[];
  statusMap: Record<string, ReadingStatus>;
  bookmarks: string[];
  onSelectEntry: (entry: TimelineEntry) => void;
  onSetStatus: (id: string, status: ReadingStatus) => void;
  onToggleBookmark: (id: string) => void;
  onGoToTimeline: () => void;
}

export const ReadingListView: React.FC<ReadingListViewProps> = ({
  allEntries,
  statusMap,
  bookmarks,
  onSelectEntry,
  onSetStatus,
  onToggleBookmark,
  onGoToTimeline,
}) => {
  const bookmarkSet = new Set(bookmarks);
  const trackedEntries = allEntries.filter(
    (e) => bookmarkSet.has(e.id) || (statusMap[e.id] && statusMap[e.id] !== 'unread')
  );

  const completedEntries = allEntries.filter((e) => statusMap[e.id] === 'completed');
  const inProgressEntries = allEntries.filter((e) => statusMap[e.id] === 'reading');
  const savedEntries = allEntries.filter((e) => bookmarkSet.has(e.id));

  const handleExportMarkdown = () => {
    const lines = [
      '# Black Library Chronicle — Personal Reading & Listening List',
      '',
      `Completed: ${completedEntries.length} | In Progress: ${inProgressEntries.length} | Saved: ${savedEntries.length}`,
      '',
      ...trackedEntries.map((entry) => {
        const st = statusMap[entry.id] ?? 'unread';
        const mark = st === 'completed' ? '[x]' : st === 'reading' ? '[-]' : '[ ]';
        return `- ${mark} **${entry.title}** by ${entry.author} (${entry.imperialDateLabel} · ${entry.publicationYear} · ${entry.series})`;
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'black-library-reading-list.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="Personal Reading and Listening List"
      className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D6CEBE] pb-5">
        <div>
          <p className="font-mono text-xs text-[#57534E]">
            PERSONAL ARCHIVE LOG · SAVED LOCALLY
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
            My Reading &amp; Listening List
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-xs text-[#57534E] tabular-nums">
            <span>{completedEntries.length} completed</span>
            <span aria-hidden="true">·</span>
            <span>{inProgressEntries.length} in progress</span>
            <span aria-hidden="true">·</span>
            <span>{savedEntries.length} bookmarked</span>
          </div>
        </div>

        {trackedEntries.length > 0 && (
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="inline-flex items-center gap-2 rounded-sm border border-[#1C1917] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FBF9F5] transition-colors"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Reading List</span>
          </button>
        )}
      </div>

      {trackedEntries.length === 0 ? (
        <div className="mt-10 rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-10 text-center">
          <Bookmark className="mx-auto h-7 w-7 text-[#78716C]" aria-hidden="true" />
          <h2 className="mt-3 font-serif text-2xl font-semibold text-[#1C1917]">
            Your reading list is empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#57534E]">
            Select any book, novella, or audio drama on the timeline to bookmark it or record
            your reading and listening progress.
          </p>
          <button
            type="button"
            onClick={onGoToTimeline}
            className="mt-5 rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#991B1B] transition-colors"
          >
            Explore History Timeline
          </button>
        </div>
      ) : (
        <div className="mt-6 divide-y divide-[#E4DDD0] rounded-sm border border-[#D6CEBE] bg-[#FBF9F5]">
          {trackedEntries.map((entry) => {
            const st = statusMap[entry.id] ?? 'unread';
            const isSaved = bookmarkSet.has(entry.id);
            return (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-[#F7F4EE] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectEntry(entry)}
                  className="flex-1 text-left min-w-[240px]"
                >
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#57534E] tabular-nums">
                    <span className="font-medium text-[#1C1917]">{entry.imperialDateLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.publicationYear}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.series}</span>
                    {entry.hasAudiobook && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-[#7C2D12]">
                          <Headphones className="h-3 w-3" aria-hidden="true" />
                          <span>{entry.audioDuration ?? 'Audio'}</span>
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-[#1C1917]">
                    {entry.title}
                  </h3>
                  <p className="text-xs text-[#57534E]">by {entry.author}</p>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-sm border border-[#D6CEBE] bg-[#EBE6DF] p-0.5">
                    {(['unread', 'reading', 'completed'] as ReadingStatus[]).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onSetStatus(entry.id, opt)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-[2px] ${
                          st === opt
                            ? 'bg-[#1C1917] text-[#FBF9F5]'
                            : 'text-[#57534E] hover:text-[#1C1917]'
                        }`}
                      >
                        {opt === 'completed' && st === opt && (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>
                          {opt === 'unread'
                            ? 'Unread'
                            : opt === 'reading'
                            ? 'Reading'
                            : 'Completed'}
                        </span>
                      </button>
                    ))}
                  </div>

                  {isSaved && (
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(entry.id)}
                      aria-label={`Remove ${entry.title} from reading list`}
                      className="rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] p-1.5 text-[#57534E] hover:border-[#991B1B] hover:text-[#991B1B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
