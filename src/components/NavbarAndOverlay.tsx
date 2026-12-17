import { useEffect, useState } from 'react';
import { STUDIO_COPY } from '../data/studioData';
import { ambientEngine } from '../utils/ambientSound';

interface NavbarAndOverlayProps {
  onPaperWorld: boolean;
}

const MENU_ITEMS = [
  { index: '00', label: 'Hero', href: '#intro' },
  { index: '01', label: 'Intro', href: '#manifesto' },
  { index: '02', label: 'Work', href: '#work' },
  { index: '03', label: 'Services', href: '#services' },
  { index: '04', label: 'Problem Solving', href: '#how-it-works' },
  { index: '05', label: 'Inside The Process', href: '#system-zoom' },
  { index: '06', label: 'About', href: '#about' },
  { index: '07', label: 'Review', href: '#reviews' },
  { index: '08', label: 'FAQ', href: '#faq' },
  { index: '09', label: 'Contact Us', href: '#contact' },
];

export function NavbarAndOverlay({ onPaperWorld }: NavbarAndOverlayProps) {
  const [soundActive, setSoundActive] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      ambientEngine.stop();
    };
  }, []);

  const handleToggleSound = () => {
    const active = ambientEngine.toggle();
    setSoundActive(active);
  };

  return (
    <>
      {/* Fixed Top Navigation */}
      <header
        id="site-nav"
        className={`fixed top-0 inset-x-0 z-50 px-8 md:px-16 py-6 flex items-center justify-between transition-colors duration-state-change ease-state-change ${
          onPaperWorld
            ? 'text-ink bg-light-surface/90 backdrop-blur-sm'
            : 'text-paper'
        }`}
      >
        <a
          href="#intro"
          className="font-display text-headline-md tracking-tight whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt"
        >
          {STUDIO_COPY.brand}
        </a>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {/* Sound Toggle (Equaliser Bars) */}
          <button
            id="sound-toggle"
            type="button"
            data-magnetic="0.32"
            onClick={handleToggleSound}
            aria-label="Toggle ambient studio sound"
            aria-pressed={soundActive}
            title={soundActive ? 'Mute ambient studio sound' : 'Play ambient studio sound'}
            className={`w-10 h-10 rounded-full border inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:border-current focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt cursor-pointer ${
              soundActive
                ? 'eq-active border-electric-cobalt text-electric-cobalt'
                : 'border-graphite/40'
            }`}
          >
            <span className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
              <span className="eq-bar-1 w-0.5 h-3 bg-current origin-bottom transition-transform duration-state-change" />
              <span className="eq-bar-2 w-0.5 h-3.5 bg-current origin-bottom transition-transform duration-state-change" />
              <span className="eq-bar-3 w-0.5 h-2.5 bg-current origin-bottom transition-transform duration-state-change" />
            </span>
          </button>

          {/* Chat Bubble -> Jump to Contact */}
          <a
            href="#contact"
            data-magnetic="0.32"
            aria-label="Jump to contact section"
            title="Jump to contact"
            className="w-10 h-10 rounded-full border border-graphite/40 inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:border-current focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              aria-hidden="true"
            >
              <path d="M2.5 3.5h11v7.5H6l-3.5 2.5V3.5z" strokeLinejoin="round" />
            </svg>
          </a>

          {/* 3x3 Dot Grid -> Full-screen Menu */}
          <button
            id="menu-open"
            type="button"
            data-magnetic="0.32"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            className="w-10 h-10 rounded-full border border-graphite/40 inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:border-current focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <circle cx="3" cy="3" r="1.2" />
              <circle cx="8" cy="3" r="1.2" />
              <circle cx="13" cy="3" r="1.2" />
              <circle cx="3" cy="8" r="1.2" />
              <circle cx="8" cy="8" r="1.2" />
              <circle cx="13" cy="8" r="1.2" />
              <circle cx="3" cy="13" r="1.2" />
              <circle cx="8" cy="13" r="1.2" />
              <circle cx="13" cy="13" r="1.2" />
            </svg>
          </button>
        </div>
      </header>

      {/* Full-Screen Navigation Overlay */}
      {menuOpen && (
        <div
          id="menu-overlay"
          className="fixed inset-0 z-50 bg-ink text-paper flex flex-col justify-between px-8 md:px-16 py-8"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-headline-md">{STUDIO_COPY.brand}</span>
            <button
              id="menu-close"
              type="button"
              data-magnetic="0.32"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="w-10 h-10 rounded-full border border-dark-outline-variant inline-flex items-center justify-center hover:border-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt cursor-pointer"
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

          <nav className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg max-w-4xl my-auto">
            {MENU_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="menu-link group flex items-baseline py-2 border-b border-dark-outline-variant hover:border-electric-cobalt transition-colors"
              >
                <span className="font-headline text-headline-lg-mobile md:text-headline-lg group-hover:text-electric-cobalt transition-colors duration-state-change">
                  {item.label}
                </span>
              </a>
            ))}
          </nav>

          <div className="flex items-center justify-between text-dark-on-surface-variant font-label text-label-md">
            <a
              href={`mailto:${STUDIO_COPY.email}`}
              className="hover:text-paper transition-colors"
            >
              {STUDIO_COPY.email}
            </a>
            <span>{STUDIO_COPY.location}</span>
          </div>
        </div>
      )}
    </>
  );
}
