import React from 'react';
import { ArrowRight } from 'lucide-react';
import { IMPERIAL_ERAS } from '../data/eras';
import { EraId, TimelineEntry } from '../types/timeline';

interface EraAtlasViewProps {
  entries: TimelineEntry[];
  onExploreEraOnTimeline: (eraId: EraId) => void;
}

export const EraAtlasView: React.FC<EraAtlasViewProps> = ({
  entries,
  onExploreEraOnTimeline,
}) => {
  return (
    <section
      aria-label="Imperial Era Atlas"
      className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="border-b border-[#D6CEBE] pb-5">
        <p className="font-mono text-xs text-[#57534E]">
          HISTORICAL EPOCHS · M30.000 — M42.105
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
          Atlas of the Five Imperial Eras
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#44403C]">
          Twelve millennia of galactic history arranged into five foundational epochs—from the
          Unification of Terra to the Indomitus Crusade.
        </p>
      </div>

      <div className="mt-8 space-y-10">
        {IMPERIAL_ERAS.map((era) => {
          const eraWorks = entries.filter((e) => e.eraId === era.id);
          const audioWorks = eraWorks.filter((e) => e.hasAudiobook).length;

          return (
            <article
              key={era.id}
              className="grid grid-cols-1 items-stretch gap-6 rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-6 lg:grid-cols-12 lg:gap-8"
            >
              <div className="lg:col-span-5">
                <figure className="flex h-full flex-col justify-between">
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-sm border border-[#D6CEBE] bg-[#EBE6DF]">
                    <img
                      src={era.plateImage}
                      alt={era.plateCaption}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <figcaption className="mt-2 font-serif text-xs italic text-[#57534E]">
                    {era.plateCaption}
                  </figcaption>
                </figure>
              </div>

              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#57534E] tabular-nums">
                    <span style={{ color: era.accentHex }} className="font-medium">
                      EPOCH {era.romanNumeral}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{era.imperialSpan}</span>
                    <span aria-hidden="true">·</span>
                    <span>{eraWorks.length} works</span>
                    <span aria-hidden="true">·</span>
                    <span>{audioWorks} audio editions</span>
                  </div>

                  <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#1C1917] sm:text-3xl">
                    {era.title}
                  </h2>
                  <p className="mt-0.5 text-sm font-medium text-[#57534E]">{era.subtitle}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#292524]">{era.summary}</p>

                  <div className="mt-4 border-t border-[#E4DDD0] pt-3">
                    <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#78716C]">
                      Key Historical Milestones
                    </h3>
                    <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {era.keyMilestones.map((ms) => (
                        <li
                          key={ms.label}
                          className="rounded-sm border border-[#E4DDD0] bg-[#F7F4EE] px-3 py-2"
                        >
                          <div className="font-mono text-[11px] text-[#991B1B] tabular-nums">
                            {ms.dateLabel}
                          </div>
                          <div className="mt-0.5 text-xs font-medium text-[#1C1917]">
                            {ms.label}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onExploreEraOnTimeline(era.id)}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#991B1B] transition-colors"
                  >
                    <span>Explore {era.romanNumeral}. {era.imperialSpan.split(' ')[0]} on Timeline</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
