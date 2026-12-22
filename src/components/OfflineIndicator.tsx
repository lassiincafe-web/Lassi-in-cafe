import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-3 sm:left-6 z-40 inline-flex items-center gap-2 rounded-lg bg-[#171310] border border-[#D6B779]/50 px-3 py-1.5 text-xs font-medium text-[#E7D4A7] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#D6B779]" />
      <span>Offline Mode — Cached menu ready</span>
    </div>
  );
};
