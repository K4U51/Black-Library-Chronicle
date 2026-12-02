import React, { useState } from 'react';
import { Compass } from 'lucide-react';
import { IMPERIAL_ERAS } from '../data/eras';
import { EraId, TimelineAxis } from '../types/timeline';

interface ExhibitionHeroProps {
  focusedEraId: EraId;
  selectedEraFilter: EraId | 'all';
  axis: TimelineAxis;
  onJumpToEra: (eraId: EraId) => void;
  onFilterEra: (eraId: EraId | 'all') => void;
  eraWorkCounts: Record<EraId, number>;
  totalWorks: number;
}

export const ExhibitionHero: React.FC<ExhibitionHeroProps> = ({
  focusedEraId,
  selectedEraFilter,
  axis,
  onJumpToEra,
  onFilterEra,
  eraWorkCounts,
  totalWorks,
}) => {
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const era = IMPERIAL_ERAS.find((e) => e.id === focusedEraId) ?? IMPERIAL_ERAS[0];

  return (
    <section
      aria-label="Historical Era Overview"
      className="border-b border-[#D6CEBE] bg-[#F7F4EE]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-8">
          {/* Left Curatorial Column */}
          <div className="flex flex-col justify-between lg:col-span-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#57534E] tabular-nums">
                <span>ARCHIVE CHRONOLOGY</span>
                <span aria-hidden="true">·</span>
                <span>{era.romanNumeral}. {era.imperialSpan}</span>
                <span aria-hidden="true">·</span>
                <span>{totalWorks} CATALOGED EDITIONS</span>
              </div>

              <h1 className="mt-1.5 font-serif text-2xl font-semibold leading-tight tracking-tight text-[#1C1917] sm:text-3xl lg:text-[2.25rem] [text-wrap:balance]">
                {era.title}
              </h1>

              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#44403C]">
                {era.summary}
              </p>
            </div>

            {/* Era Quick-Jump & Filter Rail */}
            <div className="mt-3.5 pt-3 border-t border-[#E4DDD0]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-medium text-[#57534E]">
                  {axis === 'imperial'
                    ? 'Jump to Imperial Millennium Era'
                    : 'Filter by In-Universe Era'}
                </span>
                {selectedEraFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => onFilterEra('all')}
                    className="text-xs font-medium text-[#991B1B] hover:underline whitespace-nowrap shrink-0"
                  >
                    Show All Eras
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Era Selector">
                <button
                  type="button"
                  onClick={() => onFilterEra('all')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 ${
                    selectedEraFilter === 'all'
                      ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                      : 'border-[#D6CEBE] bg-[#FBF9F5] text-[#44403C] hover:border-[#928774] hover:text-[#1C1917]'
                  }`}
                >
                  All Eras ({totalWorks})
                </button>

                {IMPERIAL_ERAS.map((item) => {
                  const isFocused = focusedEraId === item.id;
                  const isFiltered = selectedEraFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onJumpToEra(item.id);
                      }}
                      className={`px-2.5 py-1 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                        isFiltered
                          ? 'border-[#991B1B] bg-[#991B1B] text-[#FBF9F5]'
                          : isFocused
                          ? 'border-[#1C1917] bg-[#EBE6DF] text-[#1C1917]'
                          : 'border-[#D6CEBE] bg-[#FBF9F5] text-[#44403C] hover:border-[#928774] hover:text-[#1C1917]'
                      }`}
                    >
                      {item.romanNumeral}. {item.imperialSpan.split(' ')[0]} ({eraWorkCounts[item.id] ?? 0})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Archival Plate */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <figure className="flex h-full flex-col justify-between">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-sm border border-[#D6CEBE] bg-[#EBE6DF]">
                {!imgError[era.id] ? (
                  <img
                    src={era.plateImage}
                    alt={era.plateCaption}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setImgError((prev) => ({ ...prev, [era.id]: true }))
                    }
                    className="h-full w-full object-cover transition-opacity duration-300"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EBE6DF] to-[#D6CEBE] p-6 text-center">
                    <Compass className="h-8 w-8 text-[#78716C]" aria-hidden="true" />
                    <span className="mt-2 font-serif text-lg font-medium text-[#292524]">
                      {era.title}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="mt-1.5 font-serif text-[11px] italic text-[#57534E] line-clamp-1">
                {era.plateCaption}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
};
