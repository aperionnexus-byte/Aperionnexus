import { useEffect, useRef } from 'react';
import { useSyncExternalStore } from 'react';
import { PROCESS_STAGES } from '../data/studioData';

export const PROCESS_REEL_DURATION = 24; // 4 stages x 6s each

export interface ProcessReelChapter {
  index: number;
  shortLabel: string;
  start: number;
  end: number;
}

export const PROCESS_REEL_CHAPTERS: ProcessReelChapter[] = [
  { index: 0, shortLabel: 'Discovery', start: 0, end: 6 },
  { index: 1, shortLabel: 'Strategy', start: 6, end: 12 },
  { index: 2, shortLabel: 'Design & Dev', start: 12, end: 18 },
  { index: 3, shortLabel: 'Launch & Growth', start: 18, end: 24 },
];

type Listener = () => void;

class ProcessClockStore {
  private baseTime = 0;
  private startPerf = typeof performance !== 'undefined' ? performance.now() : 0;
  private playing = true;
  private listeners = new Set<Listener>();
  private interval: number | null = null;
  private snapshot = { second: 0, playing: true };

  public getTime(): number {
    if (!this.playing || typeof performance === 'undefined') {
      return ((this.baseTime % PROCESS_REEL_DURATION) + PROCESS_REEL_DURATION) % PROCESS_REEL_DURATION;
    }
    const elapsed = (performance.now() - this.startPerf) / 1000;
    return (((this.baseTime + elapsed) % PROCESS_REEL_DURATION) + PROCESS_REEL_DURATION) % PROCESS_REEL_DURATION;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  private emit() {
    const sec = Math.floor(this.getTime());
    if (this.snapshot.second === sec && this.snapshot.playing === this.playing) return;
    this.snapshot = { second: sec, playing: this.playing };
    this.listeners.forEach((fn) => fn());
  }

  private ensureTimer() {
    if (this.interval !== null || typeof window === 'undefined') return;
    this.interval = window.setInterval(() => {
      if (this.listeners.size === 0) {
        if (this.interval !== null) {
          window.clearInterval(this.interval);
          this.interval = null;
        }
        return;
      }
      this.emit();
    }, 250);
  }

  public subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    this.ensureTimer();
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0 && this.interval !== null) {
        window.clearInterval(this.interval);
        this.interval = null;
      }
    };
  };

  public getSnapshot = () => this.snapshot;

  public togglePlay = () => {
    if (this.playing) {
      this.baseTime = this.getTime();
      this.playing = false;
    } else {
      this.startPerf = typeof performance !== 'undefined' ? performance.now() : 0;
      this.playing = true;
    }
    this.snapshot = { second: Math.floor(this.getTime()), playing: this.playing };
    this.listeners.forEach((fn) => fn());
  };

  public seek = (nextTime: number) => {
    this.baseTime = ((nextTime % PROCESS_REEL_DURATION) + PROCESS_REEL_DURATION) % PROCESS_REEL_DURATION;
    this.startPerf = typeof performance !== 'undefined' ? performance.now() : 0;
    this.snapshot = { second: Math.floor(this.baseTime), playing: this.playing };
    this.listeners.forEach((fn) => fn());
  };
}

export const processClock = new ProcessClockStore();

export function useProcessReelUI() {
  return useSyncExternalStore(
    processClock.subscribe,
    processClock.getSnapshot,
    processClock.getSnapshot
  );
}

const W = 960;
const H = 540;

const FONT_SERIF = '"Cormorant", Georgia, serif';
const FONT_SANS = '"Instrument Sans", system-ui, sans-serif';
const FONT_MONO = '"Source Code Pro", ui-monospace, monospace';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  bg: string,
  fg: string,
  dotColor?: string
) {
  ctx.save();
  ctx.font = `500 10.5px ${FONT_MONO}`;
  const tw = ctx.measureText(label).width;
  const hasDot = Boolean(dotColor);
  const pw = tw + (hasDot ? 30 : 22);
  const ph = 24;
  roundRectPath(ctx, x, y, pw, ph, 12);
  ctx.fillStyle = bg;
  ctx.fill();
  if (dotColor) {
    ctx.beginPath();
    ctx.arc(x + 11, y + ph / 2, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = dotColor;
    ctx.fill();
  }
  ctx.fillStyle = fg;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + (hasDot ? 19 : 11), y + ph / 2 + 0.5);
  ctx.restore();
  return pw;
}

function drawConstantPaperBackground(ctx: CanvasRenderingContext2D) {
  // Constant warm paper surface — never changes color across scenes
  ctx.fillStyle = '#F4F2ED';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(110, 110, 110, 0.065)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 48) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
  }
  for (let y = 0; y <= H; y += 48) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
  }
  ctx.stroke();
}

function renderProcessFrame(ctx: CanvasRenderingContext2D, time: number) {
  const t = ((time % PROCESS_REEL_DURATION) + PROCESS_REEL_DURATION) % PROCESS_REEL_DURATION;
  const stageIdx = Math.min(3, Math.floor(t / 6));
  const localT = t - stageIdx * 6; // 0 -> 6s within current stage
  const stage = PROCESS_STAGES[stageIdx];

  // Smooth fade for stage-specific interior content (outer studio frame stays rock-steady!)
  const enterAlpha = easeOutCubic(localT / 0.42);
  const exitAlpha = localT > 5.55 ? 1 - clamp01((localT - 5.55) / 0.45) : 1;
  const contentAlpha = enterAlpha * exitAlpha;
  const slideY = (1 - enterAlpha) * 8;

  ctx.save();
  drawConstantPaperBackground(ctx);

  // ================================================================
  // OUTER STUDIO WORKSPACE SHELL (CONSTANT LIGHT PAPER SURFACE)
  // ================================================================
  const sx = 32;
  const sy = 26;
  const sw = W - 64; // 896
  const sh = H - 52; // 488

  roundRectPath(ctx, sx, sy, sw, sh, 12);
  ctx.fillStyle = '#FAF9F6';
  ctx.fill();
  ctx.strokeStyle = '#D9D6CE';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Clip everything inside the rounded studio shell
  ctx.save();
  roundRectPath(ctx, sx, sy, sw, sh, 12);
  ctx.clip();

  // Top Header Bar
  const headerH = 44;
  ctx.fillStyle = '#F4F2ED';
  ctx.fillRect(sx, sy, sw, headerH);
  ctx.strokeStyle = '#E2DFD7';
  ctx.beginPath();
  ctx.moveTo(sx, sy + headerH + 0.5);
  ctx.lineTo(sx + sw, sy + headerH + 0.5);
  ctx.stroke();

  // Blue dot + breadcrumb
  ctx.beginPath();
  ctx.arc(sx + 22, sy + headerH / 2, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#2F5BFF';
  ctx.fill();

  ctx.font = `500 11px ${FONT_MONO}`;
  ctx.fillStyle = '#0E0E10';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('aperion-nexus / workflow-studio', sx + 36, sy + headerH / 2 + 0.5);

  ctx.fillStyle = '#6E6E6E';
  ctx.textAlign = 'right';
  ctx.fillText('LIVE COLLABORATION', sx + sw - 22, sy + headerH / 2 + 0.5);

  // 3-Pane Column Geometry
  const bodyY = sy + headerH;
  const bodyH = sh - headerH;
  const leftW = 224;
  const centerW = 368;
  const rightW = sw - leftW - centerW; // 304

  const leftX = sx;
  const centerX = sx + leftW;
  const rightX = centerX + centerW;

  // Pane backgrounds (all warm paper tones — never dark)
  ctx.fillStyle = '#F4F2ED';
  ctx.fillRect(leftX, bodyY, leftW, bodyH);

  ctx.fillStyle = '#FAF9F6';
  ctx.fillRect(centerX, bodyY, centerW, bodyH);

  ctx.fillStyle = '#F4F2ED';
  ctx.fillRect(rightX, bodyY, rightW, bodyH);

  // Vertical dividers
  ctx.strokeStyle = '#E2DFD7';
  ctx.beginPath();
  ctx.moveTo(centerX + 0.5, bodyY);
  ctx.lineTo(centerX + 0.5, bodyY + bodyH);
  ctx.moveTo(rightX + 0.5, bodyY);
  ctx.lineTo(rightX + 0.5, bodyY + bodyH);
  ctx.stroke();

  // ================================================================
  // LEFT PANE: STAGES SIDEBAR WITH SMOOTH GLIDING SELECTION PILL
  // ================================================================
  ctx.font = `500 10px ${FONT_MONO}`;
  ctx.fillStyle = '#6E6E6E';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('STAGES', leftX + 20, bodyY + 28);

  // Compute smooth gliding pill position between stages
  let visualStagePos = stageIdx;
  if (localT > 5.45) {
    const nextIdx = (stageIdx + 1) % 4;
    const p = easeInOutCubic((localT - 5.45) / 0.55);
    visualStagePos = stageIdx === 3 ? 3 * (1 - p) : stageIdx + (nextIdx - stageIdx) * p;
  }

  const itemStartY = bodyY + 46;
  const itemRowH = 44;
  const activeHighlightY = itemStartY + visualStagePos * itemRowH;

  roundRectPath(ctx, leftX + 12, activeHighlightY, leftW - 24, 36, 7);
  ctx.fillStyle = '#EBE8E1';
  ctx.fill();

  // Stage items
  PROCESS_STAGES.forEach((st, i) => {
    const ry = itemStartY + i * itemRowH + 18;
    const isCurrent = i === stageIdx;

    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.fillStyle = isCurrent ? '#0E0E10' : '#6E6E6E';
    ctx.textAlign = 'left';
    ctx.fillText(st.index, leftX + 24, ry + 0.5);

    ctx.font = `${isCurrent ? '500' : '400'} 12.5px ${FONT_SANS}`;
    ctx.fillStyle = isCurrent ? '#0E0E10' : '#5C5C5E';
    ctx.fillText(st.name, leftX + 46, ry + 0.5);

    if (isCurrent) {
      ctx.beginPath();
      ctx.arc(leftX + leftW - 24, ry, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#2F5BFF';
      ctx.fill();
    }
  });

  // Mini stage progress list at bottom of left sidebar
  const miniBarY = bodyY + bodyH - 54;
  ctx.font = `500 9.5px ${FONT_MONO}`;
  ctx.fillStyle = '#6E6E6E';
  ctx.textAlign = 'left';
  ctx.fillText(`STAGE ${stage.index} OF 04`, leftX + 20, miniBarY);

  roundRectPath(ctx, leftX + 20, miniBarY + 14, leftW - 40, 5, 2.5);
  ctx.fillStyle = '#E2DFD7';
  ctx.fill();
  const overallProgress = clamp01(t / PROCESS_REEL_DURATION);
  roundRectPath(ctx, leftX + 20, miniBarY + 14, Math.max(8, (leftW - 40) * overallProgress), 5, 2.5);
  ctx.fillStyle = '#2F5BFF';
  ctx.fill();

  // ================================================================
  // CENTER PANE: ACTIVE STAGE WORKBENCH & LIVE STEP CHECKS
  // ================================================================
  ctx.save();
  ctx.globalAlpha = contentAlpha;

  // Floating AI Agent badge (subtle vertical breathe)
  const aiFloat = Math.sin(t * 2.1) * 2.5;
  drawBadge(ctx, centerX + 26, bodyY + 24 + aiFloat, 'AI agent', '#2F5BFF', '#FFFFFF');

  // Stage serif heading
  ctx.font = `400 32px ${FONT_SERIF}`;
  ctx.fillStyle = '#0E0E10';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(stage.heading, centerX + 26, bodyY + 64 + slideY);

  // Stage description wrapped cleanly
  ctx.font = `400 13px ${FONT_SANS}`;
  ctx.fillStyle = '#5C5C5E';
  const descLines = wrapTextLines(ctx, stage.description, centerW - 52, 3);
  descLines.forEach((line, idx) => {
    ctx.fillText(line, centerX + 26, bodyY + 110 + idx * 20 + slideY);
  });

  // Animated interactive checklist rows (automatically transition queued -> edited -> verified!)
  const stepStartY = bodyY + 194;
  stage.steps.forEach((step, idx) => {
    const syRow = stepStartY + idx * 58;
    const stepTrigger = 1.1 + idx * 1.45;
    const verifyTrigger = 2.6 + idx * 1.5;

    let liveStatus: 'queued' | 'edited' | 'verified' = 'queued';
    if (localT >= verifyTrigger) {
      liveStatus = 'verified';
    } else if (localT >= stepTrigger) {
      liveStatus = 'edited';
    }

    const rowProgress = easeOutCubic((localT - (0.25 + idx * 0.18)) / 0.45);
    ctx.save();
    ctx.globalAlpha = contentAlpha * rowProgress;

    roundRectPath(ctx, centerX + 26, syRow, centerW - 52, 46, 7);
    ctx.fillStyle = '#F4F2ED';
    ctx.fill();
    ctx.strokeStyle =
      liveStatus === 'verified'
        ? '#0E0E10'
        : liveStatus === 'edited'
        ? '#2F5BFF'
        : '#D9D6CE';
    ctx.lineWidth = liveStatus === 'queued' ? 1 : 1.25;
    ctx.stroke();

    // Status circle on left of row
    ctx.beginPath();
    ctx.arc(centerX + 42, syRow + 23, 5, 0, Math.PI * 2);
    if (liveStatus === 'verified') {
      ctx.fillStyle = '#0E0E10';
      ctx.fill();
      ctx.strokeStyle = '#FAF9F6';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(centerX + 39.5, syRow + 23);
      ctx.lineTo(centerX + 41.3, syRow + 25);
      ctx.lineTo(centerX + 44.8, syRow + 21);
      ctx.stroke();
    } else if (liveStatus === 'edited') {
      ctx.fillStyle = 'rgba(47,91,255,0.14)';
      ctx.fill();
      ctx.strokeStyle = '#2F5BFF';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#ADAAAD';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    ctx.font = `400 12px ${FONT_SANS}`;
    ctx.fillStyle = '#0E0E10';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(step.label, centerX + 56, syRow + 23.5);

    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.textAlign = 'right';
    ctx.fillStyle =
      liveStatus === 'verified'
        ? '#0E0E10'
        : liveStatus === 'edited'
        ? '#2F5BFF'
        : '#6E6E6E';
    ctx.fillText(liveStatus, centerX + centerW - 38, syRow + 23.5);
    ctx.restore();
  });

  // Subtle execution log strip below steps
  const logY = bodyY + 324;
  roundRectPath(ctx, centerX + 26, logY, centerW - 52, 84, 8);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E2DFD7';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = `500 9.5px ${FONT_MONO}`;
  ctx.fillStyle = '#6E6E6E';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('LIVE STUDIO SYNC', centerX + 40, logY + 14);

  const syncMetrics = [
    ['AUDIT SIGNALS', '100% MAPPED', 'BASELINE LOCKED'],
    ['WIREFRAMES', 'APPROVED', 'ZERO TEMPLATES'],
    ['CORE WEB VITALS', '99 / 100', '0.4s LCP'],
    ['CONVERSION LIFT', '+142% ROAS', 'SEO ACTIVE'],
  ][stageIdx];

  const syncReveal = easeOutCubic((localT - 0.5) / 1.4);
  syncMetrics.forEach((metric, mIdx) => {
    const mx = centerX + 40 + mIdx * 102;
    ctx.font = `500 10px ${FONT_MONO}`;
    ctx.fillStyle = mIdx === 1 ? '#2F5BFF' : '#0E0E10';
    ctx.fillText(metric, mx, logY + 36);

    roundRectPath(ctx, mx, logY + 58, 84, 5, 2.5);
    ctx.fillStyle = '#EBE8E1';
    ctx.fill();
    roundRectPath(ctx, mx, logY + 58, 84 * clamp01(syncReveal * (1 - mIdx * 0.12 + 0.2)), 5, 2.5);
    ctx.fillStyle = mIdx === 1 ? '#2F5BFF' : '#0E0E10';
    ctx.fill();
  });

  ctx.restore();

  // ================================================================
  // RIGHT PANE: LIVE DELIVERABLE PREVIEW & STAGE VISUALIZATION
  // ================================================================
  ctx.font = `500 10px ${FONT_MONO}`;
  ctx.fillStyle = '#6E6E6E';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PREVIEW', rightX + 22, bodyY + 32);

  const teamFloat = Math.cos(t * 1.9) * 2.5;
  drawBadge(ctx, rightX + rightW - 104, bodyY + 20 + teamFloat, 'Your team', '#0E0E10', '#F4F2ED');

  ctx.save();
  ctx.globalAlpha = contentAlpha;

  // Top Stage Visual Micro-Diagram (constant white card on paper surface)
  const vizX = rightX + 22;
  const vizY = bodyY + 62 + slideY;
  const vizW = rightW - 44; // 260
  const vizH = 144;

  roundRectPath(ctx, vizX, vizY, vizW, vizH, 8);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E2DFD7';
  ctx.lineWidth = 1;
  ctx.stroke();

  const animP = easeOutCubic((localT - 0.35) / 1.8);

  if (stageIdx === 0) {
    // Stage 01 Visual: Funnel & Conversion Opportunity Bars
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = '#6E6E6E';
    ctx.textAlign = 'left';
    ctx.fillText('FUNNEL AUDIT · OPPORTUNITIES', vizX + 14, vizY + 18);

    const bars = [
      { label: 'Speed', w: 0.94, col: '#2F5BFF' },
      { label: 'UX Flow', w: 0.82, col: '#0E0E10' },
      { label: 'SEO Map', w: 0.76, col: '#2F5BFF' },
      { label: 'Trust', w: 0.88, col: '#0E0E10' },
    ];
    bars.forEach((b, bi) => {
      const by = vizY + 38 + bi * 24;
      ctx.font = `500 9.5px ${FONT_MONO}`;
      ctx.fillStyle = '#5C5C5E';
      ctx.fillText(b.label, vizX + 14, by + 6);
      roundRectPath(ctx, vizX + 70, by, 174, 12, 6);
      ctx.fillStyle = '#F4F2ED';
      ctx.fill();
      roundRectPath(ctx, vizX + 70, by, Math.max(8, 174 * b.w * animP), 12, 6);
      ctx.fillStyle = b.col;
      ctx.fill();
    });
  } else if (stageIdx === 1) {
    // Stage 02 Visual: Sitemap & Wireframe Architecture Tree
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = '#6E6E6E';
    ctx.textAlign = 'left';
    ctx.fillText('ARCHITECTURE WIREFRAME', vizX + 14, vizY + 18);

    // Top node
    roundRectPath(ctx, vizX + 86, vizY + 34, 88, 22, 5);
    ctx.fillStyle = '#0E0E10';
    ctx.fill();
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = '#F4F2ED';
    ctx.textAlign = 'center';
    ctx.fillText('BRAND CORE', vizX + 130, vizY + 45.5);

    // Connecting lines
    ctx.strokeStyle = '#2F5BFF';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const midY = vizY + 72;
    ctx.moveTo(vizX + 130, vizY + 56);
    ctx.lineTo(vizX + 130, midY);
    ctx.moveTo(vizX + 46, midY);
    ctx.lineTo(vizX + 214, midY);
    ctx.moveTo(vizX + 46, midY);
    ctx.lineTo(vizX + 46, vizY + 86);
    ctx.moveTo(vizX + 130, midY);
    ctx.lineTo(vizX + 130, vizY + 86);
    ctx.moveTo(vizX + 214, midY);
    ctx.lineTo(vizX + 214, vizY + 86);
    ctx.stroke();

    const childNodes = ['WEB UI', 'HEADLESS', 'FUNNEL'];
    childNodes.forEach((lbl, ci) => {
      const nx = vizX + 14 + ci * 84;
      const scaleIn = clamp01((localT - 0.5 - ci * 0.25) / 0.5);
      ctx.save();
      ctx.globalAlpha = contentAlpha * scaleIn;
      roundRectPath(ctx, nx, vizY + 88, 64, 38, 6);
      ctx.fillStyle = ci === 1 ? 'rgba(47,91,255,0.08)' : '#FAF9F6';
      ctx.fill();
      ctx.strokeStyle = ci === 1 ? '#2F5BFF' : '#D9D6CE';
      ctx.stroke();
      ctx.font = `500 9px ${FONT_MONO}`;
      ctx.fillStyle = ci === 1 ? '#2F5BFF' : '#0E0E10';
      ctx.textAlign = 'center';
      ctx.fillText(lbl, nx + 32, vizY + 107.5);
      ctx.restore();
    });
  } else if (stageIdx === 2) {
    // Stage 03 Visual: Core Web Vitals Speed Gauge (Light Theme)
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = '#6E6E6E';
    ctx.textAlign = 'left';
    ctx.fillText('PERFORMANCE QA · CWV', vizX + 14, vizY + 18);

    const cx = vizX + 66;
    const cy = vizY + 86;
    const rad = 38;
    const score = Math.round(72 + 27 * animP);

    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.strokeStyle = '#EBE8E1';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (score / 100));
    ctx.strokeStyle = '#2F5BFF';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.lineCap = 'butt';

    ctx.font = `400 28px ${FONT_SERIF}`;
    ctx.fillStyle = '#0E0E10';
    ctx.textAlign = 'center';
    ctx.fillText(`${score}`, cx, cy + 1);

    const specs = [
      { k: 'LCP', v: '0.42s' },
      { k: 'CLS', v: '0.00' },
      { k: 'SEO', v: '100' },
    ];
    specs.forEach((sp, si) => {
      const sySpec = vizY + 50 + si * 28;
      ctx.font = `500 9.5px ${FONT_MONO}`;
      ctx.fillStyle = '#6E6E6E';
      ctx.textAlign = 'left';
      ctx.fillText(sp.k, vizX + 128, sySpec);
      ctx.fillStyle = si === 0 ? '#2F5BFF' : '#0E0E10';
      ctx.textAlign = 'right';
      ctx.fillText(sp.v, vizX + vizW - 18, sySpec);
      ctx.strokeStyle = '#EBE8E1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(vizX + 128, sySpec + 12);
      ctx.lineTo(vizX + vizW - 18, sySpec + 12);
      ctx.stroke();
    });
  } else {
    // Stage 04 Visual: Rising Growth & SEO Compounding Bars
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = '#6E6E6E';
    ctx.textAlign = 'left';
    ctx.fillText('LIVE GROWTH TELEMETRY', vizX + 14, vizY + 18);

    ctx.fillStyle = '#2F5BFF';
    ctx.textAlign = 'right';
    ctx.fillText('+142% LIFT', vizX + vizW - 14, vizY + 18);

    const heights = [22, 32, 30, 48, 56, 74, 88];
    heights.forEach((bh, bi) => {
      const curH = Math.max(4, bh * animP);
      const bx = vizX + 18 + bi * 33;
      const by = vizY + 128 - curH;
      roundRectPath(ctx, bx, by, 22, curH, 4);
      ctx.fillStyle = bi >= 5 ? '#2F5BFF' : bi === 4 ? '#0E0E10' : '#D9D6CE';
      ctx.fill();
    });
  }

  // Deliverable Card (matches Section 03 right panel card)
  const delX = rightX + 22;
  const delY = bodyY + 222 + slideY;
  const delW = rightW - 44;
  const delH = 140;

  roundRectPath(ctx, delX, delY, delW, delH, 8);
  ctx.fillStyle = '#FAF9F6';
  ctx.fill();
  ctx.strokeStyle = '#D9D6CE';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = `500 9.5px ${FONT_MONO}`;
  ctx.fillStyle = '#6E6E6E';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`DELIVERABLE · STAGE ${stage.index}`, delX + 16, delY + 16);

  ctx.font = `500 15px ${FONT_SANS}`;
  ctx.fillStyle = '#0E0E10';
  ctx.fillText(stage.deliverableTitle, delX + 16, delY + 38);

  ctx.font = `400 11.5px ${FONT_SANS}`;
  ctx.fillStyle = '#5C5C5E';
  const delLines = wrapTextLines(ctx, stage.deliverableSummary, delW - 32, 3);
  delLines.forEach((line, li) => {
    ctx.fillText(line, delX + 16, delY + 64 + li * 18);
  });

  // Bottom Status Toast (slides up after step verification)
  const toastP = easeOutCubic((localT - 1.55) / 0.55);
  ctx.save();
  ctx.globalAlpha = contentAlpha * toastP;
  const toastY = bodyY + bodyH - 46 + (1 - toastP) * 10;
  roundRectPath(ctx, rightX + 22, toastY, rightW - 44, 28, 14);
  ctx.fillStyle = '#0E0E10';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(rightX + 36, toastY + 14, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = '#2F5BFF';
  ctx.fill();

  ctx.font = `500 10px ${FONT_MONO}`;
  ctx.fillStyle = '#F4F2ED';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const shortToast =
    stage.toastMessage.length > 34 ? `${stage.toastMessage.slice(0, 33)}…` : stage.toastMessage;
  ctx.fillText(shortToast, rightX + 46, toastY + 14.5);
  ctx.restore();

  ctx.restore(); // end contentAlpha

  // ================================================================
  // SUBTLE GLIDING COLLABORATOR CURSOR (SMOOTH STUDIO MOTION)
  // ================================================================
  const cursorP = easeInOutCubic(clamp01((localT - 0.5) / 4.2));
  const curX = centerX + 185 + Math.sin(cursorP * Math.PI) * 210;
  const curY = bodyY + 215 + Math.cos(cursorP * Math.PI * 1.5) * 44;

  ctx.save();
  ctx.globalAlpha = 0.92;
  // Crisp minimalist pointer triangle
  ctx.beginPath();
  ctx.moveTo(curX, curY);
  ctx.lineTo(curX + 4, curY + 14);
  ctx.lineTo(curX + 13, curY + 9);
  ctx.closePath();
  ctx.fillStyle = '#2F5BFF';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  drawBadge(ctx, curX + 11, curY + 11, 'Aperion Studio', '#2F5BFF', '#FFFFFF');
  ctx.restore();

  ctx.restore(); // end studio clip
  ctx.restore();
}

interface ProcessStudioReelProps {
  className?: string;
}

export function ProcessStudioReel({ className = '' }: ProcessStudioReelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let rafId = 0;
    let lastDraw = 0;
    let isVisible = true;

    const drawNow = () => {
      renderProcessFrame(ctx, processClock.getTime());
    };

    const loop = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      if (now - lastDraw >= 16) {
        lastDraw = now;
        drawNow();
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (rafId === 0 && isVisible) {
        lastDraw = 0;
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    drawNow();

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.isIntersecting;
          if (isVisible) {
            drawNow();
            startLoop();
          } else {
            stopLoop();
          }
        },
        { rootMargin: '200px 0px' }
      );
      observer.observe(canvas);
    }

    startLoop();

    return () => {
      stopLoop();
      observer?.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      className={`block w-full h-full bg-light-surface-container-low ${className}`}
    />
  );
}
