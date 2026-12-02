import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface DatingGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DatingGuideModal: React.FC<DatingGuideModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dating-guide-title"
    >
      <div className="relative w-full max-w-2xl rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] p-6 shadow-xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#E4DDD0] pb-4">
          <div>
            <p className="font-mono text-xs text-[#57534E]">
              ARCHIVAL METHODOLOGY · CHRONOLOGY REFERENCE
            </p>
            <h2
              id="dating-guide-title"
              className="mt-1 font-serif text-2xl font-semibold text-[#1C1917] sm:text-3xl"
            >
              Reading the Imperial Calendar
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dating guide"
            className="rounded-sm border border-[#D6CEBE] p-1.5 text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#44403C]">
          <p>
            Imperial records date events using the Millennium and Year notation shown across the
            horizontal timeline. For example, <span className="font-mono text-[#1C1917]">M31.005</span>{' '}
            denotes Year 005 of the 31st Millennium (the outbreak of the Horus Heresy at Isstvan III),
            while <span className="font-mono text-[#1C1917]">M41.999</span> marks the closing year of
            the 41st Millennium and the Fall of Cadia.
          </p>

          <dl className="grid grid-cols-1 gap-3 border-y border-[#E4DDD0] py-4 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-xs font-medium text-[#854D0E]">M30.000 — M31.004</dt>
              <dd className="mt-0.5 text-xs text-[#44403C]">
                The Unification Wars, Great Crusade, and Primarch origin novels leading to Ullanor.
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs font-medium text-[#991B1B]">M31.005 — M31.014</dt>
              <dd className="mt-0.5 text-xs text-[#44403C]">
                The Horus Heresy civil war and the 55-day Siege of Terra.
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs font-medium text-[#1E3A8A]">M31.015 — M40.999</dt>
              <dd className="mt-0.5 text-xs text-[#44403C]">
                The Great Scouring, War of the Beast (M32), Black Legion founding, and Age of Apostasy.
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs font-medium text-[#7C2D12]">M41.000 — M42+</dt>
              <dd className="mt-0.5 text-xs text-[#44403C]">
                Inquisition chronicles, Sabbat Worlds Crusade, Armageddon, Fall of Cadia, and Era Indomitus.
              </dd>
            </div>
          </dl>

          <p className="text-xs text-[#57534E]">
            Switch between <strong>In-Universe (M30–M42)</strong> and{' '}
            <strong>Publication Year (1990–2024)</strong> in the toolbar to compare fictional
            chronology against Black Library’s real-world publishing history.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#991B1B] transition-colors"
          >
            Return to Timeline
          </button>
        </div>
      </div>
    </div>
  );
};
