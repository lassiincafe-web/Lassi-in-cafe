import React, { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useCafe } from '../context/CafeContext.tsx';
import { CATEGORY_PHOTOS } from '../data/imageManifest.ts';
import { BUSINESS_INFO } from '../shared/menuData.ts';
import type { CategoryId, MenuItem } from '../shared/types.ts';
import { HorizontalSubsectionRow } from '../components/HorizontalSubsectionRow.tsx';
import { ProductCard } from '../components/ProductCard.tsx';

// Map common culinary spelling variants to authoritative menu terms without mutating displayed names
const SEARCH_SYNONYMS: Array<[string, string]> = [
  ['ferrero', 'ferrea ferraro'],
  ['ferrea', 'ferrero ferraro'],
  ['choco', 'chocho chocolate'],
  ['chocho', 'choco chocolate'],
  ['paratha', 'parota'],
  ['parota', 'paratha'],
  ['tortilla', 'tortil'],
  ['tortil', 'tortilla'],
  ['currant', 'current'],
  ['current', 'currant'],
  ['mosambi', 'musambi'],
  ['musambi', 'mosambi'],
  ['mocha', 'moka'],
  ['moka', 'mocha'],
  ['belgian', 'belgium'],
  ['belgium', 'belgian'],
  ['litchi', 'lychee'],
  ['lychee', 'litchi'],
  ['butter fruit', 'avocado'],
  ['avocado', 'butter fruit'],
];

function expandSearchTerms(query: string): string[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return [];
  const terms = new Set<string>([clean]);
  for (const [k, v] of SEARCH_SYNONYMS) {
    if (clean.includes(k)) {
      for (const alt of v.split(' ')) {
        terms.add(clean.replace(k, alt));
      }
    }
  }
  return Array.from(terms);
}

export const MenuPage: React.FC = () => {
  const {
    currentPath,
    categories,
    subsections,
    products,
    loadingCatalog,
    catalogError,
  } = useCafe();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('drinking-items');

  // Scroll to ?category=... if navigated from Home
  useEffect(() => {
    const queryString = currentPath.split('?')[1] ?? '';
    const params = new URLSearchParams(queryString);
    const catParam = params.get('category') as CategoryId | null;
    if (catParam && categories.some((c) => c.id === catParam)) {
      setActiveCategory(catParam);
      window.setTimeout(() => {
        const el = document.getElementById(`category-${catParam}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
    }
  }, [currentPath, categories]);

  const scrollToCategory = (categoryId: CategoryId) => {
    setActiveCategory(categoryId);
    const el = document.getElementById(`category-${categoryId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const sortedCategories = useMemo(
    () =>
      categories
        .filter((c) => c.active)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [categories],
  );

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  );
  const subsectionMap = useMemo(
    () => new Map(subsections.map((s) => [s.id, s])),
    [subsections],
  );

  const searchResults = useMemo(() => {
    const variants = expandSearchTerms(searchQuery);
    if (variants.length === 0) return [];
    return products.filter((item) => {
      const subName = subsectionMap.get(item.subsectionId)?.name.toLowerCase() ?? '';
      const catName = categoryMap.get(item.categoryId)?.displayName.toLowerCase() ?? '';
      const comboText = item.comboContents?.join(' ').toLowerCase() ?? '';
      const haystack = `${item.name.toLowerCase()} ${subName} ${catName} ${item.subGroup?.toLowerCase() ?? ''} ${comboText}`;
      return variants.some((term) => haystack.includes(term));
    });
  }, [searchQuery, products, subsectionMap, categoryMap]);

  const productsBySubsection = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const p of products) {
      const list = map.get(p.subsectionId) ?? [];
      list.push(p);
      map.set(p.subsectionId, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.displayOrder - b.displayOrder);
    }
    return map;
  }, [products]);

  const itemCountByCategory = useMemo(() => {
    const map = new Map<CategoryId, number>();
    for (const p of products) {
      map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
    }
    return map;
  }, [products]);

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="menu-noir-canvas min-h-screen text-[#F5EFE4] pb-24">
      {/* 7.1 Menu Introduction + All 4 Mains Visual Showcase */}
      <section className="border-b border-[#C8A45D]/25">
        <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs uppercase tracking-[0.22em] text-[#C8A45D] font-semibold">
                {BUSINESS_INFO.brandHeading}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5EFE4] [text-wrap:balance]">
                Explore Our Menu.
              </h1>
              <p className="text-sm sm:text-base text-[#CFC4B4] max-w-xl leading-relaxed">
                Browse all four curated chapters horizontally—from chilled lassis and Belgian cold
                coffees to gourmet pizzas, complete meal platters, and indulgent sundaes.
              </p>

              {/* 7.9 Responsive Search Input */}
              <div className="pt-2 max-w-lg">
                <label htmlFor="menu-search" className="sr-only">
                  Search menu items, categories, or subsections
                </label>
                <div className="relative flex items-center">
                  <Search
                    className="w-4 h-4 text-[#C8A45D] absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="menu-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search drinks, pizzas, combos, sundaes..."
                    className="w-full min-h-[46px] pl-10 pr-10 rounded-lg bg-[#14110E] border border-[#C8A45D]/35 text-sm text-[#F5EFE4] placeholder:text-[#9E9382] focus:outline-none focus:border-[#C8A45D] focus:ring-2 focus:ring-[#C8A45D]/25"
                  />
                  {isSearching && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear menu search"
                      className="absolute right-2.5 w-8 h-8 rounded flex items-center justify-center text-[#9E9382] hover:text-[#F5EFE4]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 4 Mains Luxury Picture Grid — Every Main Covered With Photo & Name */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-3">
                {sortedCategories.map((cat) => {
                  const photoSrc = cat.imageUrl || CATEGORY_PHOTOS[cat.id];
                  const itemTotal = itemCountByCategory.get(cat.id) ?? 0;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        if (isSearching) setSearchQuery('');
                        scrollToCategory(cat.id);
                      }}
                      className="group relative aspect-[16/10] rounded-xl overflow-hidden border border-[#C8A45D]/35 hover:border-[#C8A45D] text-left bg-[#14110E] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A45D]"
                    >
                      <img
                        src={photoSrc}
                        alt={`${cat.name} — Lassi n Café Chikmagalur`}
                        loading="eager"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover md:transition-transform md:duration-500 md:group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#0B0A08]/95 via-[#0B0A08]/45 to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-3.5">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#C8A45D] font-semibold">
                          Main {cat.code} · {itemTotal} Items
                        </p>
                        <p className="font-display text-base sm:text-lg font-semibold text-[#F5EFE4] leading-tight truncate">
                          {cat.name}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7.10 Sticky Category Navigator */}
      <nav
        aria-label="Menu Category Navigator"
        className="sticky top-[58px] md:top-[68px] z-30 bg-[#0B0A08] md:bg-[#0B0A08]/95 md:backdrop-blur-md border-b border-[#C8A45D]/25"
      >
        <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 lg:px-8 py-2 md:py-3">
          <div className="menu-row-scroll flex items-center gap-2 sm:gap-2.5 overflow-x-auto">
            {sortedCategories.map((cat) => {
              const isSelected = activeCategory === cat.id && !isSearching;
              const thumbSrc = cat.imageUrl || CATEGORY_PHOTOS[cat.id];
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    if (isSearching) setSearchQuery('');
                    scrollToCategory(cat.id);
                  }}
                  className={`pl-1.5 pr-3.5 py-1 min-h-[40px] md:min-h-[42px] rounded-md text-xs font-semibold uppercase tracking-[0.08em] border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 active:scale-[0.98] ${
                    isSelected
                      ? 'bg-[#C8A45D] text-[#0B0A08] border-[#C8A45D]'
                      : 'bg-[#14110E] text-[#E5D2A3] border-[#C8A45D]/25 hover:border-[#C8A45D]/65 hover:bg-[#1B1712]'
                  }`}
                >
                  <img
                    src={thumbSrc}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`w-6 h-6 md:w-7 md:h-7 rounded object-cover border shrink-0 ${
                      isSelected ? 'border-[#0B0A08]/35' : 'border-[#C8A45D]/35'
                    }`}
                  />
                  <span>
                    {cat.code}. {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12 sm:space-y-16">
        {catalogError && (
          <div
            role="alert"
            className="rounded-lg border border-[#C8A45D]/45 bg-[#14110E] px-4 py-3 text-sm text-[#E5D2A3]"
          >
            {catalogError}
          </div>
        )}

        {loadingCatalog && products.length === 0 ? (
          <div className="space-y-6" aria-label="Loading menu">
            <div className="h-8 w-56 bg-[#1B1712] rounded animate-pulse" />
            <div className="flex gap-4 overflow-hidden">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="w-[225px] h-64 rounded-xl bg-[#14110E] border border-[#C8A45D]/15 shrink-0 animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : isSearching ? (
          /* Search Results View */
          <section aria-label="Search Results" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C8A45D]/25 pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#C8A45D] font-semibold">
                  Menu Search
                </p>
                <h2 className="font-display text-3xl font-semibold text-[#F5EFE4]">
                  {searchResults.length}{' '}
                  {searchResults.length === 1 ? 'Match' : 'Matches'} for “{searchQuery.trim()}”
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 rounded-md border border-[#C8A45D]/50 text-xs font-semibold uppercase tracking-[0.1em] text-[#E5D2A3] hover:bg-[#1B1712]"
              >
                Clear Search
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div className="rounded-xl bg-[#14110E] border border-[#C8A45D]/25 p-10 text-center space-y-4">
                <h3 className="font-display text-2xl font-semibold text-[#F5EFE4]">
                  No Menu Items Matched
                </h3>
                <p className="text-sm text-[#CFC4B4] max-w-md mx-auto">
                  We couldn’t find any items matching “{searchQuery.trim()}”. Try searching for
                  Lassi, Cold Coffee, Burger, Pizza, Meal, Gudbud, or Cake.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-5 py-2.5 rounded-md bg-[#C8A45D] hover:bg-[#D6B779] text-[#0B0A08] text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
                >
                  Show Complete Menu
                </button>
              </div>
            ) : (
              <div className="menu-row-scroll flex items-stretch gap-4 overflow-x-auto pb-4">
                {searchResults.map((item) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    theme="noir"
                    layout={
                      item.categoryId === 'meal-combos' ||
                      item.categoryId === 'desserts-sweets'
                        ? 'spacious'
                        : 'compact'
                    }
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          /* 7.2 Four Major Categories in Exact Order with Independent Horizontal Subsection Rows */
          sortedCategories.map((category, categoryIdx) => {
            const catSubsections = subsections
              .filter((s) => s.categoryId === category.id)
              .sort((a, b) => a.displayOrder - b.displayOrder);
            const isSpaciousCategory =
              category.id === 'meal-combos' ||
              category.id === 'desserts-sweets';
            const catPhoto = category.imageUrl || CATEGORY_PHOTOS[category.id];
            const catItemCount = itemCountByCategory.get(category.id) ?? 0;

            return (
              <section
                key={category.id}
                id={`category-${category.id}`}
                className={`menu-category-perf scroll-mt-32 space-y-7 sm:space-y-8 ${
                  categoryIdx > 0 ? 'pt-6 border-t border-[#C8A45D]/15' : ''
                }`}
              >
                {/* Main Category Editorial Picture Banner */}
                <div className="rounded-xl bg-[#13110E] border border-[#C8A45D]/30 p-3.5 sm:p-5 flex flex-col md:flex-row md:items-center gap-4 sm:gap-5 md:shadow-[0_22px_50px_-24px_rgba(0,0,0,0.95)]">
                  <div className="relative w-full md:w-72 aspect-[16/10] rounded-lg overflow-hidden bg-[#0B0A08] border border-[#C8A45D]/35 shrink-0">
                    <img
                      src={catPhoto}
                      alt={`${category.name} — Lassi n Café Chikmagalur`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0B0A08]/95 via-[#0B0A08]/50 to-transparent"
                    />
                    <div className="absolute bottom-2.5 left-3 right-3">
                      <span className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#E5D2A3]">
                        {category.code}. {category.name}
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-xs uppercase tracking-[0.18em] text-[#C8A45D] font-semibold">
                        Main Section {category.code}
                      </p>
                      <span aria-hidden="true" className="text-[#C8A45D]/40">
                        ·
                      </span>
                      <p className="text-xs uppercase tracking-[0.12em] text-[#9E9382] font-medium tabular-nums">
                        {catSubsections.length}{' '}
                        {catSubsections.length === 1 ? 'Subsection' : 'Subsections'} ·{' '}
                        {catItemCount} Items
                      </p>
                    </div>
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5EFE4]">
                      {category.name}
                    </h2>
                    <p className="text-sm text-[#CFC4B4] max-w-2xl leading-relaxed">
                      {category.description}
                    </p>
                  </div>
                </div>

                {/* Independent Horizontal Subsection Rows */}
                <div className="space-y-9">
                  {catSubsections.map((sub) => {
                    const items = productsBySubsection.get(sub.id) ?? [];
                    return (
                      <HorizontalSubsectionRow
                        key={sub.id}
                        subsectionCode={sub.code}
                        subsectionName={sub.name}
                        items={items}
                        spacious={isSpaciousCategory}
                        theme="noir"
                      />
                    );
                  })}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
};
