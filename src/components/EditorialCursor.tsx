import { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [data-magnetic], [data-cursor], summary, label[for]';
const TEXT_INPUT_SELECTOR =
  'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]';

/**
 * Editorial custom cursor with contextual micro-labels and tactile magnetic hover physics.
 * 100% ref-driven (zero React re-renders during pointer movement) for locked 60fps.
 * Automatically disabled on touch devices and when prefers-reduced-motion is active.
 */
export function EditorialCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    const dotEl = dotRef.current;
    const ringEl = ringRef.current;
    const labelEl = labelRef.current;
    if (!dotEl || !ringEl || !labelEl) return;

    let visible = false;
    let pressed = false;
    let isTextInput = false;
    let isInteractive = false;
    let currentLabel = '';

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    let activeMagneticEl: HTMLElement | null = null;
    let releaseTimers = new WeakMap<HTMLElement, number>();

    const releaseMagnetic = (el: HTMLElement) => {
      el.style.transition = 'transform 460ms cubic-bezier(0.16, 1, 0.3, 1)';
      el.style.transform = 'translate3d(0px, 0px, 0px)';
      const prevTimer = releaseTimers.get(el);
      if (prevTimer) window.clearTimeout(prevTimer);
      const timer = window.setTimeout(() => {
        if (activeMagneticEl !== el) {
          el.style.transform = '';
          el.style.transition = '';
        }
      }, 480);
      releaseTimers.set(el, timer);
    };

    const applyVisualState = () => {
      const shouldHide = !visible || isTextInput;

      dotEl.style.opacity = shouldHide || currentLabel ? '0' : '1';
      ringEl.style.opacity = shouldHide ? '0' : '1';

      if (currentLabel) {
        ringEl.dataset.mode = 'label';
        labelEl.textContent = currentLabel;
      } else if (isInteractive) {
        ringEl.dataset.mode = 'interactive';
        labelEl.textContent = '';
      } else {
        ringEl.dataset.mode = 'default';
        labelEl.textContent = '';
      }

      ringEl.dataset.pressed = pressed ? 'true' : 'false';
    };

    const tick = () => {
      const dx = targetX - ringX;
      const dy = targetY - ringY;

      if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) {
        ringX = targetX;
        ringY = targetY;
        ringEl.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
        rafId = 0;
        return;
      }

      ringX += dx * 0.2;
      ringY += dy * 0.2;
      ringEl.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      rafId = window.requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;

      if (!visible) {
        visible = true;
        ringX = e.clientX;
        ringY = e.clientY;
        document.documentElement.classList.add('editorial-cursor-active');
      }

      const rawTarget = e.target as HTMLElement | null;
      const textEl = rawTarget?.closest(TEXT_INPUT_SELECTOR) as HTMLElement | null;
      const magneticEl = rawTarget?.closest('[data-magnetic]') as HTMLElement | null;
      const cursorLabelEl = rawTarget?.closest('[data-cursor]') as HTMLElement | null;
      const interactiveEl = rawTarget?.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;

      // Release previous magnetic element if pointer moved off it
      if (activeMagneticEl && activeMagneticEl !== magneticEl) {
        releaseMagnetic(activeMagneticEl);
        activeMagneticEl = null;
      }

      let desiredRingX = e.clientX;
      let desiredRingY = e.clientY;

      if (magneticEl) {
        activeMagneticEl = magneticEl;
        const prevTimer = releaseTimers.get(magneticEl);
        if (prevTimer) window.clearTimeout(prevTimer);

        const rect = magneticEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const strength = parseFloat(magneticEl.dataset.magnetic || '') || 0.26;
        const maxPullX = Math.min(10, rect.width * 0.22);
        const maxPullY = Math.min(8, rect.height * 0.22);

        const pullX = Math.max(-maxPullX, Math.min(maxPullX, (e.clientX - cx) * strength));
        const pullY = Math.max(-maxPullY, Math.min(maxPullY, (e.clientY - cy) * strength));

        magneticEl.style.transition = 'transform 110ms cubic-bezier(0.16, 1, 0.3, 1)';
        magneticEl.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0px)`;

        // Subtle magnetic lock of outer ring toward target center
        desiredRingX = e.clientX + (cx - e.clientX) * 0.28;
        desiredRingY = e.clientY + (cy - e.clientY) * 0.28;
      }

      targetX = desiredRingX;
      targetY = desiredRingY;

      // Precision center dot tracks pointer immediately
      dotEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

      const nextTextInput = Boolean(textEl);
      const nextLabel = cursorLabelEl?.dataset.cursor || '';
      const nextInteractive = Boolean(interactiveEl);

      if (
        nextTextInput !== isTextInput ||
        nextLabel !== currentLabel ||
        nextInteractive !== isInteractive
      ) {
        isTextInput = nextTextInput;
        currentLabel = nextLabel;
        isInteractive = nextInteractive;
      }

      applyVisualState();
      ensureLoop();
    };

    const onPointerDown = () => {
      pressed = true;
      applyVisualState();
    };

    const onPointerUp = () => {
      pressed = false;
      applyVisualState();
    };

    const onMouseLeaveWindow = () => {
      visible = false;
      pressed = false;
      if (activeMagneticEl) {
        releaseMagnetic(activeMagneticEl);
        activeMagneticEl = null;
      }
      applyVisualState();
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      window.requestAnimationFrame(() => {
        const cursorLabelEl = target?.closest('[data-cursor]') as HTMLElement | null;
        currentLabel = cursorLabelEl?.dataset.cursor || '';
        applyVisualState();
      });
    };

    const onScroll = () => {
      if (activeMagneticEl) {
        releaseMagnetic(activeMagneticEl);
        activeMagneticEl = null;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeaveWindow);

    return () => {
      document.documentElement.classList.remove('editorial-cursor-active');
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = '';
        activeMagneticEl.style.transition = '';
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
      document.documentElement.removeEventListener('mouseleave', onMouseLeaveWindow);
    };
  }, []);

  return (
    <div
      className="editorial-cursor-layer pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
      aria-hidden="true"
    >
      {/* Trailing Editorial Ring / Contextual Micro-Label Pill */}
      <div
        ref={ringRef}
        data-mode="default"
        data-pressed="false"
        className="editorial-cursor-ring fixed top-0 left-0 opacity-0 will-change-transform"
      >
        <span
          ref={labelRef}
          className="editorial-cursor-label font-label text-[10px] tracking-[0.14em] uppercase whitespace-nowrap leading-none"
        />
      </div>

      {/* Zero-Latency Center Reticle Dot */}
      <div
        ref={dotRef}
        className="editorial-cursor-dot fixed top-0 left-0 opacity-0 will-change-transform"
      />
    </div>
  );
}
