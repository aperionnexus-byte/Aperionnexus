import { useEffect, useMemo, useRef } from 'react';

const MANIFESTO_COPY =
  'We build brands, websites, and scalable digital systems engineered for measurable growth. Every platform is custom-architected from scratch—never reskinned templates—uniting sub-second speed, headless commerce, and strategy-first craft so your brand compounds revenue from day one.';

interface ManifestoSticker {
  id: string;
  label: string;
  threshold: number;
  positionClass: string;
  rotateDeg: number;
}

const MANIFESTO_STICKERS: ManifestoSticker[] = [
  {
    id: 'sticker-1',
    label: 'Zero templates',
    threshold: 0.28,
    positionClass: 'top-[10%] right-[2%] md:top-[12%] md:right-[4%]',
    rotateDeg: 3.5,
  },
  {
    id: 'sticker-2',
    label: '0.4s sub-second',
    threshold: 0.56,
    positionClass: 'top-[47%] left-[1%] md:top-[48%] md:left-[2%]',
    rotateDeg: -4,
  },
  {
    id: 'sticker-3',
    label: 'Built to compound',
    threshold: 0.8,
    positionClass: 'bottom-[10%] right-[4%] md:bottom-[12%] md:right-[10%]',
    rotateDeg: -2.5,
  },
];

const UNREAD_COLOR = 'rgba(47, 91, 255, 0.34)';
const WAVE_COLOR = '#2F5BFF';
const REVEALED_COLOR = '#0E0E10';

export function ManifestoSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stickerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const { words, totalChars } = useMemo(() => {
    let charIndex = 0;
    const rawWords = MANIFESTO_COPY.split(' ');
    const parsedWords = rawWords.map((word, wIdx) => {
      const chars = Array.from(word).map((ch) => ({
        ch,
        idx: charIndex++,
      }));
      const spaceIdx = wIdx < rawWords.length - 1 ? charIndex++ : null;
      return { chars, spaceIdx, wIdx };
    });
    return { words: parsedWords, totalChars: charIndex };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const applyVisuals = (p: number) => {
      // Sweep a vivid electric-cobalt wavefront (~14 chars wide) into solid ink
      const waveWidth = 14;
      const frontier = p * (totalChars + waveWidth);

      for (let i = 0; i < totalChars; i++) {
        const span = charRefs.current[i];
        if (!span) continue;
        if (i <= frontier - waveWidth) {
          if (span.style.color !== REVEALED_COLOR) {
            span.style.color = REVEALED_COLOR;
          }
        } else if (i <= frontier) {
          if (span.style.color !== WAVE_COLOR) {
            span.style.color = WAVE_COLOR;
          }
        } else {
          if (span.style.color !== UNREAD_COLOR) {
            span.style.color = UNREAD_COLOR;
          }
        }
      }

      for (let s = 0; s < MANIFESTO_STICKERS.length; s++) {
        const el = stickerRefs.current[s];
        if (!el) continue;
        const active = p >= MANIFESTO_STICKERS[s].threshold;
        const targetState = active ? 'true' : 'false';
        if (el.dataset.visible !== targetState) {
          el.dataset.visible = targetState;
        }
      }
    };

    if (reducedMotion) {
      applyVisuals(1);
      return;
    }

    let rafId = 0;
    let currentP = 0;
    let targetP = 0;

    const computeTargetProgress = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      // Start scrubbing smoothly slightly before top locks, finish cleanly before unpinning
      const raw = (-rect.top + window.innerHeight * 0.14) / (scrollable + window.innerHeight * 0.1);
      return Math.min(1, Math.max(0, raw));
    };

    const tick = () => {
      const diff = targetP - currentP;
      if (Math.abs(diff) < 0.0008) {
        currentP = targetP;
        applyVisuals(currentP);
        rafId = 0;
        return;
      }
      currentP += diff * 0.22;
      applyVisuals(currentP);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetP = computeTargetProgress();
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    targetP = computeTargetProgress();
    currentP = targetP;
    applyVisuals(currentP);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [totalChars]);

  return (
    <section
      id="manifesto"
      ref={sectionRef}
      className="manifesto-track relative"
    >
      <div className="sticky top-0 min-h-screen flex flex-col items-center justify-center px-8 sm:px-14 md:px-24 pt-28 pb-36 sm:pt-32 sm:pb-44 overflow-hidden">
        <div className="max-w-4xl w-full mx-auto flex flex-col items-center text-center">
          {/* Section Title */}
          <h2 className="font-title font-bold text-lg sm:text-xl md:text-2xl tracking-[0.08em] uppercase text-light-on-surface mb-gutter-xl">
            Intro
          </h2>

          {/* Scrubbed Editorial Typography + Pop-In Callout Stickers */}
          <div id="manifesto-lines" className="relative w-full py-4 sm:py-6">
            <p className="font-body font-medium text-[28px] leading-[1.24] sm:text-[38px] md:text-[48px] md:leading-[1.18] tracking-[-0.025em] text-balance">
              {words.map((wordObj) => (
                <span key={wordObj.wIdx} className="inline-block whitespace-nowrap">
                  {wordObj.chars.map((item) => (
                    <span
                      key={item.idx}
                      ref={(el) => {
                        charRefs.current[item.idx] = el;
                      }}
                      className="manifesto-char"
                      style={{ color: UNREAD_COLOR }}
                    >
                      {item.ch}
                    </span>
                  ))}
                  {wordObj.spaceIdx !== null && (
                    <span
                      ref={(el) => {
                        charRefs.current[wordObj.spaceIdx!] = el;
                      }}
                      style={{ color: UNREAD_COLOR }}
                    >
                      {'\u00A0'}
                    </span>
                  )}
                </span>
              ))}
            </p>

            {/* Choreographed Tilted Callout Stickers */}
            {MANIFESTO_STICKERS.map((sticker, sIdx) => (
              <div
                key={sticker.id}
                ref={(el) => {
                  stickerRefs.current[sIdx] = el;
                }}
                data-visible="false"
                aria-hidden="true"
                className={`manifesto-sticker pointer-events-none select-none absolute z-10 ${sticker.positionClass}`}
                style={{ ['--sticker-rot' as string]: `${sticker.rotateDeg}deg` }}
              >
                <span className="inline-flex items-center rounded-full bg-electric-cobalt text-on-electric-cobalt px-3.5 py-1 sm:px-4 sm:py-1.5 font-label text-[11px] sm:text-label-md tracking-wide shadow-[0_10px_24px_rgba(47,91,255,0.28)] whitespace-nowrap">
                  {sticker.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
