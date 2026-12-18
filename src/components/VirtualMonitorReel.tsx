import { useEffect, useRef } from 'react';
import { REEL_DURATION, reelClock } from '../utils/reelClock';

export { REEL_DURATION, REEL_SCENES } from '../utils/reelClock';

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

function typeText(text: string, p: number): string {
  return text.slice(0, Math.floor(clamp01(p) * text.length));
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

function drawPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  bg: string,
  fg: string,
  border?: string,
  fontSize = 12,
  padX = 14,
  height = 30
) {
  ctx.font = `500 ${fontSize}px ${FONT_MONO}`;
  const tw = ctx.measureText(text).width;
  const pw = tw + padX * 2;
  roundRectPath(ctx, x, y, pw, height, height / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = fg;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(text, x + padX, y + height / 2 + 0.5);
  return pw;
}

function drawCursorBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  bg: string
) {
  ctx.save();
  ctx.font = `500 11px ${FONT_MONO}`;
  const tw = ctx.measureText(label).width;
  const pw = tw + 28;
  const ph = 24;
  roundRectPath(ctx, x, y, pw, ph, 12);
  ctx.fillStyle = bg;
  ctx.fill();
  // white indicator dot
  ctx.beginPath();
  ctx.arc(x + 11, y + ph / 2, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 19, y + ph / 2 + 0.5);
  ctx.restore();
}

function drawPaperGrid(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#FAF9F6';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(110, 110, 110, 0.08)';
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

function renderReelFrame(ctx: CanvasRenderingContext2D, time: number) {
  const t = ((time % REEL_DURATION) + REEL_DURATION) % REEL_DURATION;
  ctx.save();
  ctx.clearRect(0, 0, W, H);

  // ================================================================
  // SCENE 1 (0 -> 4.2s): DARK ARCHITECTURAL CORRIDOR INTRO
  // ================================================================
  if (t < 4.2) {
    const s1Local = clamp01(t / 4.2);
    const brandIn = easeOutCubic((t - 0.35) / 0.75);
    const lineIn = easeOutCubic((t - 1.35) / 0.85);
    const fadeOut = t > 3.7 ? 1 - clamp01((t - 3.7) / 0.5) : 1;
    const zoom = 1 + s1Local * 0.08;

    const grad = ctx.createRadialGradient(W * 0.5, H * 0.45, 20, W * 0.5, H * 0.45, 560);
    grad.addColorStop(0, '#2B2420');
    grad.addColorStop(0.55, '#151313');
    grad.addColorStop(1, '#0E0E10');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.globalAlpha = fadeOut;

    // Perspective corridor lines
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H / 2);
    ctx.strokeStyle = 'rgba(244, 242, 237, 0.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(330, 145, 300, 250);
    ctx.strokeStyle = 'rgba(244, 242, 237, 0.09)';
    ctx.strokeRect(240, 95, 480, 350);
    ctx.strokeRect(120, 35, 720, 470);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(330, 145);
    ctx.moveTo(W, 0); ctx.lineTo(630, 145);
    ctx.moveTo(0, H); ctx.lineTo(330, 395);
    ctx.moveTo(W, H); ctx.lineTo(630, 395);
    // Corridor steps
    ctx.moveTo(348, 395); ctx.lineTo(612, 395);
    ctx.moveTo(312, 425); ctx.lineTo(648, 425);
    ctx.moveTo(265, 460); ctx.lineTo(695, 460);
    ctx.moveTo(210, 500); ctx.lineTo(750, 500);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `400 46px ${FONT_SERIF}`;

    ctx.globalAlpha = fadeOut * brandIn;
    ctx.fillStyle = '#F4F2ED';
    ctx.fillText('aperion nexus:', W / 2, H / 2 - 26 + (1 - brandIn) * 14);

    ctx.globalAlpha = fadeOut * lineIn;
    ctx.fillStyle = 'rgba(244, 242, 237, 0.94)';
    ctx.fillText('your brand, engineered for growth.', W / 2, H / 2 + 28 + (1 - lineIn) * 14);
  }
  // ================================================================
  // SCENE 2 (4.2 -> 7.8s): INLINE FLIPPING SHOWCASE CARD
  // ================================================================
  else if (t < 7.8) {
    const s2t = t - 4.2;
    const alpha = easeOutCubic(s2t / 0.4) * (s2t > 3.2 ? 1 - clamp01((s2t - 3.2) / 0.4) : 1);
    const cardIdx = Math.min(3, Math.floor(Math.max(0, s2t - 0.2) / 0.8));
    const cardPop = easeOutCubic((Math.max(0, s2t - 0.2) % 0.8) / 0.22);

    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = alpha;

    ctx.font = `400 46px ${FONT_SERIF}`;
    ctx.fillStyle = '#0E0E10';
    ctx.textBaseline = 'middle';

    ctx.textAlign = 'right';
    ctx.fillText('Your website', W / 2 - 104, H / 2);

    ctx.textAlign = 'left';
    ctx.fillText('is a growth system.', W / 2 + 104, H / 2);

    // Center animated miniature showcase card
    const cw = 166;
    const ch = 100;
    const sc = 0.92 + cardPop * 0.08;
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(sc, sc);
    ctx.translate(-cw / 2, -ch / 2);

    roundRectPath(ctx, 0, 0, cw, ch, 10);
    ctx.fillStyle = cardIdx === 1 ? '#141417' : '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = cardIdx === 1 ? '#2D2D30' : '#D9D6CE';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (cardIdx === 0) {
      ctx.font = `500 9px ${FONT_MONO}`;
      ctx.fillStyle = '#2F5BFF';
      ctx.textAlign = 'left';
      ctx.fillText('CLICKSMETA', 12, 18);
      const bars = [18, 28, 24, 38, 46];
      bars.forEach((bh, i) => {
        ctx.fillStyle = i === 4 ? '#0E0E10' : i >= 2 ? '#2F5BFF' : '#D9D6CE';
        roundRectPath(ctx, 12 + i * 18, 86 - bh, 12, bh, 2);
        ctx.fill();
      });
      ctx.fillStyle = '#0E0E10';
      ctx.font = `600 11px ${FONT_MONO}`;
      ctx.textAlign = 'right';
      ctx.fillText('0.4s', cw - 12, 78);
    } else if (cardIdx === 1) {
      ctx.font = `500 8px ${FONT_MONO}`;
      ctx.fillStyle = '#ADAAAD';
      ctx.textAlign = 'left';
      ctx.fillText('RATNAMALA', 12, 20);
      ctx.font = `400 18px ${FONT_SERIF}`;
      ctx.fillStyle = '#F4F2ED';
      ctx.fillText('Luxury Flagship', 12, 52);
      ctx.fillStyle = '#D9B675';
      roundRectPath(ctx, 12, 78, 56, 4, 2);
      ctx.fill();
    } else if (cardIdx === 2) {
      ctx.font = `500 8px ${FONT_MONO}`;
      ctx.fillStyle = '#5C5C5E';
      ctx.textAlign = 'left';
      ctx.fillText('HEADLESS SHOPIFY', 12, 18);
      ctx.fillStyle = '#2F5BFF';
      ctx.textAlign = 'right';
      ctx.fillText('99 CWV', cw - 12, 18);
      ['#EBE8E1', '#D9D6CE', '#2F5BFF'].forEach((col, i) => {
        ctx.fillStyle = col;
        roundRectPath(ctx, 12 + i * 49, 36, 42, 48, 4);
        ctx.fill();
      });
    } else {
      ctx.font = `500 8px ${FONT_MONO}`;
      ctx.fillStyle = '#5C5C5E';
      ctx.textAlign = 'left';
      ctx.fillText('MOBILE & BOOKING', 12, 18);
      ctx.fillStyle = '#EBE8E1';
      roundRectPath(ctx, 12, 34, cw - 24, 14, 3);
      ctx.fill();
      ctx.fillStyle = '#0E0E10';
      roundRectPath(ctx, 12, 58, 66, 26, 4);
      ctx.fill();
      ctx.fillStyle = '#2F5BFF';
      roundRectPath(ctx, 86, 58, 66, 26, 4);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `500 9px ${FONT_MONO}`;
      ctx.textAlign = 'center';
      ctx.fillText('10:30 AM', 45, 71);
      ctx.fillText('BOOK', 119, 71);
    }
    ctx.restore();
  }
  // ================================================================
  // SCENE 3 (7.8 -> 12.6s): NODE ARCHITECTURE -> LIVE ANALYTICS UI
  // ================================================================
  else if (t < 12.6) {
    const s3t = t - 7.8;
    const alpha = easeOutCubic(s3t / 0.4) * (s3t > 4.4 ? 1 - clamp01((s3t - 4.4) / 0.4) : 1);
    const morph = easeInOutCubic((s3t - 2.2) / 0.8);
    const wireP = easeOutCubic((s3t - 0.1) / 1.1);

    drawPaperGrid(ctx);
    ctx.globalAlpha = alpha;

    // Top heading
    ctx.font = `400 30px ${FONT_SERIF}`;
    ctx.fillStyle = '#0E0E10';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      morph < 0.5
        ? 'Digital architecture connected to every growth channel.'
        : 'Custom web, headless commerce, and real-time analytics.',
      W / 2,
      54
    );

    // Phase 3A: Node Graph
    if (morph < 0.98) {
      ctx.save();
      ctx.globalAlpha = alpha * (1 - morph);
      ctx.lineWidth = 1.5;

      // Wires left -> center -> right
      const drawWire = (x1: number, y1: number, x2: number, y2: number, color: string) => {
        ctx.strokeStyle = color;
        ctx.setLineDash([400]);
        ctx.lineDashOffset = 400 * (1 - wireP);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        const mx = (x1 + x2) / 2;
        ctx.bezierCurveTo(mx, y1, mx, y2, x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);
      };

      drawWire(210, 270, 286, 270, 'rgba(110,110,110,0.45)');
      drawWire(410, 270, 448, 185, 'rgba(110,110,110,0.45)');
      drawWire(410, 270, 448, 270, 'rgba(47,91,255,0.65)');
      drawWire(410, 270, 448, 355, 'rgba(110,110,110,0.45)');
      drawWire(610, 185, 690, 210, 'rgba(47,91,255,0.65)');
      drawWire(610, 270, 690, 270, 'rgba(47,91,255,0.65)');
      drawWire(610, 355, 690, 330, 'rgba(47,91,255,0.65)');

      // Left Hub
      drawPill(ctx, 74, 252, 'Brand Strategy', '#0E0E10', '#F4F2ED', undefined, 12, 16, 36);

      // Center Tri-Color Stack (matches 0:08 video!)
      roundRectPath(ctx, 286, 253, 126, 34, 6);
      ctx.fillStyle = '#0E0E10';
      ctx.fill();
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(286, 253, 44, 34);
      ctx.fillStyle = '#2F5BFF';
      ctx.fillRect(330, 253, 40, 34);
      ctx.fillStyle = '#0E0E10';
      ctx.fillRect(370, 253, 42, 34);
      ctx.font = `600 10px ${FONT_MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#0E0E10';
      ctx.fillText('UI/UX', 308, 270);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('Web', 350, 270);
      ctx.fillText('Apps', 391, 270);

      // Middle nodes
      drawPill(ctx, 448, 170, 'Headless Shopify', '#FFFFFF', '#0E0E10', '#D9D6CE', 11, 14, 30);
      drawPill(ctx, 448, 255, 'Core Web Vitals 99', '#FFFFFF', '#2F5BFF', '#2F5BFF', 11, 14, 30);
      drawPill(ctx, 448, 340, 'Mobile Apps', '#FFFFFF', '#0E0E10', '#D9D6CE', 11, 14, 30);

      // Right outcome nodes
      drawPill(ctx, 690, 195, 'SEO & CRO Growth', '#2F5BFF', '#FFFFFF', undefined, 11, 14, 30);
      drawPill(ctx, 690, 255, 'Sub-Second Speed', '#0E0E10', '#FFFFFF', undefined, 11, 14, 30);
      drawPill(ctx, 690, 315, 'Meta Ads Telemetry', '#FFFFFF', '#0E0E10', '#D9D6CE', 11, 14, 30);
      ctx.restore();
    }

    // Phase 3B: Live Product Canvas
    if (morph > 0.02) {
      ctx.save();
      ctx.globalAlpha = alpha * morph;

      // Left Card
      roundRectPath(ctx, 64, 102, 260, 380, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#D9D6CE';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = `500 10px ${FONT_MONO}`;
      ctx.fillStyle = '#5C5C5E';
      ctx.fillText('APERION SYSTEM', 84, 124);
      ctx.font = `400 24px ${FONT_SERIF}`;
      ctx.fillStyle = '#0E0E10';
      ctx.fillText('Zero Templates.', 84, 146);
      ctx.fillText('Custom Speed.', 84, 174);

      const rows = ['Custom Web Build', 'Headless Shopify', 'Native Mobile Apps', 'Meta Ads Telemetry'];
      rows.forEach((label, i) => {
        const ry = 236 + i * 54;
        roundRectPath(ctx, 84, ry, 220, 40, 6);
        ctx.fillStyle = i === 1 ? 'rgba(47,91,255,0.06)' : '#FAF9F6';
        ctx.fill();
        ctx.strokeStyle = i === 1 ? '#2F5BFF' : '#EBE8E1';
        ctx.stroke();
        ctx.font = `500 11px ${FONT_MONO}`;
        ctx.fillStyle = i === 1 ? '#2F5BFF' : '#0E0E10';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 96, ry + 20);
      });

      // Right Live Telemetry Card
      roundRectPath(ctx, 344, 102, 552, 380, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#D9D6CE';
      ctx.stroke();

      // Card top bar
      ctx.fillStyle = '#FAF9F6';
      ctx.fillRect(345, 103, 550, 38);
      ctx.strokeStyle = '#EBE8E1';
      ctx.beginPath();
      ctx.moveTo(344, 141);
      ctx.lineTo(896, 141);
      ctx.stroke();
      ctx.font = `500 10px ${FONT_MONO}`;
      ctx.fillStyle = '#5C5C5E';
      ctx.textAlign = 'center';
      ctx.fillText('aperionnexus.com / clicksmeta-live', 620, 122);

      // Metric title
      ctx.textAlign = 'left';
      ctx.fillStyle = '#2F5BFF';
      ctx.fillText('CLICKSMETA ENGINE', 370, 168);
      ctx.font = `400 30px ${FONT_SERIF}`;
      ctx.fillStyle = '#0E0E10';
      ctx.fillText('Real-Time Campaign ROAS', 370, 200);
      drawPill(ctx, 774, 174, '0.42s LCP', '#0E0E10', '#FFFFFF', undefined, 11, 12, 28);

      // Live bars
      const vals = [65, 92, 82, 124, 110, 152, 168, 192];
      vals.forEach((v, i) => {
        const bh = v * morph;
        const bx = 374 + i * 62;
        const by = 454 - bh;
        roundRectPath(ctx, bx, by, 44, bh, 5);
        ctx.fillStyle = i >= 5 ? '#2F5BFF' : i === 3 ? '#0E0E10' : '#D9D6CE';
        ctx.fill();
      });
      ctx.restore();
    }

    // Floating Cursors
    const c1x = 180 + easeInOutCubic(s3t / 4.2) * 480;
    const c1y = 225 + Math.sin(s3t * 2.1) * 52;
    drawCursorBadge(ctx, c1x, c1y, 'Design', '#EF4444');
    if (morph > 0.25) {
      ctx.globalAlpha = alpha * morph;
      const c2x = 720 - easeInOutCubic((s3t - 1.8) / 2.6) * 230;
      const c2y = 345 - Math.cos(s3t * 1.8) * 42;
      drawCursorBadge(ctx, c2x, c2y, 'Engineering', '#2F5BFF');
    }
  }
  // ================================================================
  // SCENE 4 (12.6 -> 15.2s): KINETIC PROMPT WIPE
  // ================================================================
  else if (t < 15.2) {
    const s4t = t - 12.6;
    const alpha = easeOutCubic(s4t / 0.35) * (s4t > 2.25 ? 1 - clamp01((s4t - 2.25) / 0.35) : 1);
    const typed = typeText('custom web, apps & growth', (s4t - 0.2) / 1.35);

    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = alpha;

    ctx.font = `400 46px ${FONT_SERIF}`;
    ctx.fillStyle = '#0E0E10';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillText('Design', 265, H / 2);
    ctx.textAlign = 'left';
    ctx.fillText('and launch.', 685, H / 2);

    // Center prompt box
    roundRectPath(ctx, 285, H / 2 - 28, 380, 56, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#D9D6CE';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = `400 18px ${FONT_SANS}`;
    ctx.fillStyle = '#0E0E10';
    ctx.textAlign = 'left';
    ctx.fillText(typed, 306, H / 2 + 1);
    const tw = ctx.measureText(typed).width;
    ctx.fillStyle = '#2F5BFF';
    ctx.fillRect(308 + tw, H / 2 - 11, 2, 22);

    // Blue arrow icon box
    roundRectPath(ctx, 622, H / 2 - 16, 32, 32, 7);
    ctx.fillStyle = '#2F5BFF';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(632, H / 2);
    ctx.lineTo(644, H / 2);
    ctx.moveTo(639, H / 2 - 5);
    ctx.lineTo(644, H / 2);
    ctx.lineTo(639, H / 2 + 5);
    ctx.stroke();
  }
  // ================================================================
  // SCENE 5 (15.2 -> 21.2s): LIVE SPLIT-PANE STUDIO WORKSPACE
  // ================================================================
  else if (t < 21.2) {
    const s5t = t - 15.2;
    const alpha = easeOutCubic(s5t / 0.4) * (s5t > 5.6 ? 1 - clamp01((s5t - 5.6) / 0.4) : 1);
    const barTyped = typeText('Build headless flagship + Core Web Vitals 99', (s5t - 0.15) / 1.8);
    const checksDone = Math.min(4, Math.floor(Math.max(0, s5t - 0.8) / 0.95));
    const deployed = s5t > 4.2;

    ctx.fillStyle = '#F4F2ED';
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = alpha;

    // Top Floating Command Bar
    roundRectPath(ctx, 140, 28, 680, 44, 22);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#D9D6CE';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(166, 50, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#2F5BFF';
    ctx.fill();

    ctx.font = `400 14px ${FONT_SANS}`;
    ctx.fillStyle = '#0E0E10';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(barTyped, 182, 50);
    drawPill(ctx, 728, 36, 'RUN BUILD', '#0E0E10', '#FFFFFF', undefined, 10, 12, 28);

    // Left White Editorial Spec Panel
    roundRectPath(ctx, 32, 92, 368, 416, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#D9D6CE';
    ctx.stroke();

    ctx.font = `500 10px ${FONT_MONO}`;
    ctx.fillStyle = '#2F5BFF';
    ctx.textAlign = 'left';
    ctx.fillText('DIGITAL ARCHITECTURE', 56, 122);

    ctx.font = `400 34px ${FONT_SERIF}`;
    ctx.fillStyle = '#0E0E10';
    ctx.fillText('Creativity meets', 56, 160);
    ctx.fillText('digital architecture.', 56, 198);

    const specs = [
      'Zero-template custom codebase',
      'Headless Shopify & SaaS stack',
      'Core Web Vitals 99+ speed pass',
      'Technical SEO & Meta Ads',
    ];
    specs.forEach((s, i) => {
      const sy = 266 + i * 54;
      const done = i < checksDone;
      roundRectPath(ctx, 56, sy, 320, 42, 6);
      ctx.fillStyle = '#FAF9F6';
      ctx.fill();
      ctx.strokeStyle = done ? '#2F5BFF' : '#EBE8E1';
      ctx.stroke();
      ctx.font = `400 12px ${FONT_SANS}`;
      ctx.fillStyle = '#0E0E10';
      ctx.textAlign = 'left';
      ctx.fillText(s, 70, sy + 21);
      ctx.font = `500 10px ${FONT_MONO}`;
      ctx.fillStyle = done ? '#2F5BFF' : '#ADAAAD';
      ctx.textAlign = 'right';
      ctx.fillText(done ? 'VERIFIED' : 'QUEUED', 362, sy + 21);
    });

    // Right Dark Live Flagship Preview Panel
    roundRectPath(ctx, 420, 92, 508, 416, 12);
    ctx.fillStyle = '#0E0E10';
    ctx.fill();
    ctx.strokeStyle = '#2D2D30';
    ctx.stroke();

    ctx.font = `400 20px ${FONT_SERIF}`;
    ctx.fillStyle = '#F4F2ED';
    ctx.textAlign = 'left';
    ctx.fillText('Ratnamala Flagship', 448, 126);
    ctx.font = `500 10px ${FONT_MONO}`;
    ctx.fillStyle = '#2F5BFF';
    ctx.textAlign = 'right';
    ctx.fillText('LIVE BUILD', 900, 126);

    ctx.strokeStyle = '#2D2D30';
    ctx.beginPath();
    ctx.moveTo(448, 146);
    ctx.lineTo(900, 146);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ADAAAD';
    ctx.fillText('HEADLESS LUXURY COMMERCE', 448, 186);
    ctx.font = `400 36px ${FONT_SERIF}`;
    ctx.fillStyle = '#F4F2ED';
    ctx.fillText('Handcrafted artistry,', 448, 228);
    ctx.fillText('engineered for speed.', 448, 268);

    const kpis = [
      { k: 'SPEED', v: '0.4s', c: '#FFFFFF' },
      { k: 'VITALS', v: '99', c: '#2F5BFF' },
      { k: 'GROWTH', v: '+142%', c: '#FFFFFF' },
    ];
    kpis.forEach((m, i) => {
      const kx = 448 + i * 154;
      roundRectPath(ctx, kx, 314, 142, 82, 8);
      ctx.fillStyle = '#1B1B1D';
      ctx.fill();
      ctx.strokeStyle = '#2D2D30';
      ctx.stroke();
      ctx.font = `500 10px ${FONT_MONO}`;
      ctx.fillStyle = '#ADAAAD';
      ctx.fillText(m.k, kx + 14, 336);
      ctx.font = `400 28px ${FONT_SERIF}`;
      ctx.fillStyle = m.c;
      ctx.fillText(m.v, kx + 14, 370);
    });

    if (deployed) {
      drawPill(ctx, 720, 456, 'DEPLOYED TO PRODUCTION', '#2F5BFF', '#FFFFFF', undefined, 10, 14, 28);
    }

    // Glowing Electric Cobalt Cursor Orb (0:19-0:20 match!)
    const orbP = easeInOutCubic((s5t - 0.7) / 3.6);
    const orbX = 520 + orbP * 260;
    const orbY = 300 - Math.sin(orbP * Math.PI) * 95;
    ctx.beginPath();
    ctx.arc(orbX, orbY, 24, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(47, 91, 255, 0.28)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(orbX, orbY, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#2F5BFF';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // ================================================================
  // SCENE 6 (21.2 -> 25.8s): 4-STAGE GROWTH PROCESS BOARD
  // ================================================================
  else if (t < 25.8) {
    const s6t = t - 21.2;
    const alpha = easeOutCubic(s6t / 0.4) * (s6t > 4.2 ? 1 - clamp01((s6t - 4.2) / 0.4) : 1);
    const activeCol = Math.min(3, Math.floor(Math.max(0, s6t - 0.25) / 0.9));

    drawPaperGrid(ctx);
    ctx.globalAlpha = alpha;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `500 11px ${FONT_MONO}`;
    ctx.fillStyle = '#2F5BFF';
    ctx.fillText('APERION NEXUS GROWTH PROCESS', W / 2, 54);
    ctx.font = `400 40px ${FONT_SERIF}`;
    ctx.fillStyle = '#0E0E10';
    ctx.fillText('From discovery to compounding revenue.', W / 2, 96);

    const cols = [
      { idx: '01', title: 'Discovery', desc: 'Audience & funnel audit' },
      { idx: '02', title: 'Strategy', desc: 'Brand & site architecture' },
      { idx: '03', title: 'Build', desc: 'Custom web & mobile apps' },
      { idx: '04', title: 'Growth', desc: 'SEO, CRO & Meta Ads' },
    ];
    cols.forEach((col, i) => {
      const cx = 44 + i * 224;
      const cy = 158;
      const isActive = i <= activeCol;
      roundRectPath(ctx, cx, cy, 206, 256, 12);
      ctx.fillStyle = isActive ? '#FFFFFF' : '#F8F7F4';
      ctx.fill();
      ctx.strokeStyle = isActive ? '#2F5BFF' : '#D9D6CE';
      ctx.lineWidth = isActive ? 1.5 : 1;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = `600 12px ${FONT_MONO}`;
      ctx.fillStyle = isActive ? '#2F5BFF' : '#5C5C5E';
      ctx.fillText(col.idx, cx + 20, cy + 28);

      ctx.beginPath();
      ctx.arc(cx + 184, cy + 28, 4, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? '#2F5BFF' : '#D9D6CE';
      ctx.fill();

      ctx.font = `400 28px ${FONT_SERIF}`;
      ctx.fillStyle = '#0E0E10';
      ctx.fillText(col.title, cx + 20, cy + 124);

      ctx.font = `400 13px ${FONT_SANS}`;
      ctx.fillStyle = '#5C5C5E';
      ctx.fillText(col.desc, cx + 20, cy + 158);

      roundRectPath(ctx, cx + 20, cy + 220, 166, 6, 3);
      ctx.fillStyle = '#EBE8E1';
      ctx.fill();
      roundRectPath(ctx, cx + 20, cy + 220, isActive ? 166 : 32, 6, 3);
      ctx.fillStyle = '#2F5BFF';
      ctx.fill();
    });

    const tag1x = 120 + easeInOutCubic(s6t / 3.8) * 620;
    const tag1y = 200 + Math.sin(s6t * 2.4) * 20;
    drawCursorBadge(ctx, tag1x, tag1y, 'Aperion Studio', '#2F5BFF');

    const tag2x = 760 - easeInOutCubic((s6t - 0.35) / 3.6) * 410;
    const tag2y = 392 + Math.cos(s6t * 2.0) * 16;
    drawCursorBadge(ctx, tag2x, tag2y, 'Your Team', '#EF4444');
  }
  // ================================================================
  // SCENE 7 (25.8 -> 30.0s): BLACK EDITORIAL FINALE
  // ================================================================
  else {
    const s7t = t - 25.8;
    const wipe = easeOutCubic(s7t / 0.55);
    const fadeOut = s7t > 3.65 ? 1 - clamp01((s7t - 3.65) / 0.55) : 1;
    const prompt = typeText('Start your digital architecture with Aperion Nexus', (s7t - 0.6) / 1.9);
    const pulse = s7t > 2.75 && s7t < 3.4;

    // Pure black base during wipe/fadeout
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = fadeOut;
    ctx.beginPath();
    ctx.rect(0, 0, W, H * wipe);
    ctx.clip();

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    // Minimal white emblem
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(W / 2, 146);
    ctx.lineTo(W / 2 + 6, 166);
    ctx.lineTo(W / 2, 162);
    ctx.lineTo(W / 2 - 6, 166);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W / 2, 174, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `400 54px ${FONT_SERIF}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Now, Aperion Nexus.', W / 2, 224);

    ctx.font = `500 11px ${FONT_MONO}`;
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.fillText('CREATIVITY MEETS DIGITAL ARCHITECTURE', W / 2, 266);

    // White Floating Prompt Bar
    const bx = 160;
    const by = 312;
    const bw = 640;
    const bh = 68;
    roundRectPath(ctx, bx, by, bw, bh, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = `500 10px ${FONT_MONO}`;
    ctx.fillStyle = '#5C5C5E';
    ctx.fillText('aperionnexus.com', bx + 22, by + 22);

    ctx.font = `400 16px ${FONT_SANS}`;
    ctx.fillStyle = '#0E0E10';
    ctx.fillText(prompt, bx + 22, by + 46);
    const ptw = ctx.measureText(prompt).width;
    ctx.fillStyle = '#2F5BFF';
    ctx.fillRect(bx + 24 + ptw, by + 37, 2, 18);

    // Send square icon
    roundRectPath(ctx, bx + bw - 54, by + 16, 36, 36, 8);
    ctx.fillStyle = pulse ? '#0E0E10' : '#EF4444';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + bw - 42, by + 34);
    ctx.lineTo(bx + bw - 30, by + 34);
    ctx.moveTo(bx + bw - 35, by + 29);
    ctx.lineTo(bx + bw - 30, by + 34);
    ctx.lineTo(bx + bw - 35, by + 39);
    ctx.stroke();

    ctx.restore();
  }

  ctx.restore();
}

interface VirtualMonitorReelProps {
  className?: string;
  playOnHover?: boolean;
}

/**
 * Pure HTML5 Canvas 2D kinetic motion-graphics renderer.
 * Zero React re-renders during playback -> locked silky-smooth 60fps.
 * When `playOnHover` is enabled, renders a crisp still frame until the user hovers the video.
 */
export function VirtualMonitorReel({
  className = '',
  playOnHover = false,
}: VirtualMonitorReelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let rafId = 0;
    let lastDraw = 0;
    let isVisible = true;
    let isHovered = false;
    // Start hover-only reel on a clean, fully legible opening frame
    let hoverTime = 2.4;
    let lastFramePerf = performance.now();

    const drawNow = () => {
      const t = playOnHover ? hoverTime : reelClock.getTime();
      renderReelFrame(ctx, t);
    };

    const shouldRun = () => (playOnHover ? isVisible && isHovered : isVisible);

    const loop = (now: number) => {
      if (!shouldRun()) {
        rafId = 0;
        return;
      }
      if (now - lastDraw >= 16) {
        if (playOnHover) {
          const dt = Math.min(0.1, Math.max(0, (now - lastFramePerf) / 1000));
          lastFramePerf = now;
          hoverTime = (hoverTime + dt) % REEL_DURATION;
        }
        lastDraw = now;
        drawNow();
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (rafId === 0 && shouldRun()) {
        lastDraw = 0;
        lastFramePerf = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onPointerEnter = () => {
      if (!playOnHover) return;
      isHovered = true;
      lastFramePerf = performance.now();
      startLoop();
    };

    const onPointerLeave = () => {
      if (!playOnHover) return;
      isHovered = false;
      stopLoop();
    };

    let disposed = false;
    drawNow();

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) drawNow();
      });
    }

    if (playOnHover) {
      canvas.addEventListener('pointerenter', onPointerEnter);
      canvas.addEventListener('pointerleave', onPointerLeave);
    }

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.isIntersecting;
          if (isVisible) {
            drawNow();
            if (shouldRun()) {
              startLoop();
            }
          } else {
            stopLoop();
          }
        },
        { rootMargin: '200px 0px' }
      );
      observer.observe(canvas);
    }

    if (shouldRun()) {
      startLoop();
    }

    return () => {
      disposed = true;
      stopLoop();
      observer?.disconnect();
      if (playOnHover) {
        canvas.removeEventListener('pointerenter', onPointerEnter);
        canvas.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, [playOnHover]);

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      className={`block w-full h-full bg-ink ${className}`}
    />
  );
}
