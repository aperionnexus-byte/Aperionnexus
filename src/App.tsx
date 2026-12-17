/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { AboutFaqContactFooter } from './components/AboutFaqContactFooter';
import { ArchitectureSection } from './components/ArchitectureSection';
import { EditorialCursor } from './components/EditorialCursor';
import { HeroEndWave } from './components/HeroEndWave';
import { HeroScrollFilm } from './components/HeroScrollFilm';
import { ManifestoSection } from './components/ManifestoSection';
import { NavbarAndOverlay } from './components/NavbarAndOverlay';
import { ProcessStudioSection } from './components/ProcessStudioSection';
import { SelectedWorkSection, ServicesSection } from './components/SelectedWorkAndServices';

export default function App() {
  const paperWorldRef = useRef<HTMLDivElement | null>(null);
  const [onPaperWorld, setOnPaperWorld] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('');

  useEffect(() => {
    let ticking = false;

    const updateNavContrast = () => {
      const el = paperWorldRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const reviewEl = document.getElementById('reviews');
      const onDarkReview = reviewEl
        ? reviewEl.getBoundingClientRect().top <= 48 && reviewEl.getBoundingClientRect().bottom > 48
        : false;
      setOnPaperWorld(rect.top <= 48 && !onDarkReview);
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateNavContrast();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateNavContrast();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="min-h-screen bg-ink text-paper">
      <EditorialCursor />
      <NavbarAndOverlay onPaperWorld={onPaperWorld} />

      <main>
        <HeroScrollFilm />

        {/* PAPER EDITORIAL BODY */}
        <div
          id="paper-world"
          ref={paperWorldRef}
          className="bg-light-surface text-light-on-surface paper-grid relative"
        >
          <HeroEndWave />
          <ManifestoSection />
          <SelectedWorkSection onSelectTopic={setSelectedTopic} />
          <ServicesSection onSelectTopic={setSelectedTopic} />
          <ArchitectureSection />
          <ProcessStudioSection />
          <AboutFaqContactFooter
            selectedTopic={selectedTopic}
            onClearTopic={() => setSelectedTopic('')}
          />
        </div>
      </main>
    </div>
  );
}
