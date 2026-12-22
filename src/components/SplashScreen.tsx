import React, { useEffect, useState } from 'react';

const SPLASH_SESSION_KEY = 'lnc_splash_shown_v1';

export const SplashScreen: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) return;

    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // Ignore storage failures
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fadeDelay = reducedMotion ? 250 : 950;
    const removeDelay = reducedMotion ? 300 : 1250;

    const fadeTimer = window.setTimeout(() => setFading(true), fadeDelay);
    const hideTimer = window.setTimeout(() => setVisible(false), removeDelay);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Loading Lassi In Cafe"
      className={`fixed inset-0 z-[100] bg-[#171310] text-[#F8F3E9] flex flex-col items-center justify-center px-6 text-center transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center space-y-5">
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border border-[#D6B779]/45 shadow-2xl bg-[#171310]">
          <img
            src="/logo-splash.png"
            alt="Lassi In Cafe Logo"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-1.5">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-wide text-[#F8F3E9]">
            Lassi In Cafe
          </h1>
          <p className="text-xs uppercase tracking-[0.26em] text-[#D6B779] font-medium">
            Chikmagalur
          </p>
        </div>
      </div>
    </div>
  );
};
