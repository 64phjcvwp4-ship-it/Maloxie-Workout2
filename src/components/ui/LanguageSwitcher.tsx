import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckmarkCircle02Icon, Globe02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useLanguage } from '../../context/LanguageContext';
import { MaloxieButton } from './MaloxieButton';

interface LanguageSwitcherProps {
  size?: 'xs' | 'sm';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ size = 'xs' }) => {
  const { language, currentOption, languages, t, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const updateMenuPosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuWidth = 224;
    const clampedLeft = Math.min(
      Math.max(12, rect.right - menuWidth),
      Math.max(12, window.innerWidth - menuWidth - 12)
    );
    const maxTop = Math.max(12, window.innerHeight - 290);
    setMenuPos({
      top: Math.min(rect.bottom + 8, maxTop),
      left: clampedLeft,
    });
  };

  useEffect(() => {
    if (!open) return;
    updateMenuPosition();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };
    const onResize = () => updateMenuPosition();

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const menuPortal =
    open && menuPos && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={t.workspace.chooseLanguage}
            style={{ top: menuPos.top, left: menuPos.left }}
            className="fixed z-[120] w-56 rounded-2xl border border-[#261A66]/15 bg-[#FFFFFF] p-2 shadow-[0_22px_48px_-14px_rgba(38,26,102,0.28)]"
          >
            <p className="px-2.5 pt-1 pb-1.5 text-[10px] font-mono uppercase tracking-[0.12em] text-[#5B528C]">
              {t.workspace.chooseLanguage}
            </p>
            <div className="space-y-0.5">
              {languages.map((opt) => {
                const selected = opt.code === language;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={selected}
                    onClick={() => {
                      setLanguage(opt.code);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#EF5F18]/12 text-[#261A66] font-semibold'
                        : 'text-[#5B528C] hover:bg-[#F7F6FC] hover:text-[#261A66]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84608] w-6 shrink-0">
                        {opt.shortLabel}
                      </span>
                      <span className="truncate">{opt.nativeName}</span>
                    </span>
                    {selected && (
                      <HugeiconsIcon
                        icon={CheckmarkCircle02Icon}
                        size={14}
                        className="text-[#EF5F18] shrink-0"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={triggerRef} className="inline-flex shrink-0">
      <MaloxieButton
        variant="subtle"
        size={size}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t.workspace.languageLabel}: ${currentOption.nativeName}`}
        data-testid="language-switcher-btn"
        title={t.workspace.chooseLanguage}
        onClick={() => setOpen((prev) => !prev)}
      >
        <HugeiconsIcon icon={Globe02Icon} size={13} />
        <span className="font-mono">{currentOption.shortLabel}</span>
        <span className="hidden sm:inline font-normal text-[#5B528C]">
          · {currentOption.nativeName}
        </span>
      </MaloxieButton>
      {menuPortal}
    </div>
  );
};

export default LanguageSwitcher;
