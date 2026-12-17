import { PointerEvent, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpRight } from 'lucide-react';
import { CASE_STUDIES, SERVICES, ServiceCategory, ServiceOffering } from '../data/studioData';
import { CaseStudyDrawer } from './CaseStudyDrawer';

interface SectionTopicProps {
  onSelectTopic: (topic: string) => void;
}

const INITIAL_WORK_COUNT = 3;

export function SelectedWorkSection({ onSelectTopic }: SectionTopicProps) {
  const [activeCaseIndex, setActiveCaseIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [showAll, setShowAll] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  const visibleStudies = showAll ? CASE_STUDIES : CASE_STUDIES.slice(0, INITIAL_WORK_COUNT);
  const remainingCount = Math.max(0, CASE_STUDIES.length - INITIAL_WORK_COUNT);

  const handleToggleShowAll = () => {
    setShowAll((prev) => {
      const next = !prev;
      if (!next && sectionRef.current) {
        sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return next;
    });
  };

  const handleInquire = (topic: string) => {
    setActiveCaseIndex(null);
    onSelectTopic(topic);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* 02 SELECTED WORK */}
      <section
        ref={sectionRef}
        id="work"
        className="relative px-10 md:px-24 py-section border-t border-light-outline-variant"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex items-baseline justify-between mb-gutter-xl">
            <h2 className="font-title font-bold text-xl sm:text-2xl md:text-[1.75rem] tracking-[0.06em] uppercase text-light-on-surface">
              Selected Work
            </h2>
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              {String(visibleStudies.length).padStart(2, '0')} / {String(CASE_STUDIES.length).padStart(2, '0')} CASE STUDIES
            </span>
          </div>

          <div
            id="selected-work-grid"
            className="flex md:grid md:grid-cols-3 md:items-stretch gap-gutter-lg overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-4 md:pb-8"
          >
            {visibleStudies.map((study, idx) => (
              <button
                key={study.id}
                type="button"
                data-cursor="VIEW ↗"
                onClick={() => setActiveCaseIndex(idx)}
                aria-haspopup="dialog"
                className="work-card group text-left min-w-[280px] md:min-w-0 snap-start h-full flex flex-col rounded bg-light-surface-container-low border border-light-outline-variant overflow-hidden transition-transform duration-scroll-reveal ease-scroll-reveal hover:-translate-y-2 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt"
              >
                <div className="aspect-[4/3] w-full shrink-0 bg-ink text-paper relative overflow-hidden">
                  {!failedImages[study.id] ? (
                    <img
                      src={study.image}
                      alt={study.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [study.id]: true }))
                      }
                      className={`w-full h-full object-cover ${study.imagePosition ?? 'object-center'} transition-transform duration-scroll-reveal ease-scroll-reveal group-hover:scale-[1.03]`}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-gutter-lg bg-gradient-to-br from-ink to-dark-surface-container">
                      <span className="font-headline text-headline-md text-paper">
                        {study.title}
                      </span>
                    </div>
                  )}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute bottom-4 left-4 font-label text-label-sm text-paper/90">
                    {study.metric}
                  </span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-state-change absolute bottom-4 right-4 rounded-full bg-electric-cobalt text-on-electric-cobalt px-3 py-1 font-label text-label-md">
                    View
                  </span>
                </div>
                <header className="flex-1 w-full p-gutter-md flex flex-col justify-between gap-1.5">
                  <h3 className="font-headline text-headline-md leading-snug text-light-on-surface">
                    {study.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {study.industry} · {study.year}
                  </p>
                </header>
              </button>
            ))}
          </div>

          {remainingCount > 0 && (
            <div className="mt-6 md:mt-8 flex flex-col items-center">
              <button
                type="button"
                data-magnetic="0.22"
                aria-expanded={showAll}
                aria-controls="selected-work-grid"
                onClick={handleToggleShowAll}
                className="group inline-flex flex-col items-center gap-3 text-light-on-surface hover:text-electric-cobalt transition-colors duration-state-change cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt rounded-lg px-4 py-2"
              >
                <span className="font-label text-label-md uppercase tracking-[0.1em] whitespace-nowrap shrink-0">
                  {showAll
                    ? 'Show fewer case studies'
                    : `See more of our work (${String(remainingCount).padStart(2, '0')} more)`}
                </span>
                <span className="w-11 h-11 rounded-full border border-light-outline-variant bg-light-surface-container-low inline-flex items-center justify-center text-light-on-surface group-hover:border-electric-cobalt group-hover:bg-electric-cobalt group-hover:text-on-electric-cobalt transition-all duration-state-change">
                  {showAll ? (
                    <ArrowUp
                      className="w-4 h-4 transition-transform duration-state-change group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <ArrowDown
                      className="w-4 h-4 transition-transform duration-state-change group-hover:translate-y-0.5"
                      aria-hidden="true"
                    />
                  )}
                </span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Slide-Over Case Study Editorial Drawer */}
      <CaseStudyDrawer
        studies={CASE_STUDIES}
        activeIndex={activeCaseIndex}
        onSelectIndex={setActiveCaseIndex}
        onClose={() => setActiveCaseIndex(null)}
        onInquire={handleInquire}
      />
    </>
  );
}

function ServiceTiltCard({
  service,
  onSelect,
}: {
  service: ServiceOffering;
  onSelect: (title: string) => void;
}) {
  const cardRef = useRef<HTMLButtonElement | null>(null);

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const nx = relX / rect.width - 0.5;
    const ny = relY / rect.height - 0.5;

    const rotateX = (-ny * 7.5).toFixed(2);
    const rotateY = (nx * 7.5).toFixed(2);

    card.dataset.tilting = 'true';
    card.style.setProperty('--glow-x', `${relX.toFixed(1)}px`);
    card.style.setProperty('--glow-y', `${relY.toFixed(1)}px`);
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px) scale3d(1.012, 1.012, 1.012)`;
  };

  const handlePointerLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.dataset.tilting = 'false';
    card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px) scale3d(1, 1, 1)';
  };

  return (
    <button
      ref={cardRef}
      type="button"
      data-cursor="INQUIRE ↗"
      data-tilting="false"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={() => onSelect(service.title)}
      className="service-tilt-card group text-left h-full rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-md hover:border-electric-cobalt/80 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt"
    >
      {/* Subtle Pointer-Tracking Electric Cobalt Glow */}
      <span
        aria-hidden="true"
        className="service-tilt-glow pointer-events-none absolute inset-0 rounded"
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 mb-gutter-sm">
          <span className="font-label text-label-md text-electric-cobalt tabular-nums">
            {service.number}
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wide truncate">
            {service.category}
          </span>
        </div>
        <h3 className="font-headline text-[1.18rem] leading-snug text-light-on-surface group-hover:text-electric-cobalt transition-colors duration-state-change mb-gutter-xs">
          {service.title}
        </h3>
        <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
          {service.summary}
        </p>
      </div>

      <div className="relative z-10 border-t border-light-outline-variant pt-3 flex items-center justify-between font-label text-label-sm text-light-on-surface group-hover:text-electric-cobalt transition-colors duration-state-change">
        <span>Discuss service</span>
        <ArrowUpRight
          className="w-3.5 h-3.5 transition-transform duration-state-change group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
          aria-hidden="true"
        />
      </div>
    </button>
  );
}

const SERVICE_FILTERS: Array<'All' | ServiceCategory> = [
  'All',
  'Design & Brand',
  'Engineering',
  'AI & Data',
  'Enterprise & Security',
  'Growth',
];

export function ServicesSection({ onSelectTopic }: SectionTopicProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | ServiceCategory>('All');

  const filteredServices =
    activeCategory === 'All'
      ? SERVICES
      : SERVICES.filter((service) => service.category === activeCategory);

  const handleInquire = (topic: string) => {
    onSelectTopic(topic);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    /* 03 SERVICES */
    <section
      id="services"
      className="relative px-10 md:px-24 py-section border-t border-light-outline-variant"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg mb-gutter-xl">
          <div>
            <span className="block font-title font-bold text-lg sm:text-xl md:text-2xl tracking-[0.08em] uppercase text-light-on-surface mb-gutter-sm">
              Services
            </span>
            <h2 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              Full-spectrum digital capabilities
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter services by discipline"
            className="flex flex-wrap gap-2"
          >
            {SERVICE_FILTERS.map((filter) => {
              const isSelected = filter === activeCategory;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(filter)}
                  className={`px-3 py-1.5 rounded border font-label text-label-sm transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-ink text-paper border-ink'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:border-electric-cobalt hover:text-light-on-surface'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          {filteredServices.map((service) => (
            <ServiceTiltCard
              key={service.number}
              service={service}
              onSelect={handleInquire}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
