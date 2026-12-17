import { useSyncExternalStore } from 'react';

export const REEL_DURATION = 30; // seconds

export interface ReelSceneMeta {
  index: number;
  label: string;
  start: number;
  end: number;
}

export const REEL_SCENES: ReelSceneMeta[] = [
  { index: 0, label: 'Intro', start: 0, end: 4.2 },
  { index: 1, label: 'Showcase', start: 4.2, end: 7.8 },
  { index: 2, label: 'Architecture', start: 7.8, end: 12.6 },
  { index: 3, label: 'Kinetic Prompt', start: 12.6, end: 15.2 },
  { index: 4, label: 'Live Build', start: 15.2, end: 21.2 },
  { index: 5, label: 'Growth Engine', start: 21.2, end: 25.8 },
  { index: 6, label: 'Aperion Nexus', start: 25.8, end: 30.0 },
];

type Listener = () => void;

class ReelClockStore {
  private baseTime = 0;
  private startPerf = typeof performance !== 'undefined' ? performance.now() : 0;
  private playing = true;

  // Coarse (1Hz) UI subscribers (play/pause button, timer label)
  private uiListeners = new Set<Listener>();
  private uiInterval: number | null = null;
  private uiSnapshot = { second: 0, playing: true };

  // Continuous subscribers (only used when fullscreen cinema modal scrubber is open)
  private scrubListeners = new Set<Listener>();
  private scrubRaf: number | null = null;
  private scrubSnapshot = { time: 0, playing: true };

  public getTime(): number {
    if (!this.playing || typeof performance === 'undefined') {
      return ((this.baseTime % REEL_DURATION) + REEL_DURATION) % REEL_DURATION;
    }
    const elapsed = (performance.now() - this.startPerf) / 1000;
    return (((this.baseTime + elapsed) % REEL_DURATION) + REEL_DURATION) % REEL_DURATION;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  private emitUI() {
    const sec = Math.floor(this.getTime());
    if (this.uiSnapshot.second === sec && this.uiSnapshot.playing === this.playing) return;
    this.uiSnapshot = { second: sec, playing: this.playing };
    this.uiListeners.forEach((fn) => fn());
  }

  private emitScrub() {
    this.scrubSnapshot = { time: this.getTime(), playing: this.playing };
    this.scrubListeners.forEach((fn) => fn());
  }

  private ensureUiTimer() {
    if (this.uiInterval !== null || typeof window === 'undefined') return;
    this.uiInterval = window.setInterval(() => {
      if (this.uiListeners.size === 0) {
        if (this.uiInterval !== null) {
          window.clearInterval(this.uiInterval);
          this.uiInterval = null;
        }
        return;
      }
      this.emitUI();
    }, 250);
  }

  private ensureScrubLoop() {
    if (this.scrubRaf !== null || typeof window === 'undefined') return;
    const step = () => {
      if (this.scrubListeners.size === 0 || !this.playing) {
        this.scrubRaf = null;
        return;
      }
      this.emitScrub();
      this.scrubRaf = window.requestAnimationFrame(step);
    };
    this.scrubRaf = window.requestAnimationFrame(step);
  }

  public subscribeUI = (listener: Listener): (() => void) => {
    this.uiListeners.add(listener);
    this.ensureUiTimer();
    return () => {
      this.uiListeners.delete(listener);
      if (this.uiListeners.size === 0 && this.uiInterval !== null) {
        window.clearInterval(this.uiInterval);
        this.uiInterval = null;
      }
    };
  };

  public getUISnapshot = () => this.uiSnapshot;

  public subscribeScrub = (listener: Listener): (() => void) => {
    this.scrubListeners.add(listener);
    this.emitScrub();
    if (this.playing) {
      this.ensureScrubLoop();
    }
    return () => {
      this.scrubListeners.delete(listener);
      if (this.scrubListeners.size === 0 && this.scrubRaf !== null) {
        window.cancelAnimationFrame(this.scrubRaf);
        this.scrubRaf = null;
      }
    };
  };

  public getScrubSnapshot = () => this.scrubSnapshot;

  public togglePlay = () => {
    if (this.playing) {
      this.baseTime = this.getTime();
      this.playing = false;
    } else {
      this.startPerf = typeof performance !== 'undefined' ? performance.now() : 0;
      this.playing = true;
      if (this.scrubListeners.size > 0) {
        this.ensureScrubLoop();
      }
    }
    this.uiSnapshot = { second: Math.floor(this.getTime()), playing: this.playing };
    this.uiListeners.forEach((fn) => fn());
    this.emitScrub();
  };

  public seek = (nextTime: number) => {
    this.baseTime = ((nextTime % REEL_DURATION) + REEL_DURATION) % REEL_DURATION;
    this.startPerf = typeof performance !== 'undefined' ? performance.now() : 0;
    this.uiSnapshot = { second: Math.floor(this.baseTime), playing: this.playing };
    this.uiListeners.forEach((fn) => fn());
    this.emitScrub();
  };
}

export const reelClock = new ReelClockStore();

export function useReelUI() {
  return useSyncExternalStore(
    reelClock.subscribeUI,
    reelClock.getUISnapshot,
    reelClock.getUISnapshot
  );
}

export function useReelScrub() {
  return useSyncExternalStore(
    reelClock.subscribeScrub,
    reelClock.getScrubSnapshot,
    reelClock.getScrubSnapshot
  );
}
