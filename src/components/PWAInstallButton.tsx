import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Hide button automatically once installed or opened in standalone app mode
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[46px] rounded-md bg-[#171310]/95 text-[#E7D4A7] border border-[#D6B779]/65 hover:bg-[#241912] hover:border-[#E7D4A7] font-semibold text-xs uppercase tracking-[0.12em] transition-colors whitespace-nowrap"
      >
        <Download className="w-4 h-4 text-[#D6B779]" />
        <span>Install Our App</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171310]/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Install Lassi In Cafe App"
        >
          <div className="w-full max-w-sm rounded-xl bg-[#171310] text-[#F8F3E9] border border-[#D6B779]/40 p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Lassi In Cafe"
                  className="w-11 h-11 rounded-lg border border-[#D6B779]/35"
                />
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#F8F3E9]">
                    Lassi In Cafe
                  </h3>
                  <p className="text-xs text-[#D6B779]">Install App on Your Device</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install instructions"
                className="p-1.5 rounded-md text-[#EEE4D3]/70 hover:text-[#F8F3E9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="text-sm text-[#EEE4D3]/90 space-y-2 leading-relaxed">
                <p>Add Lassi In Cafe to your Home Screen:</p>
                <p className="flex items-center gap-1.5 text-xs text-[#E7D4A7]">
                  <span>1. Tap the</span>
                  <Share className="w-3.5 h-3.5 text-[#D6B779]" />
                  <strong>Share</strong>
                  <span>button in Safari.</span>
                </p>
                <p className="text-xs text-[#E7D4A7]">
                  2. Scroll down and tap <strong>Add to Home Screen</strong>.
                </p>
              </div>
            ) : (
              <div className="text-sm text-[#EEE4D3]/90 space-y-2 leading-relaxed">
                <p>Install Lassi In Cafe from your browser menu:</p>
                <p className="text-xs text-[#E7D4A7]">
                  1. Open your browser menu (<strong>⋮</strong> or address bar install icon).
                </p>
                <p className="text-xs text-[#E7D4A7]">
                  2. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full min-h-[44px] rounded-md bg-[#D6B779] text-[#171310] hover:bg-[#E7D4A7] font-semibold text-xs uppercase tracking-[0.12em] transition-colors"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
