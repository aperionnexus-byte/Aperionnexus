import { useEffect, useRef, useState } from 'react';
import { CLIENT_REVIEWS } from '../data/studioData';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function ReviewScrollSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const indicatorRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const total = CLIENT_REVIEWS.length;
    let rafId = 0;

    const updateFrame = () => {
      rafId = 0;
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / scrollable));

      // Hold margins at start and end so first & last reviews settle cleanly in focus
      const startPad = 0.06;
      const endPad = 0.94;
      const normalized = Math.max(0, Math.min(1, (raw - startPad) / (endPad - startPad)));
      const cursor = normalized * (total - 1);
      const activeIdx = Math.round(cursor);

      if (counterRef.current) {
        counterRef.current.textContent = String(activeIdx + 1).padStart(2, '0');
      }

      if (progressFillRef.current) {
        const barScale = Math.max(1 / total, (cursor + 1) / total);
        progressFillRef.current.style.transform = `scaleX(${Math.min(1, barScale).toFixed(4)})`;
      }

      // Highlight bottom index tabs without React re-renders
      for (let i = 0; i < total; i++) {
        const btn = indicatorRefs.current[i];
        if (!btn) continue;
        const isActive = i === activeIdx;
        btn.dataset.active = isActive ? 'true' : 'false';
      }

      // Update each review layer along the alternating left/right 3D Z-depth tunnel
      for (let i = 0; i < total; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const d = i - cursor;
        // Odd reviews (02, 04) emerge from the right (+1); even reviews (03, 05) emerge from the left (-1)
        const side = i % 2 === 1 ? 1 : -1;

        let scale = 1;
        let tx = 0; // percent
        let ty = 0; // px
        let rotateY = 0; // deg
        let opacity = 1;
        let blur = 0;
        let zIndex = 30;
        let pointerEvents: 'auto' | 'none' = 'none';

        if (d < 0) {
          // Exiting review: zooms forward toward camera & drifts toward its own side, clearing space for the opposite-side incoming review
          const exitNorm = Math.min(1, -d / 0.85);
          const eased = exitNorm * exitNorm * (3 - 2 * exitNorm);
          scale = 1 + eased * 0.34;
          tx = side * eased * 13;
          ty = -eased * 40;
          rotateY = side * eased * 5;
          opacity = Math.max(0, 1 - Math.pow(exitNorm, 1.2));
          blur = eased * 11;
          zIndex = 40;
          pointerEvents = exitNorm < 0.25 ? 'auto' : 'none';
        } else if (d <= 1.85) {
          // Active (d = 0) or incoming review receding deep in Z-space on alternating left/right sides
          const depth = d;
          scale = 1 - depth * 0.34;
          tx = side * depth * 22;
          ty = depth * 46;
          rotateY = -side * depth * 6;
          opacity = Math.max(0, 1 - depth * 0.64);
          blur = Math.min(5.5, depth * 2.4);
          zIndex = Math.round(30 - depth * 10);
          pointerEvents = depth < 0.25 ? 'auto' : 'none';
        } else {
          // Far background — hidden cleanly
          scale = 0.36;
          tx = side * 40;
          ty = 88;
          rotateY = -side * 10;
          opacity = 0;
          blur = 6;
          zIndex = 5;
          pointerEvents = 'none';
        }

        el.style.transform = `perspective(1200px) translate3d(${tx.toFixed(2)}%, ${ty.toFixed(1)}px, 0) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : 'none';
        el.style.zIndex = String(zIndex);
        el.style.pointerEvents = pointerEvents;
        el.style.visibility = opacity <= 0.005 ? 'hidden' : 'visible';
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFrame);
      }
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    updateFrame();

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const scrollToReview = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const total = CLIENT_REVIEWS.length;
    const startPad = 0.06;
    const endPad = 0.94;
    const targetNorm = total > 1 ? index / (total - 1) : 0;
    const targetRaw = startPad + targetNorm * (endPad - startPad);
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: sectionTop + targetRaw * scrollable,
      behavior: 'smooth',
    });
  };

  if (reducedMotion) {
    return (
      <section
        id="reviews"
        className="relative px-10 md:px-24 py-section bg-ink text-paper border-t border-dark-outline-variant"
      >
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display text-display-lg-mobile md:text-display-lg text-paper mb-gutter-xl">
            What partners say.
          </h2>
          <div className="flex flex-col gap-gutter-xl">
            {CLIENT_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="border-t border-dark-outline-variant pt-gutter-lg flex flex-col gap-gutter-md"
              >
                <blockquote className="font-body font-medium text-headline-lg-mobile md:text-[2.1rem] leading-snug text-paper">
                  &ldquo;{review.quote}&rdquo;
                </blockquote>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="font-body text-body-md text-dark-on-surface-variant">
                    {review.author} — {review.role}, {review.company}
                  </span>
                  <span className="font-label text-label-md text-electric-cobalt tabular-nums">
                    {review.metric} · {review.metricLabel}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="reviews"
      ref={sectionRef}
      aria-label="Client Reviews"
      className="relative h-[380vh] bg-ink text-paper border-t border-dark-outline-variant"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between px-10 md:px-24 pt-24 pb-10">
        {/* Top Bar: Title + Scroll Progress Counter */}
        <div className="max-w-6xl w-full mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md relative z-50">
          <div>
            <h2 className="font-display font-medium text-headline-lg-mobile md:text-[3.5rem] leading-none text-paper tracking-tight">
              What partners say.
            </h2>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <span
              ref={counterRef}
              className="font-label text-label-md text-paper tabular-nums"
            >
              01
            </span>
            <div
              className="w-24 sm:w-36 md:w-44 h-[2px] bg-dark-outline-variant overflow-hidden rounded-full"
              aria-hidden="true"
            >
              <div
                ref={progressFillRef}
                className="w-full h-full bg-electric-cobalt origin-left will-change-transform"
                style={{ transform: `scaleX(${1 / CLIENT_REVIEWS.length})` }}
              />
            </div>
            <span className="font-label text-label-md text-dark-on-surface-variant tabular-nums">
              {String(CLIENT_REVIEWS.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Center 3D Z-Depth Stacked Review Stage */}
        <div className="relative flex-1 w-full max-w-6xl mx-auto flex items-center justify-center my-4">
          {CLIENT_REVIEWS.map((review, index) => (
            <div
              key={review.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              className="absolute inset-0 flex items-center justify-center will-change-transform"
              style={{
                opacity: index === 0 ? 1 : 0,
                transform: 'translate3d(0, 0, 0) scale(1)',
              }}
            >
              <article className="w-full max-w-3xl">
                <blockquote className="font-body font-medium text-[1.75rem] sm:text-[2.3rem] md:text-[2.85rem] leading-[1.18] tracking-[-0.01em] text-paper text-pretty">
                  &ldquo;{review.quote}&rdquo;
                </blockquote>

                <div className="mt-7 sm:mt-9 pt-5 border-t border-dark-outline-variant/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-11 h-11 rounded-full bg-dark-surface-container border border-dark-outline-variant flex items-center justify-center font-label text-label-md text-paper shrink-0"
                      aria-hidden="true"
                    >
                      {getInitials(review.author)}
                    </div>
                    <div>
                      <p className="font-body text-body-md font-medium text-paper leading-snug">
                        {review.author}
                      </p>
                      <p className="font-label text-label-sm text-dark-on-surface-variant">
                        {review.role} · {review.company}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-baseline sm:items-end gap-2 sm:gap-0.5 shrink-0">
                    <span className="font-display text-[2rem] sm:text-[2.35rem] leading-none text-electric-cobalt tabular-nums">
                      {review.metric}
                    </span>
                    <span className="font-label text-label-sm text-dark-on-surface-variant uppercase">
                      {review.metricLabel}
                    </span>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>

        {/* Bottom Interactive Client Index Ledger */}
        <div className="max-w-6xl w-full mx-auto relative z-50">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 border-t border-dark-outline-variant/70 pt-4">
            {CLIENT_REVIEWS.map((review, index) => (
              <button
                key={review.id}
                ref={(el) => {
                  indicatorRefs.current[index] = el;
                }}
                type="button"
                data-active={index === 0 ? 'true' : 'false'}
                onClick={() => scrollToReview(index)}
                className="group text-left cursor-pointer transition-opacity duration-state-change opacity-45 hover:opacity-85 data-[active=true]:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt"
              >
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-label text-label-sm tabular-nums text-electric-cobalt">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="font-body text-body-sm font-medium text-paper truncate">
                    {review.company}
                  </span>
                </div>
                <span className="hidden sm:block font-label text-label-sm text-dark-on-surface-variant truncate">
                  {review.author}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
