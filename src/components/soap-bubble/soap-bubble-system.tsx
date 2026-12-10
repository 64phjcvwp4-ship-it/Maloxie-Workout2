'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type MutableRefObject,
  type RefObject,
} from 'react';
import type { SoapBubbleRenderer, SoapBubbleSettings } from './soap-bubble-renderer';
import { splitMaterial, useSoapBubble, type SoapBubbleMaterialProps } from './use-soap-bubble';
import './soap-bubble.css';

/**
 * Material the interface components start from: rainbow glass, with broad
 * oil bands, a narrow bevel and lighting that follows the
 * page's light or dark theme. The shared SoapBubbleMaterial and each component's own props
 * override it.
 */
export const soapBubbleSystemDefaults: Partial<SoapBubbleSettings> = {
  glass: 0.95,
  iridescence: 2,
  filmScale: 4.85,
  oilCoverage: 1,
  // Panels and bars keep a clear middle; buttons stay iridescent all over.
  oilEdge: 18,
  thickness: 480,
  drainage: 0.35,
  swirl: 0.5,
  refraction: 0.15,
  dispersion: 1,
  reflectivity: 1.3,
  mirage: 0.7,
  seeThrough: 0,
  seeThroughBend: 0.3,
  reach: 2,
  bevel: 14,
  environment: 'auto',
  wobble: 0.4,
};

type SurfaceTag = 'div' | 'section' | 'nav' | 'header' | 'footer' | 'aside' | 'button';

export type SoapBubbleSurfaceProps = HTMLAttributes<HTMLElement> &
  SoapBubbleMaterialProps & {
    /** Element to render. Defaults to div. */
    as?: SurfaceTag;
    /**
     * Wobble under the pointer. Defaults to false; panels are calm. A number
     * wobbles that fraction as much as a button.
     */
    interactive?: boolean | number;
    /** Change this value to replay the fluid's elastic rebound. */
    reboundKey?: string | number;
    /** Receives the surface's renderer, to hand its motion to another bubble. */
    rendererRef?: MutableRefObject<SoapBubbleRenderer | null>;
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
  };

/** A panel, bar or card made of the bubble material. Content sits on top. */
export const SoapBubbleSurface = forwardRef<HTMLElement, SoapBubbleSurfaceProps>(
  function SoapBubbleSurface(
    {
      as: Tag = 'div',
      interactive = false,
      reboundKey,
      rendererRef,
      className = '',
      style,
      children,
      ...props
    },
    ref,
  ) {
    const [material, rest] = splitMaterial(props);
    const host = useRef<HTMLElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    useImperativeHandle(ref, () => host.current!, []);
    const { ready, tuning, engine } = useSoapBubble({
      host,
      canvas,
      material,
      interactive: interactive !== false && interactive !== 0,
      defaults: { ...soapBubbleSystemDefaults, radius: 24 },
      adjust:
        typeof interactive === 'number'
          ? (t) => ({ wobble: t.wobble * interactive })
          : undefined,
    });
    useEffect(() => {
      if (!rendererRef) return;
      rendererRef.current = engine.current;
      return () => {
        rendererRef.current = null;
      };
    }, [rendererRef, engine]);
    const previousRebound = useRef(reboundKey);
    useEffect(() => {
      if (previousRebound.current !== reboundKey) {
        previousRebound.current = reboundKey;
        engine.current?.rebound();
      }
    }, [reboundKey, engine]);
    const Element = Tag as 'div';
    return (
      <Element
        {...(rest as HTMLAttributes<HTMLDivElement>)}
        ref={host as RefObject<HTMLDivElement>}
        data-soap-bubble=""
        data-soap-bubble-ready={ready || undefined}
        className={`soap-bubble-surface ${className}`.trim()}
        style={{ '--soap-bubble-radius': `${tuning.radius / 16}em`, ...style } as CSSProperties}
      >
        <canvas ref={canvas} className="soap-bubble-surface-canvas" aria-hidden="true" />
        {Tag === 'button' ? (
          <span className="soap-bubble-button-content">{children}</span>
        ) : (
          children
        )}
      </Element>
    );
  },
);

export type SoapBubbleButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  SoapBubbleMaterialProps &
  Pick<SoapBubbleSurfaceProps, 'reboundKey' | 'rendererRef'>;

/** A button sized by its content, pill-shaped unless radius says otherwise. */
export const SoapBubbleButton = forwardRef<HTMLButtonElement, SoapBubbleButtonProps>(
  function SoapBubbleButton({ className = '', type = 'button', radius = 9999, ...props }, ref) {
    return (
      <SoapBubbleSurface
        {...(props as SoapBubbleSurfaceProps)}
        ref={ref as RefObject<HTMLElement>}
        as="button"
        type={type}
        radius={radius}
        interactive
        className={`soap-bubble-button ${className}`.trim()}
      />
    );
  },
);

export type SoapBubbleIconButtonProps = SoapBubbleButtonProps & {
  /** Icon buttons have no text, so they need a name. */
  'aria-label': string;
};

/** A round button for one icon. It swells while pressed. */
export const SoapBubbleIconButton = forwardRef<HTMLButtonElement, SoapBubbleIconButtonProps>(
  function SoapBubbleIconButton({ className = '', ...props }, ref) {
    return (
      <SoapBubbleButton
        {...props}
        ref={ref}
        className={`soap-bubble-icon-button ${className}`.trim()}
      />
    );
  },
);
