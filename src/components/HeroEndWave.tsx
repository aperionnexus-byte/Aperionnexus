import { useEffect, useRef } from 'react';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function cubicBezier(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const u = 1 - t;
  return (
    u * u * u * p0 +
    3 * u * u * t * p1 +
    3 * t * t * u * p2 +
    t * t * t * p3
  );
}

/**
 * Builds a smooth 72-segment symmetric S-curve polygon clip-path in percentage space
 * so the actual .paper-grid background extends seamlessly into the rising curved crest.
 */
function buildWavePolygon(peakPct: number, shoulderPct: number, bellWidth: number): string {
  const cx = 50;
  const cp1x = cx * (1 - bellWidth * 0.68);
  const cp2x = cx * (1 - bellWidth * 0.30);
  const cp3x = 100 - cp2x;
  const cp4x = 100 - cp1x;

  const steps = 36;
  const points: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = cubicBezier(0, cp1x, cp2x, cx, t);
    const y = cubicBezier(shoulderPct, shoulderPct, peakPct, peakPct, t);
    points.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = cubicBezier(cx, cp3x, cp4x, 100, t);
    const y = cubicBezier(peakPct, peakPct, shoulderPct, shoulderPct, t);
    points.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }

  points.push('100% 100%', '0% 100%');
  return `polygon(${points.join(', ')})`;
}

export function HeroEndWave() {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const waveSheetRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const anchor = anchorRef.current;
    const sheet = waveSheetRef.current;
    if (!anchor || !sheet) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      sheet.style.clipPath = 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)';
      return;
    }

    let rafId = 0;
    let currentP = 0;
    let targetP = 0;
    let velocityBoost = 0;
    let lastScrollY = window.scrollY;

    const computeProgress = () => {
      const vh = window.innerHeight || 800;
      const enterOffset = Math.min(200, vh * 0.24);
      const rect = anchor.getBoundingClientRect();
      return clamp01((vh + enterOffset - rect.top) / (vh + enterOffset));
    };

    const applyShape = (p: number, extraLift: number) => {
      let amplitude = 1;
      if (p > 0.35 && p <= 0.78) {
        const t = easeInOutCubic((p - 0.35) / 0.43);
        amplitude = 1 - t * 0.42;
      } else if (p > 0.78) {
        const t = easeInOutCubic((p - 0.78) / 0.22);
        amplitude = 0.58 * (1 - t);
      }

      const widenT = easeInOutCubic(p / 0.85);
      const bellWidth = 0.56 + widenT * 0.48;

      const archSpanPct = Math.min(96, Math.max(0, amplitude * 88 + extraLift * amplitude));
      const shoulderDropPct = amplitude * 2;
      const shoulderPct = 100 - shoulderDropPct;
      const peakPct = Math.max(2, shoulderPct - archSpanPct);

      sheet.style.clipPath = buildWavePolygon(peakPct, shoulderPct, bellWidth);
    };

    const tick = () => {
      const diff = targetP - currentP;
      currentP += diff * 0.28;
      velocityBoost *= 0.86;

      applyShape(currentP, velocityBoost);

      if (Math.abs(diff) > 0.0005 || Math.abs(velocityBoost) > 0.15) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentP = targetP;
        velocityBoost = 0;
        applyShape(currentP, 0);
        rafId = 0;
      }
    };

    const onScroll = () => {
      const nextY = window.scrollY;
      const dy = nextY - lastScrollY;
      lastScrollY = nextY;

      targetP = computeProgress();
      velocityBoost = Math.max(-7, Math.min(9, velocityBoost + dy * 0.07));

      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      targetP = computeProgress();
      currentP = targetP;
      applyShape(currentP, 0);
    };

    targetP = computeProgress();
    currentP = targetP;
    applyShape(currentP, 0);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      ref={anchorRef}
      aria-hidden="true"
      className="pointer-events-none relative w-full h-0 z-10 select-none"
      style={{
        filter: 'drop-shadow(0 -12px 26px rgba(14, 14, 16, 0.22))',
      }}
    >
      {/* Height is an exact multiple of the 48px paper-grid cell (+1px bottom overlap) so grid lines align seamlessly */}
      <div
        ref={waveSheetRef}
        className="absolute inset-x-0 -top-[144px] h-[145px] md:-top-[192px] md:h-[193px] bg-light-surface paper-grid will-change-[clip-path]"
        style={{
          clipPath: buildWavePolygon(12, 98, 0.56),
        }}
      />
    </div>
  );
}
