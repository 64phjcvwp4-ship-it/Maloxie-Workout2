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
  const rafRef = useRef<number>(0);
  const posRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || (!enableSpotlight && !enableBorderGlow)) return;
    const rect = el.getBoundingClientRect();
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
    cardRef.current?.style.setProperty('--spot-op', '0');
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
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
      className={`relative overflow-hidden bg-[#121218]/88 border border-white/[0.065] shadow-[0_20px_44px_-18px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.065)] transition-colors duration-200 [contain:layout_style] ${
        onClick ? 'cursor-pointer hover:border-[#E89B3C]/35 hover:bg-[#16161e]/94' : ''
      } ${className}`}
    >
      {enableSpotlight && (
        <div
          aria-hidden="true"
          style={{
            opacity: 'var(--spot-op)',
            background: `radial-gradient(${spotlightRadius}px circle at var(--spot-x) var(--spot-y), rgba(232, 155, 60, 0.085), transparent 65%)`,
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
            background: `radial-gradient(${Math.round(spotlightRadius * 0.75)}px circle at var(--spot-x) var(--spot-y), rgba(232, 155, 60, 0.28), transparent 60%)`,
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
