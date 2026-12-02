import React from 'react';
import { BookOpen } from 'lucide-react';
import { ViewTab } from '../types/timeline';

interface TopBarProps {
  activeView: ViewTab;
  onSelectView: (view: ViewTab) => void;
  onOpenGuide: () => void;
  readingListCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onSelectView,
  onOpenGuide,
  readingListCount,
}) => {
  const navItems: Array<{ id: ViewTab; label: string }> = [
    { id: 'timeline', label: 'Timeline' },
    { id: 'eras', label: 'Era Atlas' },
    { id: 'series', label: 'Series Index' },
    {
      id: 'reading-list',
      label: readingListCount > 0 ? `Reading List (${readingListCount})` : 'Reading List',
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#D6CEBE] bg-[#F7F4EE]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('timeline')}
          className="font-serif text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 hover:text-[#991B1B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#991B1B]"
        >
          Black Library Chronicle
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#991B1B] ${
                  isActive
                    ? 'text-[#1C1917] after:absolute after:inset-x-0 after:-bottom-[13px] after:h-[2px] after:bg-[#991B1B]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-2 rounded-sm border border-[#1C1917] bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FBF9F5] whitespace-nowrap shrink-0 transition-colors hover:bg-[#991B1B] hover:border-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#991B1B]"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dating Guide</span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile Navigation"
        className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-[#E4DDD0] px-4 py-2"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                isActive ? 'text-[#991B1B] underline underline-offset-4' : 'text-[#57534E]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
