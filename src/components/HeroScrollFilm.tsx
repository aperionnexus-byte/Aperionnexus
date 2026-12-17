import { useEffect, useRef, useState } from 'react';
import {
  HERO_MONITOR_IMAGE_FALLBACK,
  HERO_MONITOR_IMAGE_PRIMARY,
  STUDIO_COPY,
} from '../data/studioData';

const HERO_VIDEO_SRC = '/assets/aistudio/Aperion_Nexus_Brand_Intro_v3__1__812b22b2.mp4';
const HERO_VIDEO_DURATION = 44.7;

const HERO_VIDEO_CHAPTERS = [
  { index: 0, label: 'Search', start: 0, end: 7 },
  { index: 1, label: 'Studio', start: 7, end: 13 },
  { index: 2, label: 'Growth', start: 13, end: 19 },
  { index: 3, label: 'Services', start: 19, end: 25 },
  { index: 4, label: 'Process', start: 25, end: 33 },
  { index: 5, label: 'Nexus', start: 33, end: 39 },
  { index: 6, label: 'Build', start: 39, end: HERO_VIDEO_DURATION },
];

const IMG_RATIO = 1672 / 941;

function smoothCameraEase(t: number): number {
  return 1 - Math.pow(1 - t, 2.2);
}

function formatSec(s: number): string {
  const clamped = Math.max(0, Math.floor(s));
  return `0:${clamped < 10 ? '0' : ''}${clamped}`;
}

/** Isolated fullscreen cinema theater modal for the hero brand intro video */
function CinemaReelModal({
  initialTime,
  onClose,
}: {
  initialTime: number;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [time, setTime] = useState(initialTime);
  const [duration, setDuration] = useState(HERO_VIDEO_DURATION);
  const [playing, setPlaying] = useState(true);

  const activeScene =
    HERO_VIDEO_CHAPTERS.find((s) => time >= s.start && time < s.end) ??
    HERO_VIDEO_CHAPTERS[HERO_VIDEO_CHAPTERS.length - 1];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const startPlayback = () => {
      if (initialTime > 0 && initialTime < (video.duration || HERO_VIDEO_DURATION)) {
        video.currentTime = initialTime;
      }
      if (video.duration && Number.isFinite(video.duration)) {
        setDuration(video.duration);
      }
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    };

    if (video.readyState >= 1) {
      startPlayback();
    } else {
      video.addEventListener('loadedmetadata', startPlayback, { once: true });
    }
  }, [initialTime]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  const seekTo = (nextTime: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = nextTime;
    setTime(nextTime);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/95 backdrop-blur-md flex flex-col items-center justify-center p-4 md:p-10"
      role="dialog"
      aria-modal="true"
      aria-label="Aperion Nexus Brand Intro Player"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl flex flex-col gap-gutter-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between text-paper">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-display text-headline-md">{STUDIO_COPY.brand}</span>
            <span className="font-label text-label-md text-dark-on-surface-variant">
              · {activeScene.label}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close brand intro player"
            className="w-10 h-10 rounded-full border border-dark-outline-variant inline-flex items-center justify-center hover:border-paper cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div
          onClick={togglePlay}
          data-cursor={playing ? 'PAUSE' : 'PLAY'}
          className="relative w-full aspect-video rounded-lg overflow-hidden border border-dark-outline-variant shadow-2xl bg-ink cursor-pointer"
        >
          <video
            ref={videoRef}
            src={HERO_VIDEO_SRC}
            loop
            muted
            playsInline
            preload="auto"
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="block w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={togglePlay}
              className="px-4 py-2 rounded-full bg-electric-cobalt text-on-electric-cobalt font-label text-label-md hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
            >
              {playing ? 'Pause' : 'Play'}
            </button>

            <input
              type="range"
              min={0}
              max={Math.max(0.1, duration - 0.05)}
              step={0.05}
              value={Math.min(time, duration)}
              onChange={(e) => seekTo(parseFloat(e.target.value))}
              aria-label="Seek brand intro timeline"
              className="flex-1 accent-[#2F5BFF] cursor-pointer"
            />

            <span className="font-label text-label-md text-dark-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
              {formatSec(time)} / {formatSec(duration)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {HERO_VIDEO_CHAPTERS.map((scene) => {
              const isCurrent = scene.index === activeScene.index;
              return (
                <button
                  key={scene.label}
                  type="button"
                  onClick={() => seekTo(scene.start + 0.05)}
                  className={`px-3 py-1.5 rounded font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'bg-paper text-ink font-medium'
                      : 'bg-dark-surface-container text-dark-on-surface-variant hover:text-paper'
                  }`}
                >
                  0{scene.index + 1}. {scene.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroScrollFilm() {
  const introRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const reelFadeRef = useRef<HTMLDivElement | null>(null);
  const introCurtainRef = useRef<HTMLDivElement | null>(null);
  const monitorVideoRef = useRef<HTMLVideoElement | null>(null);

  const [imgSrc, setImgSrc] = useState(HERO_MONITOR_IMAGE_PRIMARY);
  const [usingFallback, setUsingFallback] = useState(false);
  const [imgFailedAll, setImgFailedAll] = useState(false);
  const [cinemaOpen, setCinemaOpen] = useState(false);
  const [cinemaStartTime, setCinemaStartTime] = useState(0);

  // Compute exact integer cover dimensions for #film-camera so image never distorts or overflows GPU tiles
  useEffect(() => {
    const stageEl = stageRef.current;
    const cameraEl = cameraRef.current;
    if (!stageEl || !cameraEl) return;

    const syncBox = () => {
      const cw = stageEl.clientWidth;
      const ch = stageEl.clientHeight;
      if (cw <= 0 || ch <= 0) return;
      const w = Math.ceil(Math.max(cw, ch * IMG_RATIO));
      const h = Math.ceil(w / IMG_RATIO);
      cameraEl.style.width = `${w}px`;
      cameraEl.style.height = `${h}px`;
    };

    syncBox();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncBox);
      ro.observe(stageEl);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', syncBox);
    return () => window.removeEventListener('resize', syncBox);
  }, []);

  // Scroll-scrubbed intro camera animation (kept within GPU-safe 3.4x -> 1.0x scale to prevent tile drop-offs)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId: number | null = null;
    let currentProgress = 0;
    let targetProgress = 0;

    const getTargetProgress = () => {
      const introEl = introRef.current;
      if (!introEl) return 0;
      const rect = introEl.getBoundingClientRect();
      const scrollable = Math.max(1, introEl.offsetHeight - window.innerHeight);
      return Math.min(1, Math.max(0, -rect.top / scrollable));
    };

    const applyProgress = (progress: number) => {
      const cameraEl = cameraRef.current;
      const wordmarkEl = wordmarkRef.current;
      const reelFadeEl = reelFadeRef.current;
      const curtainEl = introCurtainRef.current;
      if (!cameraEl || !wordmarkEl || !reelFadeEl || !curtainEl) return;

      if (reducedMotion) {
        cameraEl.style.transform = 'scale(1.16)';
        wordmarkEl.style.opacity = '0';
        reelFadeEl.style.opacity = '1';
        curtainEl.style.opacity = '0';
        return;
      }

      // Phase A (0 -> 0.12): Wordmark exits swiftly on initial scroll before the studio reveal
      const wordmarkP = Math.min(1, progress / 0.12);
      const wordmarkScale = 1 + Math.pow(wordmarkP, 1.5) * 1.15;
      const wordmarkOpacity = Math.max(0, 1 - wordmarkP);
      wordmarkEl.style.transform = `scale(${wordmarkScale.toFixed(3)})`;
      wordmarkEl.style.opacity = wordmarkOpacity.toFixed(3);
      wordmarkEl.style.visibility = wordmarkOpacity <= 0.005 ? 'hidden' : 'visible';

      // Opening pure ink-black curtain clears smoothly right after the name exits (0.04 -> 0.22)
      const curtainOpacity = Math.max(0, Math.min(1, 1 - (progress - 0.04) / 0.18));
      curtainEl.style.opacity = curtainOpacity.toFixed(3);

      // Phase B (0.08 -> 0.90): Full cinematic dolly pullback from 2.8x stopping at 1.16x tight desk framing
      const camP = Math.min(1, Math.max(0, (progress - 0.08) / 0.82));
      const easedCam = smoothCameraEase(camP);
      const camScale = 2.8 - easedCam * 1.64;
      cameraEl.style.transform = `scale(${camScale.toFixed(4)})`;

      // Phase C (0.08 -> 0.22): Virtual monitor showreel illuminates cleanly inside the monitor screen
      const reelOpacity = Math.min(1, Math.max(0, (progress - 0.08) / 0.14));
      reelFadeEl.style.opacity = reelOpacity.toFixed(3);
    };

    const tick = () => {
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.0005) {
        currentProgress = targetProgress;
        applyProgress(currentProgress);
        rafId = null;
        return;
      }
      currentProgress += diff * 0.12;
      applyProgress(currentProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgress = getTargetProgress();
      if (reducedMotion) {
        applyProgress(targetProgress);
        return;
      }
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    targetProgress = getTargetProgress();
    currentProgress = targetProgress;
    applyProgress(currentProgress);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const handleImageError = () => {
    if (!usingFallback) {
      setUsingFallback(true);
      setImgSrc(HERO_MONITOR_IMAGE_FALLBACK);
    } else {
      setImgFailedAll(true);
    }
  };

  // Monitor coordinates pixel-calibrated to the 1672x941 Executive Workspace at Dusk monitor bezel
  const monitorCoords = usingFallback
    ? { left: '45.35%', top: '51.60%', width: '9.52%', height: '9.68%' }
    : { left: '37.62%', top: '43.15%', width: '25.72%', height: '25.05%' };

  const transformOrigin = usingFallback ? '50.11% 56.45%' : '50.48% 55.68%';

  return (
    <>
      <section
        id="intro"
        ref={introRef}
        className="relative z-0 bg-ink text-paper"
        style={{ height: '320vh' }}
      >
        <div
          ref={stageRef}
          className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center bg-ink"
        >
          {/* Single-Shot Studio Film Container (exact integer cover dimensions, GPU-safe zoom) */}
          <div
            id="film-camera"
            ref={cameraRef}
            className="relative shrink-0"
            style={{ transformOrigin }}
          >
            {!imgFailedAll ? (
              <img
                src={imgSrc}
                onError={handleImageError}
                decoding="sync"
                loading="eager"
                referrerPolicy="no-referrer"
                alt="Executive studio workspace at dusk overlooking a city skyline with a centered desktop monitor"
                className="block w-full h-full object-fill select-none"
              />
            ) : (
              <div
                className="w-full h-full bg-gradient-to-b from-[#0E0E10] via-[#131926] to-[#0E0E10]"
                aria-hidden="true"
              />
            )}

            {/* Desktop monitor screen: renders the brand intro MP4 and plays only on mouse hover */}
            <div
              id="monitor-overlay"
              data-cursor="WATCH ↗"
              onPointerEnter={() => {
                monitorVideoRef.current?.play().catch(() => {});
              }}
              onPointerLeave={() => {
                monitorVideoRef.current?.pause();
              }}
              onClick={() => {
                const current = monitorVideoRef.current?.currentTime ?? 0;
                monitorVideoRef.current?.pause();
                setCinemaStartTime(current);
                setCinemaOpen(true);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  const current = monitorVideoRef.current?.currentTime ?? 0;
                  monitorVideoRef.current?.pause();
                  setCinemaStartTime(current);
                  setCinemaOpen(true);
                }
              }}
              aria-label="Open Aperion Nexus brand intro in fullscreen theater"
              className="group absolute overflow-hidden bg-ink cursor-pointer"
              style={monitorCoords}
            >
              <div ref={reelFadeRef} className="w-full h-full">
                <video
                  ref={monitorVideoRef}
                  src={HERO_VIDEO_SRC}
                  muted
                  loop
                  playsInline
                  preload="auto"
                  onLoadedMetadata={(e) => {
                    if (e.currentTarget.currentTime === 0) {
                      e.currentTarget.currentTime = 0.05;
                    }
                  }}
                  className="block w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Pure ink-black opening curtain (opacity controlled strictly via ref) */}
          <div
            ref={introCurtainRef}
            className="pointer-events-none absolute inset-0 bg-ink z-10"
            aria-hidden="true"
          />

          {/* Subtle top/bottom gradient for header & CTA contrast without hazing the 4K skyline */}
          <div
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                'linear-gradient(to bottom, rgba(14,14,16,0.34) 0%, transparent 18%, transparent 82%, rgba(14,14,16,0.4) 100%)',
            }}
            aria-hidden="true"
          />

          {/* Intro Wordmark (scales up & flies past camera on first scroll) */}
          <div
            id="intro-wordmark"
            ref={wordmarkRef}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center"
          >
            <h1 className="font-display text-display-xl-mobile md:text-display-xl text-paper tracking-tight">
              {STUDIO_COPY.brand}
            </h1>
            <p className="mt-gutter-md font-label text-label-md text-dark-on-surface-variant uppercase tracking-widest">
              Scroll to enter
            </p>
          </div>

          {/* Pinned Bottom Primary CTA */}
          <div className="absolute bottom-10 inset-x-0 flex items-center justify-center z-20 px-6">
            <a
              href="#work"
              data-magnetic="0.24"
              className="group inline-flex items-center gap-gutter-sm rounded-full bg-ink text-paper pl-1.5 pr-4 py-1.5 border border-dark-outline-variant transition-transform duration-pill-roll ease-pill-roll hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt whitespace-nowrap shrink-0"
            >
              <span
                className="w-7 h-7 rounded-full bg-electric-cobalt text-on-electric-cobalt inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="relative overflow-hidden h-5 inline-flex flex-col">
                <span className="font-body text-label-lg lowercase leading-5 transition-transform duration-pill-roll ease-pill-roll group-hover:-translate-y-full">
                  see our work
                </span>
                <span
                  aria-hidden="true"
                  className="font-body text-label-lg lowercase leading-5 transition-transform duration-pill-roll ease-pill-roll group-hover:-translate-y-full"
                >
                  see our work
                </span>
              </span>
            </a>
          </div>
        </div>
      </section>

      {cinemaOpen && (
        <CinemaReelModal
          initialTime={cinemaStartTime}
          onClose={() => setCinemaOpen(false)}
        />
      )}
    </>
  );
}
