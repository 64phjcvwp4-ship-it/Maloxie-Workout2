import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  CheckmarkCircle02Icon,
  CustomerSupportIcon,
  Mail01Icon,
} from '@hugeicons/core-free-icons';
import { useLanguage } from '../../context/LanguageContext';
import { MaloxieButton } from './MaloxieButton';

const SUPPORT_EMAIL = 'maloxieforge@gmail.com';

interface SupportContactButtonProps {
  size?: 'xs' | 'sm' | 'md';
  variant?: 'subtle' | 'secondary';
  showEmailInline?: boolean;
  className?: string;
}

export const SupportContactButton: React.FC<SupportContactButtonProps> = ({
  size = 'xs',
  variant = 'subtle',
  showEmailInline = false,
  className = '',
}) => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <MaloxieButton
        variant={variant}
        size={size}
        onClick={() => setOpen(true)}
        data-testid="support-contact-btn"
        className={className}
      >
        <HugeiconsIcon icon={CustomerSupportIcon} size={14} />
        <span>
          {showEmailInline
            ? `${t.workspace.supportButton} · ${SUPPORT_EMAIL}`
            : t.workspace.supportButton}
        </span>
      </MaloxieButton>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="maloxie-support-modal-title"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#181042]/45 backdrop-blur-sm p-4"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-3xl border border-[#261A66]/[0.14] bg-white p-6 shadow-2xl space-y-5 text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EF5F18]/12 text-[#C84608]">
                    <HugeiconsIcon icon={CustomerSupportIcon} size={20} />
                  </span>
                  <div>
                    <h2
                      id="maloxie-support-modal-title"
                      className="text-lg font-display font-bold text-[#261A66]"
                    >
                      {t.workspace.supportModalTitle}
                    </h2>
                  </div>
                </div>
                <MaloxieButton
                  variant="subtle"
                  size="xs"
                  onClick={() => setOpen(false)}
                >
                  {t.workspace.supportClose}
                </MaloxieButton>
              </div>

              <p className="text-sm text-[#5B528C] leading-relaxed">
                {t.workspace.supportModalDesc}
              </p>

              <div className="rounded-2xl border border-[#261A66]/[0.12] bg-[#F7F6FC] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <HugeiconsIcon
                    icon={Mail01Icon}
                    size={18}
                    className="text-[#EF5F18] shrink-0"
                  />
                  <span className="font-mono text-sm font-semibold text-[#261A66] select-all truncate">
                    {SUPPORT_EMAIL}
                  </span>
                </div>
                <MaloxieButton
                  variant="secondary"
                  size="xs"
                  onClick={() => void handleCopy()}
                >
                  {copied && <HugeiconsIcon icon={CheckmarkCircle02Icon} size={13} />}
                  <span>{copied ? t.workspace.supportCopied : t.workspace.supportCopyEmail}</span>
                </MaloxieButton>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <MaloxieButton
                  variant="subtle"
                  size="sm"
                  onClick={() => setOpen(false)}
                >
                  {t.workspace.supportClose}
                </MaloxieButton>
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=Maloxie%20Workout%20Support`}
                  className="inline-flex min-h-[2.4rem] items-center justify-center gap-2 rounded-full bg-[#EF5F18] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D95010] transition-colors whitespace-nowrap shrink-0"
                >
                  <HugeiconsIcon icon={Mail01Icon} size={14} />
                  <span>{t.workspace.supportEmailAction}</span>
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default SupportContactButton;
