import { Pause, Play } from 'lucide-react';
import {
  PROCESS_REEL_CHAPTERS,
  ProcessStudioReel,
  processClock,
  useProcessReelUI,
} from './ProcessStudioReel';

export function ProcessStudioSection() {
  const { second, playing } = useProcessReelUI();

  const currentChapterIndex = PROCESS_REEL_CHAPTERS.findIndex(
    (ch) => second >= ch.start && second < ch.end
  );
  const activeIndex = currentChapterIndex === -1 ? 0 : currentChapterIndex;

  return (
    <section
      id="system-zoom"
      className="relative px-10 md:px-24 py-section border-t border-light-outline-variant overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-gutter-xl">
          <h2 className="font-title font-bold text-xl sm:text-2xl md:text-[1.75rem] tracking-[0.06em] uppercase text-light-on-surface">
            Inside The Process
          </h2>
        </div>

        {/* Full-Width 16:9 Editorial Process Video Showcase */}
        <div id="zoom-workspace" className="max-w-5xl mx-auto">
          <div
            role="region"
            aria-label="Aperion Nexus workflow process reel"
            data-cursor={playing ? 'PAUSE' : 'PLAY'}
            onClick={processClock.togglePlay}
            className="relative aspect-video w-full rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-low shadow-sm cursor-pointer"
          >
            <ProcessStudioReel />
          </div>

          {/* Restrained Playback & Stage Controls */}
          <div className="mt-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-t border-light-outline-variant pt-gutter-md">
            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                data-magnetic="0.3"
                onClick={processClock.togglePlay}
                aria-label={playing ? 'Pause process video' : 'Play process video'}
                className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:border-light-outline hover:bg-light-surface-container transition-colors duration-state-change cursor-pointer shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt"
              >
                {playing ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {PROCESS_REEL_CHAPTERS.map((chapter) => {
                const isActive = chapter.index === activeIndex;
                return (
                  <button
                    key={chapter.index}
                    type="button"
                    onClick={() => processClock.seek(chapter.start + 0.05)}
                    className={`rounded-full border px-3 py-1 font-label text-label-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt ${
                      isActive
                        ? 'bg-ink text-paper border-ink'
                        : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant hover:border-light-outline hover:text-light-on-surface'
                    }`}
                  >
                    <span className="tabular-nums opacity-65 mr-1">0{chapter.index + 1}</span>
                    {chapter.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
