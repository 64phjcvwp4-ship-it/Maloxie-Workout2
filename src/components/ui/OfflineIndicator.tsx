import React from 'react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useLanguage } from '../../context/LanguageContext';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useLanguage();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-indicator"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl border border-[#EF5F18]/50 bg-[#FFFFFF]/96 px-3.5 py-2 text-xs font-medium text-[#261A66] shadow-[0_14px_32px_-10px_rgba(38,26,102,0.22)]"
    >
      <span className="h-2 w-2 rounded-full bg-[#EF5F18] animate-pulse shrink-0" />
      <span>{t.workspace.offlineBanner}</span>
    </div>
  );
};

export default OfflineIndicator;
