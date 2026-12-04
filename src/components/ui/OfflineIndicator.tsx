import React from 'react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-indicator"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl border border-[#E89B3C]/45 bg-[#16120B]/96 px-3.5 py-2 text-xs font-medium text-[#F4B86A] shadow-xl"
    >
      <span className="h-2 w-2 rounded-full bg-[#F4B86A] animate-pulse shrink-0" />
      <span>Offline Mode — Cached studio &amp; local sync queue active</span>
    </div>
  );
};

export default OfflineIndicator;
