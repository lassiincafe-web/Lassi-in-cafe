import React, { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useCafe } from '../context/CafeContext.tsx';

export const Navbar: React.FC = () => {
  const { currentPath, navigate, cartTotals, setCartOpen } = useCafe();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const cleanPath = currentPath.split('?')[0];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Menu & Order', path: '/menu' },
    { label: 'About Us & Visit Us', path: '/about' },
  ];

  const handleNavClick = (path: string) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 border-b ${
        scrolled
          ? 'bg-[#171310] md:bg-[#171310]/95 md:backdrop-blur-md border-[#D6B779]/25 md:shadow-lg'
          : 'bg-[#171310] border-[#D6B779]/15'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 lg:px-8 h-[58px] md:h-[68px] flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand wordmark (single text element) */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('/');
          }}
          className="font-display text-2xl sm:text-[26px] font-semibold tracking-wide text-[#F8F3E9] hover:text-[#D6B779] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B779] rounded"
        >
          Lassi n Café
        </a>

        {/* Zone 2: Primary navigation links (desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8"
        >
          {navLinks.map((link) => {
            const isActive =
              link.path === '/'
                ? cleanPath === '/'
                : cleanPath.startsWith(link.path);
            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.path);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B779] rounded ${
                  isActive
                    ? 'text-[#D6B779]'
                    : 'text-[#EEE4D3]/85 hover:text-[#F8F3E9]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#D6B779]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (+ compact mobile trigger) */}
        <div className="flex items-center gap-3 shrink-0">
          {cartTotals.totalUnits > 0 && (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart with ${cartTotals.totalUnits} items`}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-md border border-[#D6B779]/35 text-[#E7D4A7] hover:bg-[#241912] transition-colors text-xs font-medium whitespace-nowrap shrink-0 tabular-nums"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{cartTotals.totalUnits}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNavClick('/menu')}
            className="hidden md:inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-[#D6B779] text-[#171310] hover:bg-[#E7D4A7] font-semibold text-xs uppercase tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7D4A7]"
          >
            Order Now
          </button>

          {/* Mobile order & menu access */}
          <button
            type="button"
            onClick={() =>
              cartTotals.totalUnits > 0 ? setCartOpen(true) : handleNavClick('/menu')
            }
            className="md:hidden inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-md bg-[#D6B779] text-[#171310] font-semibold text-xs uppercase tracking-[0.08em] whitespace-nowrap shrink-0"
          >
            {cartTotals.totalUnits > 0 ? (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span className="tabular-nums">Cart ({cartTotals.totalUnits})</span>
              </>
            ) : (
              <span>Order Now</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#D6B779]/30 text-[#F8F3E9] hover:bg-[#241912] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#171310] border-t border-[#D6B779]/20 px-4 py-4 space-y-2">
          {navLinks.map((link) => {
            const isActive =
              link.path === '/'
                ? cleanPath === '/'
                : cleanPath.startsWith(link.path);
            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.path);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center justify-between min-h-[44px] px-3 rounded-md text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-[#241912] text-[#D6B779]'
                    : 'text-[#F8F3E9] hover:bg-[#241912]'
                }`}
              >
                <span>{link.label}</span>
              </a>
            );
          })}
          <div className="pt-2 border-t border-[#D6B779]/15 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleNavClick('/menu')}
              className="flex-1 min-h-[44px] rounded-md bg-[#D6B779] text-[#171310] font-semibold text-sm uppercase tracking-[0.1em]"
            >
              Order Now
            </button>
            {cartTotals.totalUnits > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setCartOpen(true);
                }}
                className="min-h-[44px] px-4 rounded-md border border-[#D6B779]/40 text-[#E7D4A7] text-sm font-medium tabular-nums"
              >
                Cart ({cartTotals.totalUnits})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
