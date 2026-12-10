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

const SHARED_BUBBLE_FINISH: Partial<SoapBubbleButtonProps> = {
  filmScale: 3.4,
  thickness: 495,
  drainage: 0.42,
  swirl: 0.42,
  speed: 0.42,
  paused: true,
  seeThrough: 0,
  maxDpr: 1.5,
  glass: 0.92,
  refraction: 0.16,
  windowLight: true,
  windowStyle: 'edge',
  windowLength: 1.0,
  windowMargin: 0.88,
  windowWidth: 0.86,
  windowIntensity: 0.78,
  windowTwin: true,
  glintShape: 'dot',
  glintSize: 0.88,
  glintIntensity: 0.68,
  keyLight: true,
  bottomShade: true,
  tilt: 1.05,
  environment: 'studio',
};

const VARIANT_MATERIAL: Record<MaloxieButtonVariant, Partial<SoapBubbleButtonProps>> = {
  primary: {
    ...SHARED_BUBBLE_FINISH,
    tint: '#ef5f18',
    opacity: 0.84,
    soapColor: '#ff7a33',
    soapHighlightColor: 'rgba(255, 241, 232, 0.94)',
    soapShadeColor: '#a83703',
    iridescence: 0.95,
    oilOpacity: 0.44,
    oilCoverage: 0.86,
    clearCenter: 0.28,
    reflectivity: 1.2,
    mirage: 0.46,
    dispersion: 0.62,
    floorLight: 0.78,
    bevel: 11.5,
    wobble: 0.36,
  },
  secondary: {
    ...SHARED_BUBBLE_FINISH,
    tint: '#261a66',
    opacity: 0.88,
    soapColor: '#4834b5',
    soapHighlightColor: 'rgba(244, 240, 255, 0.86)',
    soapShadeColor: '#130b3b',
    iridescence: 0.82,
    oilOpacity: 0.38,
    oilCoverage: 0.8,
    clearCenter: 0.34,
    reflectivity: 1.1,
    mirage: 0.42,
    dispersion: 0.54,
    floorLight: 0.68,
    bevel: 11,
    wobble: 0.32,
  },
  subtle: {
    ...SHARED_BUBBLE_FINISH,
    tint: '#ffffff',
    opacity: 0.76,
    soapColor: '#ede9fc',
    soapHighlightColor: 'rgba(255, 255, 255, 0.98)',
    soapShadeColor: '#c8bff0',
    iridescence: 0.68,
    oilOpacity: 0.3,
    oilCoverage: 0.72,
    clearCenter: 0.44,
    reflectivity: 0.98,
    mirage: 0.32,
    dispersion: 0.4,
    floorLight: 0.88,
    bevel: 10,
    wobble: 0.28,
  },
};

const SIZE_CLASSES: Record<MaloxieButtonSize, string> = {
  xs: '!min-h-[1.95rem] !px-3.5 !text-[11px] !font-semibold tracking-[-0.01em]',
  sm: '!min-h-[2.25rem] !px-4 !text-xs !font-semibold tracking-[-0.01em]',
  md: '!min-h-[2.55rem] !px-4.5 !text-[13px] !font-semibold tracking-[-0.01em]',
  lg: '!min-h-[2.95rem] !px-6.5 !text-sm !font-semibold tracking-[-0.01em]',
};

const VARIANT_TEXT_CLASSES: Record<MaloxieButtonVariant, string> = {
  primary: '!text-white [text-shadow:0_1px_2px_rgba(92,28,2,0.42)]',
  secondary: '!text-white [text-shadow:0_1px_2px_rgba(14,8,48,0.45)]',
  subtle: '!text-[#261A66] hover:!text-[#160E42]',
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
        {...props}
        className={`!w-[2.15rem] !h-[2.15rem] !min-h-0 !text-[#4B4182] hover:!text-[#261A66] ${className}`.trim()}
      />
    );
  },
);
