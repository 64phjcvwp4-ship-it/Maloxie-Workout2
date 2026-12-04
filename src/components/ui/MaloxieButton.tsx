import React, { forwardRef } from 'react';
import {
  SoapBubbleButton,
  SoapBubbleIconButton,
  type SoapBubbleButtonProps,
  type SoapBubbleIconButtonProps,
} from '../soap-bubble';

export type MaloxieButtonVariant = 'primary' | 'secondary' | 'subtle';
export type MaloxieButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface MaloxieButtonProps extends Omit<SoapBubbleButtonProps, 'size'> {
  variant?: MaloxieButtonVariant;
  size?: MaloxieButtonSize;
}

const VARIANT_MATERIAL: Record<MaloxieButtonVariant, Partial<SoapBubbleButtonProps>> = {
  primary: {
    tint: '#e89b3c',
    opacity: 0.44,
    soapColor: '#f4b86a',
    soapHighlightColor: 'rgba(255, 228, 189, 0.72)',
    soapShadeColor: '#2a1a07',
    iridescence: 0.72,
    oilOpacity: 0.36,
    oilCoverage: 0.78,
    clearCenter: 0.35,
    reflectivity: 0.88,
    mirage: 0.38,
    dispersion: 0.45,
    floorLight: 0.55,
    swirl: 0.25,
    speed: 0.35,
    paused: true,
    seeThrough: 0,
    maxDpr: 1,
    bevel: 9,
    wobble: 0.22,
    environment: 'studio',
  },
  secondary: {
    tint: '#18181f',
    opacity: 0.56,
    soapColor: '#d4d4dc',
    soapHighlightColor: 'rgba(255, 255, 255, 0.42)',
    soapShadeColor: '#09090d',
    iridescence: 0.55,
    oilOpacity: 0.26,
    oilCoverage: 0.68,
    clearCenter: 0.45,
    reflectivity: 0.78,
    mirage: 0.32,
    dispersion: 0.38,
    floorLight: 0.45,
    swirl: 0.22,
    speed: 0.35,
    paused: true,
    seeThrough: 0,
    maxDpr: 1,
    bevel: 8.5,
    wobble: 0.18,
    environment: 'studio',
  },
  subtle: {
    tint: '#0d0d12',
    opacity: 0.22,
    soapColor: '#a1a1aa',
    soapHighlightColor: 'rgba(255, 255, 255, 0.28)',
    soapShadeColor: '#050507',
    iridescence: 0.38,
    oilOpacity: 0.18,
    oilCoverage: 0.55,
    clearCenter: 0.55,
    reflectivity: 0.62,
    mirage: 0.24,
    dispersion: 0.28,
    floorLight: 0.35,
    swirl: 0.18,
    speed: 0.35,
    paused: true,
    seeThrough: 0,
    maxDpr: 1,
    bevel: 7.5,
    wobble: 0.14,
    environment: 'studio',
  },
};

const SIZE_CLASSES: Record<MaloxieButtonSize, string> = {
  xs: '!min-h-[1.85rem] !px-3 !text-[11px] !font-medium',
  sm: '!min-h-[2.15rem] !px-3.5 !text-xs !font-medium',
  md: '!min-h-[2.4rem] !px-4 !text-xs !font-semibold',
  lg: '!min-h-[2.85rem] !px-6 !text-sm !font-semibold',
};

const VARIANT_TEXT_CLASSES: Record<MaloxieButtonVariant, string> = {
  primary: '!text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.55)]',
  secondary: '!text-[#F5F5F7]',
  subtle: '!text-zinc-300 hover:!text-white',
};

export const MaloxieButton = forwardRef<HTMLButtonElement, MaloxieButtonProps>(
  function MaloxieButton(
    {
      variant = 'secondary',
      size = 'md',
      className = '',
      type = 'button',
      children,
      ...props
    },
    ref,
  ) {
    const material = VARIANT_MATERIAL[variant];
    return (
      <SoapBubbleButton
        ref={ref}
        type={type}
        {...material}
        {...props}
        className={`${SIZE_CLASSES[size]} ${VARIANT_TEXT_CLASSES[variant]} whitespace-nowrap shrink-0 ${className}`.trim()}
      >
        {children}
      </SoapBubbleButton>
    );
  },
);

export interface MaloxieIconButtonProps extends SoapBubbleIconButtonProps {
  variant?: MaloxieButtonVariant;
}

export const MaloxieIconButton = forwardRef<HTMLButtonElement, MaloxieIconButtonProps>(
  function MaloxieIconButton({ variant = 'subtle', className = '', ...props }, ref) {
    const material = VARIANT_MATERIAL[variant];
    return (
      <SoapBubbleIconButton
        ref={ref}
        {...material}
        paused
        {...props}
        className={`!w-[2rem] !h-[2rem] !min-h-0 !text-zinc-400 hover:!text-white ${className}`.trim()}
      />
    );
  },
);
