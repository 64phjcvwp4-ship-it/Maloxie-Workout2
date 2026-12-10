import React, { useEffect, useRef, type ReactNode } from 'react';

export interface MagicBentoCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  enableBorderGlow?: boolean;
  enableSpotlight?: boolean;
  spotlightRadius?: number;
  radius?: number;
}

export const MagicBentoCard: React.FC<MagicBentoCardProps> = ({
  children,
  className = '',
  onClick,
  enableBorderGlow = true,
  enableSpotlight = true,
  spotlightRadius = 300,
  radius = 28,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);
  const posRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const invalidate = () => {
      rectRef.current = null;
    };
    window.addEventListener('scroll', invalidate, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('scroll', invalidate);
      window.removeEventListener('resize', invalidate);
    };
  }, []);

  const handleEnter = () => {
    if (cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
  };

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || (!enableSpotlight && !enableBorderGlow)) return;
    const rect = rectRef.current ?? (rectRef.current = el.getBoundingClientRect());
    posRef.current.x = e.clientX - rect.left;
    posRef.current.y = e.clientY - rect.top;
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        const target = cardRef.current;
        if (!target) return;
        target.style.setProperty('--spot-x', `${posRef.current.x}px`);
        target.style.setProperty('--spot-y', `${posRef.current.y}px`);
        target.style.setProperty('--spot-op', '1');
      });
    }
  };

  const handleLeave = () => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    rectRef.current = null;
    cardRef.current?.style.setProperty('--spot-op', '0');
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={
        {
          borderRadius: `${radius}px`,
          '--spot-x': '50%',
          '--spot-y': '50%',
          '--spot-op': '0',
        } as React.CSSProperties
      }
      className={`relative overflow-hidden bg-[#FFFFFF]/95 border border-[#261A66]/[0.12] shadow-[0_18px_40px_-18px_rgba(38,26,102,0.14),inset_0_1px_0_0_rgba(255,255,255,0.95)] transition-colors duration-200 [contain:layout_style] ${
        onClick ? 'cursor-pointer hover:border-[#EF5F18]/50 hover:bg-[#FAF9FE]' : ''
      } ${className}`}
    >
      {enableSpotlight && (
        <div
          aria-hidden="true"
          style={{
            opacity: 'var(--spot-op)',
            background: `radial-gradient(${spotlightRadius}px circle at var(--spot-x) var(--spot-y), rgba(38, 26, 102, 0.045), transparent 65%)`,
          }}
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-200"
        />
      )}
      {enableBorderGlow && (
        <div
          aria-hidden="true"
          style={{
            opacity: 'var(--spot-op)',
            borderRadius: `${radius}px`,
            background: `radial-gradient(${Math.round(spotlightRadius * 0.75)}px circle at var(--spot-x) var(--spot-y), rgba(239, 95, 24, 0.55), transparent 60%)`,
            WebkitMask:
              'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            padding: '1px',
          }}
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
        />
      )}
      <div className="relative z-20 h-full">{children}</div>
    </div>
  );
};

export interface MagicBentoProps {
  children: ReactNode;
  gap?: number;
  className?: string;
}

export const MagicBento: React.FC<MagicBentoProps> = ({
  children,
  gap = 14,
  className = '',
}) => {
  return (
    <div
      style={{ gap: `${gap}px` }}
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 ${className}`}
    >
      {children}
    </div>
  );
};

export default MagicBento;
