import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CaseStudy } from '../data/studioData';

interface CaseStudyDrawerProps {
  studies: CaseStudy[];
  activeIndex: number | null;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
  onInquire: (topic: string) => void;
}

type DrawerSectionTab = 'metrics' | 'client' | 'architecture';

export function CaseStudyDrawer({
  studies,
  activeIndex,
  onSelectIndex,
  onClose,
  onInquire,
}: CaseStudyDrawerProps) {
  const isOpen = activeIndex !== null;
  const [renderedIndex, setRenderedIndex] = useState<number>(activeIndex ?? 0);
  const [mounted, setMounted] = useState(isOpen);
  const [entered, setEntered] = useState(false);
  const [activeTab, setActiveTab] = useState<DrawerSectionTab>('metrics');

  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const metricsRef = useRef<HTMLDivElement | null>(null);
  const clientRef = useRef<HTMLDivElement | null>(null);
  const archRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeIndex !== null) {
      setRenderedIndex(activeIndex);
      setActiveTab('metrics');
      setMounted(true);
      if (scrollBodyRef.current) {
        scrollBodyRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setEntered(true);
        });
      });
      return () => window.cancelAnimationFrame(raf);
    }

    setEntered(false);
    const timer = window.setTimeout(() => {
      setMounted(false);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [activeIndex]);

  // Body scroll lock & keyboard navigation (Esc, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && activeIndex !== null) {
        onSelectIndex((activeIndex + 1) % studies.length);
      } else if (e.key === 'ArrowLeft' && activeIndex !== null) {
        onSelectIndex((activeIndex - 1 + studies.length) % studies.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, activeIndex, studies.length, onClose, onSelectIndex]);

  if (!mounted) return null;

  const study = studies[renderedIndex] ?? studies[0];
  const displayNum = String(renderedIndex + 1).padStart(2, '0');
  const totalNum = String(studies.length).padStart(2, '0');

  const jumpToSection = (tab: DrawerSectionTab) => {
    setActiveTab(tab);
    const target =
      tab === 'metrics'
        ? metricsRef.current
        : tab === 'client'
        ? clientRef.current
        : archRef.current;
    if (target && scrollBodyRef.current) {
      const containerTop = scrollBodyRef.current.getBoundingClientRect().top;
      const targetTop = target.getBoundingClientRect().top;
      const nextScroll = scrollBodyRef.current.scrollTop + (targetTop - containerTop) - 20;
      scrollBodyRef.current.scrollTo({ top: Math.max(0, nextScroll), behavior: 'smooth' });
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        entered && isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={`${study.title} case study dossier`}
    >
      {/* Dimmed Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-ink/55 backdrop-blur-[2px]"
        aria-hidden="true"
      />

      {/* Right-Aligned Slide-Over Editorial Panel */}
      <aside
        onClick={(e) => e.stopPropagation()}
        className={`absolute inset-y-0 right-0 w-full max-w-2xl bg-light-surface text-light-on-surface paper-grid border-l border-light-outline-variant shadow-2xl flex flex-col transition-transform duration-[440ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          entered && isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Pinned Drawer Header */}
        <header className="shrink-0 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant px-6 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-label text-label-md text-electric-cobalt tabular-nums whitespace-nowrap">
              {displayNum} / {totalNum}
            </span>
            <span className="w-6 h-px bg-light-outline-variant shrink-0" aria-hidden="true" />
            <span className="font-label text-label-md text-light-on-surface-variant uppercase truncate">
              {study.industry} · {study.year}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-magnetic="0.28"
              onClick={() => onSelectIndex((renderedIndex - 1 + studies.length) % studies.length)}
              aria-label="Previous case study"
              className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-low inline-flex items-center justify-center text-light-on-surface hover:border-ink transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-magnetic="0.28"
              onClick={() => onSelectIndex((renderedIndex + 1) % studies.length)}
              aria-label="Next case study"
              className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-low inline-flex items-center justify-center text-light-on-surface hover:border-ink transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-magnetic="0.3"
              onClick={onClose}
              aria-label="Close case study drawer"
              className="w-9 h-9 ml-1 rounded-full border border-light-outline-variant bg-ink text-paper inline-flex items-center justify-center hover:bg-electric-cobalt hover:border-electric-cobalt transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Quick-Jump Editorial Sub-Nav Tabs */}
        <nav
          aria-label="Case study sections"
          className="shrink-0 bg-light-surface/90 border-b border-light-outline-variant px-6 sm:px-8 flex items-center gap-6"
        >
          {(
            [
              { id: 'metrics', label: '01 Metrics' },
              { id: 'client', label: '02 Client Background' },
              { id: 'architecture', label: '03 Architecture' },
            ] as const
          ).map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => jumpToSection(tab.id)}
                className={`py-3 font-label text-label-sm uppercase tracking-[0.08em] border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selected
                    ? 'border-electric-cobalt text-light-on-surface font-medium'
                    : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Scrollable Editorial Dossier Body */}
        <div
          ref={scrollBodyRef}
          className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 sm:py-8 flex flex-col gap-8"
        >
          {/* Project Hero Image */}
          <div className="rounded-md overflow-hidden border border-light-outline-variant bg-ink aspect-[16/10] shrink-0">
            <img
              src={study.image}
              alt={study.imageAlt}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${study.imagePosition ?? 'object-center'}`}
            />
          </div>

          {/* Title & Executive Summary */}
          <div className="flex flex-col gap-3">
            <h2 className="font-display text-[36px] leading-[1.08] sm:text-[46px] text-light-on-surface tracking-[-0.02em]">
              {study.title}
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              {study.summary}
            </p>
          </div>

          {/* 01 — ARCHITECTURE METRICS */}
          <div
            ref={metricsRef}
            className="border-t border-light-outline-variant pt-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                01 · Architecture Metrics
              </span>
              <span className="font-label text-label-sm text-electric-cobalt uppercase">
                Verified Production
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 border border-light-outline-variant rounded bg-light-surface-container-low divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant">
              {study.architectureMetrics.map((kpi, idx) => (
                <div key={kpi.label} className="p-4 flex flex-col gap-1">
                  <span
                    className={`font-display text-[34px] leading-none tabular-nums ${
                      idx === 0 ? 'text-electric-cobalt' : 'text-light-on-surface'
                    }`}
                  >
                    {kpi.value}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface uppercase mt-1">
                    {kpi.label}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {kpi.detail}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 02 — CLIENT BACKGROUND */}
          <div
            ref={clientRef}
            className="border-t border-light-outline-variant pt-6 flex flex-col gap-4"
          >
            <span className="font-label text-label-md text-light-on-surface-variant uppercase">
              02 · Client Background
            </span>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded border border-light-outline-variant bg-light-surface-container-low p-4">
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  Location
                </dt>
                <dd className="font-body text-body-md text-light-on-surface font-medium mt-0.5">
                  {study.clientBackground.location}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  Heritage
                </dt>
                <dd className="font-body text-body-md text-light-on-surface font-medium mt-0.5">
                  {study.clientBackground.established}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  Engagement
                </dt>
                <dd className="font-body text-body-md text-light-on-surface font-medium mt-0.5">
                  {study.clientBackground.engagement}
                </dd>
              </div>
            </dl>

            <p className="font-body text-body-md text-light-on-surface text-pretty">
              {study.clientBackground.overview}
            </p>

            {study.testimonial && (
              <blockquote className="rounded border-l-2 border-electric-cobalt bg-light-surface-container-low px-5 py-4 flex flex-col gap-2">
                <p className="font-body text-body-md text-light-on-surface italic text-pretty">
                  “{study.testimonial.quote}”
                </p>
                <footer className="font-label text-label-sm text-light-on-surface-variant">
                  — {study.testimonial.author}, {study.testimonial.role}
                </footer>
              </blockquote>
            )}
          </div>

          {/* 03 — TECHNICAL ARCHITECTURE */}
          <div
            ref={archRef}
            className="border-t border-light-outline-variant pt-6 flex flex-col gap-5"
          >
            <span className="font-label text-label-md text-light-on-surface-variant uppercase">
              03 · Technical Architecture
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-1.5">
                <h3 className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  Core Constraint
                </h3>
                <p className="font-body text-body-sm text-light-on-surface">
                  {study.challenge}
                </p>
              </div>
              <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-1.5">
                <h3 className="font-label text-label-sm text-electric-cobalt uppercase">
                  System Shipped
                </h3>
                <p className="font-body text-body-sm text-light-on-surface">
                  {study.architecture}
                </p>
              </div>
            </div>

            {/* Architecture Layer Specification Table */}
            <div className="rounded border border-light-outline-variant bg-light-surface-container-low divide-y divide-light-outline-variant">
              {study.architectureLayers.map((row) => (
                <div
                  key={row.layer}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4"
                >
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase shrink-0">
                    {row.layer}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface sm:text-right">
                    {row.spec}
                  </span>
                </div>
              ))}
            </div>

            <div className="font-label text-label-sm text-light-on-surface-variant">
              Deliverables: {study.deliverables.join(' · ')}
            </div>
          </div>
        </div>

        {/* Pinned Drawer Footer Actions */}
        <footer className="shrink-0 bg-light-surface/95 backdrop-blur-sm border-t border-light-outline-variant px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          {study.liveUrl ? (
            <a
              href={study.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic="0.24"
              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface px-4 py-2.5 font-body text-label-lg hover:border-ink transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span>Visit live site</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          ) : (
            <span />
          )}

          <button
            type="button"
            data-magnetic="0.24"
            onClick={() => onInquire(`Similar to ${study.title}`)}
            className="rounded-full bg-ink text-paper px-5 py-2.5 font-body text-label-lg hover:bg-electric-cobalt transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt"
          >
            Request similar scope
          </button>
        </footer>
      </aside>
    </div>
  );
}
