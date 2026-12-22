import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { MenuItem } from '../shared/types.ts';
import { ProductCard } from './ProductCard.tsx';

interface HorizontalSubsectionRowProps {
  subsectionCode: string;
  subsectionName: string;
  items: MenuItem[];
  spacious?: boolean;
  theme?: 'light' | 'noir';
}

export const HorizontalSubsectionRow: React.FC<HorizontalSubsectionRowProps> = memo(({
  subsectionCode,
  subsectionName,
  items,
  spacious = false,
  theme = 'light',
}) => {
  const isNoir = theme === 'noir';
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) return;
    const el = scrollRef.current;
    if (!el) return;
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    const nextLeft = el.scrollLeft > 4;
    const nextRight = maxScrollLeft - el.scrollLeft > 4;
    setCanScrollLeft((prev) => (prev === nextLeft ? prev : nextLeft));
    setCanScrollRight((prev) => (prev === nextRight ? prev : nextRight));
  }, []);

  useEffect(() => {
    updateScrollButtons();
    const onResize = () => updateScrollButtons();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [items.length, updateScrollButtons]);

  const scrollByDirection = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: dir * distance, behavior: 'smooth' });
  };

  if (items.length === 0) return null;

  return (
    <section
      aria-label={`${subsectionCode}. ${subsectionName}`}
      className="menu-subsection-perf space-y-3"
    >
      {/* Row Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <span
            className={`text-xs font-mono font-semibold uppercase tracking-wider shrink-0 ${
              isNoir ? 'text-[#C8A45D]' : 'text-[#B99559]'
            }`}
          >
            {subsectionCode}.
          </span>
          <h3
            className={`font-display text-2xl sm:text-[26px] font-semibold truncate ${
              isNoir ? 'text-[#F5EFE4]' : 'text-[#171310]'
            }`}
          >
            {subsectionName}
          </h3>
          <span
            className={`text-xs tabular-nums shrink-0 ${
              isNoir ? 'text-[#9E9382]' : 'text-[#A99B8A]'
            }`}
          >
            · {items.length} {items.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Desktop-only Row Scroll Controls */}
        <div className="hidden md:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => scrollByDirection(-1)}
            disabled={!canScrollLeft}
            aria-label={`Scroll ${subsectionName} left`}
            className={`w-9 h-9 rounded-md border flex items-center justify-center transition-colors ${
              canScrollLeft
                ? isNoir
                  ? 'border-[#C8A45D]/50 text-[#E5D2A3] bg-[#14110E] hover:bg-[#1E1913] hover:border-[#C8A45D]'
                  : 'border-[#B99559] text-[#171310] bg-[#FFFDF9] hover:bg-[#EEE4D3]'
                : isNoir
                ? 'border-[#C8A45D]/15 text-[#9E9382]/35 bg-transparent cursor-not-allowed'
                : 'border-[#D9CBB6]/60 text-[#A99B8A]/50 bg-transparent cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByDirection(1)}
            disabled={!canScrollRight}
            aria-label={`Scroll ${subsectionName} right`}
            className={`w-9 h-9 rounded-md border flex items-center justify-center transition-colors ${
              canScrollRight
                ? isNoir
                  ? 'border-[#C8A45D]/50 text-[#E5D2A3] bg-[#14110E] hover:bg-[#1E1913] hover:border-[#C8A45D]'
                  : 'border-[#B99559] text-[#171310] bg-[#FFFDF9] hover:bg-[#EEE4D3]'
                : isNoir
                ? 'border-[#C8A45D]/15 text-[#9E9382]/35 bg-transparent cursor-not-allowed'
                : 'border-[#D9CBB6]/60 text-[#A99B8A]/50 bg-transparent cursor-not-allowed'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Independent Horizontal Scroll Container */}
      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={updateScrollButtons}
          tabIndex={0}
          role="region"
          aria-label={`${subsectionName} horizontal product list`}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              scrollByDirection(1);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              scrollByDirection(-1);
            }
          }}
          className={`menu-row-scroll flex items-stretch gap-3 sm:gap-4 overflow-x-auto pb-2.5 pt-1 px-0.5 focus-visible:outline-none focus-visible:ring-2 rounded-lg ${
            isNoir ? 'focus-visible:ring-[#C8A45D]' : 'focus-visible:ring-[#B99559]'
          }`}
        >
          {items.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              layout={spacious ? 'spacious' : 'compact'}
              theme={theme}
            />
          ))}
        </div>

        {/* Subtle visual cue indicating more items to the right on desktop */}
        {canScrollRight && (
          <div
            aria-hidden="true"
            className={`pointer-events-none hidden md:block absolute top-0 right-0 bottom-3 w-14 bg-gradient-to-l to-transparent ${
              isNoir ? 'from-[#0B0A08]' : 'from-[#F8F3E9]'
            }`}
          />
        )}
      </div>
    </section>
  );
});
HorizontalSubsectionRow.displayName = 'HorizontalSubsectionRow';
