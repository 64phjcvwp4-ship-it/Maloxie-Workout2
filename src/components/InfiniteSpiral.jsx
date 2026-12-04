'use client';

import { useEffect, useMemo, useRef } from 'react';
import './InfiniteSpiral.css';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const modulo = (value, divisor) => ((value % divisor) + divisor) % divisor;
const smoothstep = (min, max, value) => {
  const x = clamp((value - min) / (max - min || 1), 0, 1);
  return x * x * (3 - 2 * x);
};

const InfiniteSpiral = ({
  items = [],
  renderItem,
  speed = 0.55,
  direction = 'up',
  animationMode = 'auto',
  radius = 170,
  cardWidth = 100,
  cardHeight = 100,
  verticalSpacing = 60,
  perspective = 1000,
  cardsPerTurn = 7,
  rotation = 0,
  cardTilt = 0,
  cardRadius = 10,
  centerScale = 1.2,
  edgeFade = 0.3,
  edgeBlur = 6,
  pauseOnHover = true,
  imageFit = 'cover',
  grayscale = 0,
  className = ''
}) => {
  const rootRef = useRef(null);
  const cardRefs = useRef([]);
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const autoSpeedRef = useRef(0);
  const hoveredRef = useRef(false);
  const visibleRef = useRef(true);
  const draggingRef = useRef(false);
  const lastPointerYRef = useRef(0);
  const dragMovedRef = useRef(false);

  const normalizedItems = useMemo(
    () =>
      items.map((item, index) =>
        typeof item === 'string'
          ? { src: item, alt: `Spiral image ${index + 1}` }
          : { alt: `Spiral image ${index + 1}`, ...item }
      ),
    [items]
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root || normalizedItems.length === 0) return;

    let frameId = 0;
    let resizeFrameId = 0;
    let previousTime = performance.now();
    let bounds = root.getBoundingClientRect();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const scrollEnabled = animationMode === 'scroll' || animationMode === 'all';
    const scrollSpeedMultiplier = Math.max(speed, 0) / 0.55;
    let lastScrollY = window.scrollY;
    const lastZIndices = new Array(normalizedItems.length);
    const lastTransforms = new Array(normalizedItems.length);
    const lastOpacities = new Array(normalizedItems.length);
    const lastFilters = new Array(normalizedItems.length);
    const lastPointerEvents = new Array(normalizedItems.length);

    const wake = () => {
      if (!frameId && visibleRef.current && !document.hidden) {
        previousTime = performance.now();
        frameId = requestAnimationFrame(render);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      if (resizeFrameId) return;
      resizeFrameId = requestAnimationFrame(() => {
        resizeFrameId = 0;
        bounds = root.getBoundingClientRect();
        wake();
      });
    });
    resizeObserver.observe(root);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (visibleRef.current) wake();
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(root);

    const handleScroll = () => {
      const nextScrollY = window.scrollY;
      const scrollDelta = nextScrollY - lastScrollY;
      lastScrollY = nextScrollY;
      if (!scrollEnabled || !visibleRef.current || scrollDelta === 0) return;
      targetProgressRef.current += clamp(
        (scrollDelta * scrollSpeedMultiplier) / Math.max(verticalSpacing * 2, 1),
        -1.5,
        1.5
      );
      wake();
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    const onVisibility = () => {
      if (!document.hidden && visibleRef.current) wake();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const render = time => {
      frameId = 0;
      if (!visibleRef.current || document.hidden) return;
      const delta = Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;

      const autoEnabled = animationMode === 'auto' || animationMode === 'all';
      const motionPaused = draggingRef.current || (pauseOnHover && hoveredRef.current);
      const directionMultiplier = direction === 'down' ? -1 : 1;
      const desiredAutoSpeed =
        autoEnabled && visibleRef.current && !reducedMotion.matches && !motionPaused
          ? speed * directionMultiplier
          : 0;
      const speedBlend = 1 - Math.exp(-delta * 7);
      autoSpeedRef.current += (desiredAutoSpeed - autoSpeedRef.current) * speedBlend;
      targetProgressRef.current += autoSpeedRef.current * delta;

      const followBlend = 1 - Math.exp(-delta * (draggingRef.current ? 22 : 11));
      progressRef.current += (targetProgressRef.current - progressRef.current) * followBlend;

      const count = normalizedItems.length;
      const half = count / 2;
      const width = Math.max(bounds.width, 1);
      const height = Math.max(bounds.height, 1);
      const fit = Math.min(1, width / (cardWidth * 2.8), height / (cardHeight * 2.35));
      const responsiveRadius = Math.min(radius, Math.max(72, width * 0.36)) * fit;
      const fadeStart = clamp(1 - edgeFade, 0, 0.98);
      const turnSize = Math.max(cardsPerTurn, 1);
      const applyBlur = edgeBlur > 0.05;

      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        let offset = index - progressRef.current;
        offset = modulo(offset + half, count) - half;

        const edge = Math.min(Math.abs(offset) / Math.max(half, 1), 1);
        const opacity = 1 - smoothstep(fadeStart, 1, edge);
        const focus = 1 - Math.min(Math.abs(offset) / Math.max(turnSize * 0.65, 1), 1);
        const scale = (1 + (centerScale - 1) * focus) * fit;
        const angle = offset * (360 / turnSize) + rotation;
        const angleRadians = (angle * Math.PI) / 180;
        const x = Math.sin(angleRadians) * responsiveRadius;
        const z = Math.cos(angleRadians) * responsiveRadius;
        const depthScale = clamp(perspective / Math.max(perspective - z, 1), 0.72, 1.45);
        const visualScale = scale * depthScale;
        const depth = (z / Math.max(responsiveRadius, 1) + 1) / 2;

        const nextTransform = `translate3d(-50%, -50%, 0) translate3d(${x.toFixed(1)}px, ${(offset * verticalSpacing * fit).toFixed(1)}px, 0)${cardTilt ? ` rotateZ(${cardTilt}deg)` : ''} scale(${visualScale.toFixed(3)})`;
        if (lastTransforms[index] !== nextTransform) {
          lastTransforms[index] = nextTransform;
          card.style.transform = nextTransform;
        }
        const nextOpacity = opacity.toFixed(2);
        if (lastOpacities[index] !== nextOpacity) {
          lastOpacities[index] = nextOpacity;
          card.style.opacity = nextOpacity;
        }
        if (applyBlur) {
          const blur = edgeBlur * smoothstep(0.35, 1, edge);
          const nextFilter = blur > 0.08 ? `blur(${blur.toFixed(1)}px)` : 'none';
          if (lastFilters[index] !== nextFilter) {
            lastFilters[index] = nextFilter;
            card.style.filter = nextFilter;
          }
        }
        const nextZ = Math.round(depth * 1000) + index;
        if (lastZIndices[index] !== nextZ) {
          lastZIndices[index] = nextZ;
          card.style.zIndex = String(nextZ);
        }
        const nextPointer = opacity > 0.25 ? 'auto' : 'none';
        if (lastPointerEvents[index] !== nextPointer) {
          lastPointerEvents[index] = nextPointer;
          card.style.pointerEvents = nextPointer;
        }
      });

      const moving =
        desiredAutoSpeed !== 0 ||
        draggingRef.current ||
        Math.abs(autoSpeedRef.current) > 0.002 ||
        Math.abs(targetProgressRef.current - progressRef.current) > 0.0005;

      if (moving && visibleRef.current && !document.hidden) {
        frameId = requestAnimationFrame(render);
      }
    };

    root.__spiralWake = wake;
    frameId = requestAnimationFrame(render);

    return () => {
      delete root.__spiralWake;
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeFrameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [
    normalizedItems,
    speed,
    direction,
    animationMode,
    radius,
    perspective,
    cardWidth,
    cardHeight,
    verticalSpacing,
    cardsPerTurn,
    rotation,
    cardTilt,
    centerScale,
    edgeFade,
    edgeBlur,
    pauseOnHover
  ]);

  const rootStyle = {
    perspective: `${perspective}px`,
    '--infinite-spiral-card-width': `${cardWidth}px`,
    '--infinite-spiral-card-height': `${cardHeight}px`,
    '--infinite-spiral-card-radius': `${cardRadius}px`,
    cursor: animationMode === 'drag' || animationMode === 'all' ? 'grab' : 'default',
    touchAction: animationMode === 'drag' || animationMode === 'all' ? 'pan-x' : 'auto',
    userSelect: animationMode === 'drag' || animationMode === 'all' ? 'none' : 'auto'
  };

  const dragEnabled = animationMode === 'drag' || animationMode === 'all';

  const stopDragging = event => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    event.currentTarget.style.cursor = dragEnabled ? 'grab' : 'default';
  };

  return (
    <div
      ref={rootRef}
      className={`infinite-spiral ${className}`.trim()}
      style={rootStyle}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
        rootRef.current?.__spiralWake?.();
      }}
      onPointerDown={event => {
        if (!dragEnabled || event.button !== 0) return;
        draggingRef.current = true;
        dragMovedRef.current = false;
        lastPointerYRef.current = event.clientY;
        targetProgressRef.current = progressRef.current;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.style.cursor = 'grabbing';
        rootRef.current?.__spiralWake?.();
      }}
      onPointerMove={event => {
        if (!draggingRef.current) return;
        const pointerDelta = event.clientY - lastPointerYRef.current;
        lastPointerYRef.current = event.clientY;
        if (Math.abs(pointerDelta) > 0.5) dragMovedRef.current = true;
        targetProgressRef.current -= pointerDelta / Math.max(verticalSpacing, 1);
      }}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      onClickCapture={event => {
        if (!dragMovedRef.current) return;
        event.preventDefault();
        event.stopPropagation();
        dragMovedRef.current = false;
      }}
    >
      <div className="infinite-spiral__stage" role="list" aria-label="Infinite spiral charts">
        {normalizedItems.map((item, index) => {
          const Card = item.href ? 'a' : 'div';
          const customContent = renderItem ? renderItem(item, index) : item.content;
          const isInteractive = Boolean(item.href || item.onClick);
          return (
            <Card
              key={item.id ?? `${item.src ?? 'chart'}-${index}`}
              ref={node => {
                cardRefs.current[index] = node;
              }}
              className="infinite-spiral__item"
              data-interactive={isInteractive || undefined}
              style={{
                width: cardWidth,
                height: cardHeight,
                borderRadius: cardRadius,
                cursor: item.onClick ? 'pointer' : undefined,
              }}
              href={item.href}
              target={item.target}
              rel={item.target === '_blank' ? 'noreferrer' : undefined}
              onClick={item.onClick}
              onKeyDown={
                item.onClick
                  ? event => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        item.onClick();
                      }
                    }
                  : undefined
              }
              tabIndex={item.onClick && !item.href ? 0 : undefined}
              role="listitem"
              aria-label={item.label ?? item.alt}
            >
              {customContent ? (
                <div className="infinite-spiral__content">{customContent}</div>
              ) : (
                <img
                  className="infinite-spiral__image"
                  src={item.src}
                  alt={item.alt}
                  loading={index < 6 ? 'eager' : 'lazy'}
                  draggable={false}
                  style={{
                    width: cardWidth,
                    height: cardHeight,
                    maxWidth: 'none',
                    maxHeight: 'none',
                    objectFit: imageFit,
                    filter: `grayscale(${Math.min(1, Math.max(0, grayscale))})`
                  }}
                />
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default InfiniteSpiral;
