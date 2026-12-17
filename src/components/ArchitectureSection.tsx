import { useEffect, useRef } from 'react';

interface BentoCell {
  row: number;
  col: number;
  label?: string;
  highlighted?: boolean;
  isLandingSlot?: boolean;
}

const DESIGN_TILES: BentoCell[] = [
  { row: 1, col: 1 },
  { row: 1, col: 2 },
  { row: 1, col: 3, label: 'UI/UX DESIGN', highlighted: true },
  { row: 1, col: 4 },
  { row: 1, col: 5 },
  { row: 1, col: 6, label: 'BRAND STRATEGY', highlighted: true },

  { row: 2, col: 1 },
  { row: 2, col: 2, label: 'WEBSITES', highlighted: true },
  // cols 3-4 hold the centered "Design" wordmark
  { row: 2, col: 5, label: 'HEADLESS UI', highlighted: true },
  { row: 2, col: 6 },

  { row: 3, col: 1, label: 'DESIGN SYSTEM', highlighted: true },
  { row: 3, col: 2 },
  { row: 3, col: 3, label: 'MOBILE APP', highlighted: true },
  { row: 3, col: 4 },
  { row: 3, col: 5 },
  { row: 3, col: 6, label: 'CONVERSION UX', highlighted: true },
];

const DEV_TILES: BentoCell[] = [
  { row: 1, col: 1, label: 'REACT 19', highlighted: true },
  { row: 1, col: 2 },
  { row: 1, col: 3, isLandingSlot: true },
  { row: 1, col: 4, label: 'CORE WEB VITALS', highlighted: true },
  { row: 1, col: 5 },
  { row: 1, col: 6 },

  { row: 2, col: 1 },
  { row: 2, col: 2, label: 'HEADLESS SHOPIFY', highlighted: true },
  // cols 3-4 hold the centered "Development" wordmark
  { row: 2, col: 5 },
  { row: 2, col: 6, label: 'MOBILE APPS', highlighted: true },

  { row: 3, col: 1, label: 'SEO & CRO', highlighted: true },
  { row: 3, col: 2 },
  { row: 3, col: 3, label: 'META ADS API', highlighted: true },
  { row: 3, col: 4 },
  { row: 3, col: 5, label: 'NEXT.JS', highlighted: true },
  { row: 3, col: 6 },
];

function StarburstMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M16 4v24M4 16h24M7.5 7.5l17 17M24.5 7.5l-17 17" />
    </svg>
  );
}

function CodeFrameMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 10L5 16l6 6" />
      <path d="M21 10l6 6-6 6" />
      <path d="M18.5 7.5l-5 17" />
    </svg>
  );
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

interface AnchorPoint {
  x: number;
  y: number;
}

export function ArchitectureSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Exact inline & grid anchor slots measured once on mount/resize (zero layout thrash in rAF)
  const slot1Ref = useRef<HTMLSpanElement | null>(null);
  const designTopLeftSlotRef = useRef<HTMLDivElement | null>(null);
  const designBottomRightSlotRef = useRef<HTMLDivElement | null>(null);
  const slot2Ref = useRef<HTMLSpanElement | null>(null);
  const devLandingSlotRef = useRef<HTMLDivElement | null>(null);

  // Single continuous floating architectural block traveling across all 4 slides
  const travelerRef = useRef<HTMLDivElement | null>(null);
  const travelerStarRef = useRef<HTMLDivElement | null>(null);
  const travelerCodeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const traveler = travelerRef.current;
    const starIcon = travelerStarRef.current;
    const codeIcon = travelerCodeRef.current;
    if (!section || !viewport || !track || !traveler || !starIcon || !codeIcon) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    let currentP = 0;
    let targetP = 0;
    let maxX = 0;
    let vw = window.innerWidth;
    let vh = window.innerHeight;

    // Pre-measured anchor coordinates in track-space (relative to track's unshifted left & viewport top)
    let p1Anchor: AnchorPoint = { x: vw * 0.45, y: vh * 0.52 };
    let p2TopLeft: AnchorPoint = { x: vw * 1.25, y: vh * 0.34 };
    let p2BottomRight: AnchorPoint = { x: vw * 1.75, y: vh * 0.72 };
    let p3Anchor: AnchorPoint = { x: vw * 2.52, y: vh * 0.46 };
    let p4Landing: AnchorPoint = { x: vw * 3.45, y: vh * 0.36 };

    const measureAnchors = () => {
      vw = viewport.clientWidth || window.innerWidth;
      vh = viewport.clientHeight || window.innerHeight;
      maxX = Math.max(0, track.scrollWidth - vw);

      // Temporarily read current transform offset so measurements are invariant to scroll position
      const vpRect = viewport.getBoundingClientRect();
      const trackRect = track.getBoundingClientRect();
      const currentShiftX = vpRect.left - trackRect.left;

      const measureEl = (el: HTMLElement | null, fallback: AnchorPoint): AnchorPoint => {
        if (!el) return fallback;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return fallback;
        return {
          x: r.left - vpRect.left + r.width / 2 + currentShiftX,
          y: r.top - vpRect.top + r.height / 2,
        };
      };

      p1Anchor = measureEl(slot1Ref.current, { x: vw * 0.44, y: vh * 0.52 });
      p2TopLeft = measureEl(designTopLeftSlotRef.current, { x: vw * 1.22, y: vh * 0.34 });
      p2BottomRight = measureEl(designBottomRightSlotRef.current, { x: vw * 1.78, y: vh * 0.7 });
      p3Anchor = measureEl(slot2Ref.current, { x: vw * 2.52, y: vh * 0.46 });
      p4Landing = measureEl(devLandingSlotRef.current, { x: vw * 3.44, y: vh * 0.36 });
    };

    const getTargetProgress = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      return clamp01(-rect.top / scrollable);
    };

    const applyProgress = (rawP: number) => {
      // Gentle dwell at start & end so Panel 1 and Panel 4 settle cleanly
      const mappedP = clamp01((rawP - 0.04) / 0.92);
      const translateX = mappedP * maxX;
      track.style.transform = `translate3d(${-translateX.toFixed(2)}px, 0, 0)`;

      // Compute current viewport X of each anchor slot
      const s1x = p1Anchor.x - translateX;
      const s1y = p1Anchor.y;

      const dTLx = p2TopLeft.x - translateX;
      const dTLy = p2TopLeft.y;

      const dBRx = p2BottomRight.x - translateX;
      const dBRy = p2BottomRight.y;

      const s2x = p3Anchor.x - translateX;
      const s2y = p3Anchor.y;

      const s4x = p4Landing.x - translateX;
      const s4y = p4Landing.y;

      // =========================================================================
      // CONTINUOUS TRAVELING BLOCK CHOREOGRAPHY ACROSS ALL 4 HORIZONTAL SLIDES
      // Panel centers are at mappedP = 0.00 (P1), 0.333 (P2), 0.667 (P3), 1.00 (P4)
      // =========================================================================
      let bx = s1x;
      let by = s1y;
      let rot = 0;
      let scale = 0.84;
      let opacity = 1;
      let showCode = false;

      if (mappedP < 0.25) {
        // Segment 1 (0.00 -> 0.25): Lifts out of Panel 1 ("through [✶] intuitive"),
        // arcs UP & across into Panel 2's top-left corner while tumbling smoothly!
        const t = easeInOutCubic(mappedP / 0.25);
        bx = lerp(s1x, dTLx, t);
        by = lerp(s1y, dTLy, t) - Math.sin(t * Math.PI) * Math.min(72, vh * 0.09);
        rot = lerp(0, 148, t);
        scale = lerp(0.84, 1.08, Math.sin(t * Math.PI * 0.75));
        opacity = 1;
        showCode = false;
      } else if (mappedP < 0.36) {
        // Segment 2 (0.25 -> 0.36): Tucks cleanly behind Panel 2 as "Design" centers
        const t = easeInOutCubic((mappedP - 0.25) / 0.11);
        bx = lerp(dTLx, dTLx + vw * 0.08, t);
        by = lerp(dTLy, dTLy + vh * 0.05, t);
        rot = lerp(148, 200, t);
        scale = lerp(1.04, 0.65, t);
        opacity = 1 - t;
        showCode = false;
      } else if (mappedP < 0.44) {
        // Segment 3 (0.36 -> 0.44): Emerges at bottom-right of Panel 2 morphed into </>!
        const t = easeOutCubic((mappedP - 0.36) / 0.08);
        bx = dBRx;
        by = lerp(dBRy + 24, dBRy, t);
        rot = lerp(-42, -18, t);
        scale = lerp(0.68, 1.0, t);
        opacity = t;
        showCode = true;
      } else if (mappedP < 0.67) {
        // Segment 4 (0.44 -> 0.67): Sweeps diagonally UP across the gap from Panel 2
        // bottom-right straight into Panel 3 ("Complemented [</>] with")!
        const t = easeInOutCubic((mappedP - 0.44) / 0.23);
        bx = lerp(dBRx, s2x, t);
        by = lerp(dBRy, s2y, t) - Math.sin(t * Math.PI) * Math.min(80, vh * 0.1);
        rot = lerp(-18, 360, t);
        scale = lerp(1.0, 0.86, t) + Math.sin(t * Math.PI) * 0.22;
        opacity = 1;
        showCode = true;
      } else if (mappedP < 0.91) {
        // Segment 5 (0.67 -> 0.91): Launches out of Panel 3, floats visibly across the
        // open whitespace between Panel 3 & Panel 4, and lands into Panel 4's top-center tile!
        const t = easeInOutCubic((mappedP - 0.67) / 0.24);
        bx = lerp(s2x, s4x, t);
        by = lerp(s2y, s4y, t) - Math.sin(t * Math.PI) * Math.min(86, vh * 0.11);
        rot = lerp(0, 180, t);
        scale = lerp(0.86, 1.06, Math.sin(t * Math.PI)) + (1 - Math.sin(t * Math.PI)) * 0.08;
        opacity = 1;
        showCode = true;
      } else {
        // Segment 6 (0.91 -> 1.00): Settles cleanly into Panel 4's top-center tile as Development locks
        const t = easeOutCubic((mappedP - 0.91) / 0.09);
        bx = s4x;
        by = s4y;
        rot = lerp(180, 180, t);
        scale = lerp(0.96, 0.78, t);
        opacity = 1 - t * 0.88;
        showCode = true;
      }

      traveler.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      traveler.style.opacity = opacity.toFixed(3);
      starIcon.style.opacity = showCode ? '0' : '1';
      codeIcon.style.opacity = showCode ? '1' : '0';
    };

    const tick = () => {
      const diff = targetP - currentP;
      if (Math.abs(diff) < 0.0004) {
        currentP = targetP;
        applyProgress(currentP);
        rafId = 0;
        return;
      }
      currentP += diff * 0.17;
      applyProgress(currentP);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetP = getTargetProgress();
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      measureAnchors();
      targetP = getTargetProgress();
      applyProgress(currentP);
    };

    measureAnchors();
    // Re-measure right after fonts settle so inline sentence slots align to the exact pixel
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        measureAnchors();
        applyProgress(currentP);
      });
    }

    targetP = getTargetProgress();
    currentP = targetP;
    applyProgress(currentP);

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
    <section
      id="how-it-works"
      ref={sectionRef}
      className="arch-horizontal-section relative border-t border-light-outline-variant"
    >
      {/* Sticky Viewport */}
      <div
        ref={viewportRef}
        className="arch-sticky-viewport sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-center"
      >
        {/* Pinned Section Title */}
        <div className="pointer-events-none absolute top-24 inset-x-0 px-10 md:px-24 z-10">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <span className="font-title font-bold text-lg sm:text-xl md:text-2xl tracking-[0.08em] uppercase text-light-on-surface">
              Problem Solving
            </span>
          </div>
        </div>

        {/* SINGLE CONTINUOUS TRAVELING BLOCK (flies from Panel 1 -> Panel 2 -> Panel 3 -> Panel 4) */}
        <div
          ref={travelerRef}
          aria-hidden="true"
          className="arch-traveler pointer-events-none absolute top-0 left-0 z-30 w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-white border border-light-outline-variant/90 shadow-[0_10px_28px_rgba(14,14,16,0.09)] flex items-center justify-center will-change-transform"
        >
          <div
            ref={travelerStarRef}
            className="absolute inset-0 flex items-center justify-center text-light-on-surface transition-opacity duration-150"
          >
            <StarburstMark className="w-7 h-7" />
          </div>
          <div
            ref={travelerCodeRef}
            className="absolute inset-0 flex items-center justify-center text-electric-cobalt opacity-0 transition-opacity duration-150"
          >
            <CodeFrameMark className="w-7 h-7" />
          </div>
        </div>

        {/* Horizontal Scroll-Scrubbed Track */}
        <div
          ref={trackRef}
          className="arch-horizontal-track flex items-center will-change-transform"
        >
          {/* PANEL 01: DESIGN STATEMENT */}
          <div className="shrink-0 w-screen px-10 md:px-24 flex flex-col items-center justify-center text-center">
            <span className="font-label text-label-sm text-light-on-surface-variant tracking-[0.18em] uppercase mb-gutter-lg">
              [ DESIGN ]
            </span>
            <h2 className="font-display font-medium text-[44px] leading-[1.06] sm:text-[64px] md:text-[82px] text-light-on-surface tracking-[-0.02em] max-w-4xl">
              <span className="block">Solving problems</span>
              <span className="block">
                through{' '}
                <span
                  ref={slot1Ref}
                  className="inline-flex items-center justify-center align-middle mx-2 sm:mx-3 w-11 h-11 sm:w-14 sm:h-14"
                  aria-hidden="true"
                >
                  <span className="arch-static-slot-icon hidden items-center justify-center w-full h-full rounded-md border border-light-outline-variant bg-white text-light-on-surface shadow-xs">
                    <StarburstMark className="w-6 h-6" />
                  </span>
                </span>{' '}
                <em className="italic font-normal text-electric-cobalt">intuitive</em> and
              </span>
              <span className="block">
                <em className="italic font-normal">delightful</em> designs.
              </span>
            </h2>
          </div>

          {/* PANEL 02: DESIGN ARCHITECTURAL TILE MOSAIC */}
          <div className="shrink-0 w-screen px-6 md:px-16 flex items-center justify-center">
            <div className="relative w-full max-w-[min(90vw,960px,116vh)]">
              <div className="relative w-full grid grid-cols-3 md:grid-cols-6 grid-rows-3 gap-2 sm:gap-2.5">
                {DESIGN_TILES.map((tile) => {
                  const colClass =
                    tile.col === 1
                      ? 'md:col-start-1'
                      : tile.col === 2
                      ? 'md:col-start-2'
                      : tile.col === 3
                      ? 'md:col-start-3'
                      : tile.col === 4
                      ? 'md:col-start-4'
                      : tile.col === 5
                      ? 'md:col-start-5'
                      : 'md:col-start-6';
                  const rowClass =
                    tile.row === 1
                      ? 'md:row-start-1'
                      : tile.row === 2
                      ? 'md:row-start-2'
                      : 'md:row-start-3';

                  const isTopLeftAnchor = tile.row === 1 && tile.col === 1;
                  const isBottomRightAnchor = tile.row === 3 && tile.col === 6;

                  return (
                    <div
                      key={`design-${tile.row}-${tile.col}`}
                      ref={
                        isTopLeftAnchor
                          ? designTopLeftSlotRef
                          : isBottomRightAnchor
                          ? designBottomRightSlotRef
                          : undefined
                      }
                      className={`${colClass} ${rowClass} ${
                        tile.highlighted ? 'flex' : 'hidden md:flex'
                      } aspect-square rounded-sm items-center justify-center p-3 text-center transition-colors duration-state-change ${
                        tile.highlighted
                          ? 'bg-white/95 border border-light-outline-variant/80 text-light-on-surface shadow-[0_1px_2px_rgba(14,14,16,0.03)] hover:border-electric-cobalt hover:text-electric-cobalt'
                          : 'bg-light-surface-container/55 border border-light-outline-variant/35'
                      }`}
                    >
                      {tile.label && (
                        <span className="font-label text-[10px] sm:text-label-sm tracking-[0.12em] uppercase">
                          {tile.label}
                        </span>
                      )}
                    </div>
                  );
                })}

                {/* Center Editorial Wordmark spanning the center 2 tiles */}
                <div className="col-span-3 md:col-span-2 md:col-start-3 md:row-start-2 flex items-center justify-center py-6 md:py-0">
                  <span className="font-display text-[52px] sm:text-[64px] md:text-[76px] leading-none tracking-[-0.025em] text-light-on-surface select-none">
                    Design
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* PANEL 03: DEVELOPMENT STATEMENT */}
          <div className="shrink-0 w-screen px-10 md:px-24 flex flex-col items-center justify-center text-center relative">
            <span className="font-label text-label-sm text-light-on-surface-variant tracking-[0.18em] uppercase mb-gutter-lg">
              [ DEVELOPMENT ]
            </span>
            <h2 className="font-display font-medium text-[44px] leading-[1.06] sm:text-[64px] md:text-[82px] text-light-on-surface tracking-[-0.02em] max-w-4xl">
              <span className="block">
                Complemented{' '}
                <span
                  ref={slot2Ref}
                  className="inline-flex items-center justify-center align-middle mx-2 sm:mx-3 w-11 h-11 sm:w-14 sm:h-14"
                  aria-hidden="true"
                >
                  <span className="arch-static-slot-icon hidden items-center justify-center w-full h-full rounded-md border border-light-outline-variant bg-white text-electric-cobalt shadow-xs">
                    <CodeFrameMark className="w-6 h-6" />
                  </span>
                </span>{' '}
                with
              </span>
              <span className="block">
                <em className="italic font-normal text-electric-cobalt">clean</em> and{' '}
                <em className="italic font-normal">robust</em>
              </span>
              <span className="block">development.</span>
            </h2>
          </div>

          {/* PANEL 04: DEVELOPMENT ARCHITECTURAL TILE MOSAIC */}
          <div className="shrink-0 w-screen px-6 md:px-16 flex items-center justify-center">
            <div className="relative w-full max-w-[min(90vw,960px,116vh)]">
              <div className="relative w-full grid grid-cols-3 md:grid-cols-6 grid-rows-3 gap-2 sm:gap-2.5">
                {DEV_TILES.map((tile) => {
                  const colClass =
                    tile.col === 1
                      ? 'md:col-start-1'
                      : tile.col === 2
                      ? 'md:col-start-2'
                      : tile.col === 3
                      ? 'md:col-start-3'
                      : tile.col === 4
                      ? 'md:col-start-4'
                      : tile.col === 5
                      ? 'md:col-start-5'
                      : 'md:col-start-6';
                  const rowClass =
                    tile.row === 1
                      ? 'md:row-start-1'
                      : tile.row === 2
                      ? 'md:row-start-2'
                      : 'md:row-start-3';

                  return (
                    <div
                      key={`dev-${tile.row}-${tile.col}`}
                      ref={tile.isLandingSlot ? devLandingSlotRef : undefined}
                      className={`${colClass} ${rowClass} ${
                        tile.highlighted ? 'flex' : 'hidden md:flex'
                      } aspect-square rounded-sm items-center justify-center p-3 text-center transition-colors duration-state-change ${
                        tile.highlighted
                          ? 'bg-white/95 border border-light-outline-variant/80 text-light-on-surface shadow-[0_1px_2px_rgba(14,14,16,0.03)] hover:border-electric-cobalt hover:text-electric-cobalt'
                          : 'bg-light-surface-container/55 border border-light-outline-variant/35'
                      }`}
                    >
                      {tile.label && (
                        <span className="font-label text-[10px] sm:text-label-sm tracking-[0.12em] uppercase">
                          {tile.label}
                        </span>
                      )}
                    </div>
                  );
                })}

                {/* Center Editorial Wordmark spanning the center 2 tiles */}
                <div className="col-span-3 md:col-span-2 md:col-start-3 md:row-start-2 flex items-center justify-center py-6 md:py-0">
                  <span className="font-display text-[48px] sm:text-[60px] md:text-[70px] leading-none tracking-[-0.025em] text-electric-cobalt select-none">
                    Development
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
