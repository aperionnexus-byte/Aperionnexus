import { FormEvent, useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, CheckCircle2 } from 'lucide-react';
import {
  FOUNDER_PORTRAIT_IMAGE,
  FaqItem,
  INITIAL_FAQS,
  STUDIO_COPY,
} from '../data/studioData';
import { ReviewScrollSection } from './ReviewScrollSection';

interface AboutFaqContactFooterProps {
  selectedTopic: string;
  onClearTopic: () => void;
}

const QUICK_PROMPTS = [
  'Do you build custom AI agents?',
  'What tech stack do you ship?',
  'Where is the studio based?',
];

function getStudioFaqReply(questionText: string): string {
  const q = questionText.toLowerCase();
  if (q.includes('ai') || q.includes('agent') || q.includes('llm')) {
    return 'Yes — we engineer deterministic agentic workflows with strict schema validation, human-in-the-loop review states, and automated evaluation suites.';
  }
  if (q.includes('stack') || q.includes('tech') || q.includes('react') || q.includes('typescript')) {
    return 'We ship TypeScript across the stack: React, Vite or Next.js, Node/Express APIs, PostgreSQL or Firestore, and clean Tailwind CSS design token systems.';
  }
  if (q.includes('where') || q.includes('based') || q.includes('nyc') || q.includes('new york')) {
    return 'Aperion Nexus is headquartered in New York City and partners directly with engineering and product teams across North America and Europe.';
  }
  return 'Great question. Our principals review every technical inquiry personally — send a brief note below and we will respond within one business day.';
}

export function AboutFaqContactFooter({
  selectedTopic,
  onClearTopic,
}: AboutFaqContactFooterProps) {
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const sky1Ref = useRef<SVGSVGElement | null>(null);
  const sky2Ref = useRef<SVGSVGElement | null>(null);

  const [portraitError, setPortraitError] = useState(false);
  const [faqs, setFaqs] = useState<FaqItem[]>(INITIAL_FAQS);
  const [customQuestion, setCustomQuestion] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    message: false,
  });
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submittedDetails, setSubmittedDetails] = useState<{
    name: string;
    email: string;
    topic: string;
  } | null>(null);

  // Clip-Path reveal for About portrait
  useEffect(() => {
    const el = portraitRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      el.classList.add('is-visible');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Footer NYC Skyline Parallax
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let ticking = false;
    const updateParallax = () => {
      const sky1 = sky1Ref.current;
      const sky2 = sky2Ref.current;
      if (!sky1 || !sky2) return;
      const scrollBottom =
        document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      const offset = Math.max(0, Math.min(40, scrollBottom * 0.08));
      sky1.style.transform = `translateY(${(offset * 0.8).toFixed(1)}px)`;
      sky2.style.transform = `translateY(${(offset * 0.4).toFixed(1)}px)`;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateParallax();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateParallax();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleAskQuestion = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    const newItem: FaqItem = {
      id: `faq-${Date.now()}`,
      question: trimmed,
      answer: getStudioFaqReply(trimmed),
    };
    setFaqs((prev) => [...prev, newItem]);
    setCustomQuestion('');
  };

  const handleFaqSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleAskQuestion(customQuestion);
  };

  const validateName = (val: string): string => {
    const trimmed = val.trim();
    if (!trimmed) return 'Please enter your name.';
    if (trimmed.length < 2) return 'Name must be at least 2 characters.';
    return '';
  };

  const validateEmail = (val: string): string => {
    const trimmed = val.trim();
    if (!trimmed) return 'Please enter your email address.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      return 'Please enter a valid work email (e.g. you@company.com).';
    }
    return '';
  };

  const validateMessage = (val: string): string => {
    const trimmed = val.trim();
    if (!trimmed) return 'Please tell us briefly what you are building.';
    if (trimmed.length < 12) {
      return `Please share a little more detail (${12 - trimmed.length} more characters).`;
    }
    return '';
  };

  const nameErrorRaw = validateName(name);
  const emailErrorRaw = validateEmail(email);
  const messageErrorRaw = validateMessage(message);

  const showNameError = (touched.name || submitAttempted) && Boolean(nameErrorRaw);
  const showEmailError = (touched.email || submitAttempted) && Boolean(emailErrorRaw);
  const showMessageError = (touched.message || submitAttempted) && Boolean(messageErrorRaw);

  const nameValid = touched.name && !nameErrorRaw;
  const emailValid = touched.email && !emailErrorRaw;
  const messageValid = touched.message && !messageErrorRaw;

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setTouched({ name: true, email: true, message: true });

    if (nameErrorRaw || emailErrorRaw || messageErrorRaw) {
      return;
    }

    setSubmittedDetails({
      name: name.trim(),
      email: email.trim(),
      topic: selectedTopic,
    });
    setName('');
    setEmail('');
    setMessage('');
    setTouched({ name: false, email: false, message: false });
    setSubmitAttempted(false);
    onClearTopic();
  };

  const handleResetContact = () => {
    setSubmittedDetails(null);
    setTouched({ name: false, email: false, message: false });
    setSubmitAttempted(false);
  };

  return (
    <>
      {/* ABOUT */}
      <section
        id="about"
        className="relative px-10 md:px-24 py-section border-t border-light-outline-variant"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-center">
          <div className="md:col-span-5">
            <div
              ref={portraitRef}
              className="clip-reveal aspect-[4/5] rounded bg-light-surface-container border border-light-outline-variant overflow-hidden"
            >
              {!portraitError ? (
                <img
                  src={FOUNDER_PORTRAIT_IMAGE}
                  alt="Aperion Nexus creative director and systems architect reviewing architectural schematics in New York"
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-gutter-lg">
                  <span className="font-label text-label-md text-light-on-surface-variant text-center">
                    Aperion Nexus Studio · New York
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col gap-gutter-md">
            <span className="font-title font-bold text-lg sm:text-xl md:text-2xl tracking-[0.08em] uppercase text-light-on-surface">
              About
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
              Creativity meets digital architecture.
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              Established in 2024, Aperion Nexus is a strategy-first digital agency crafting custom web platforms, headless Shopify storefronts, mobile applications, and performance growth systems. No reskinned templates—just sub-second engineering built to drive real business growth.
            </p>
          </div>
        </div>
      </section>

      {/* 07 REVIEW (PINNED 3D Z-DEPTH SCROLL REEL) */}
      <ReviewScrollSection />

      {/* FAQ (CHAT-STYLE) */}
      <section
        id="faq"
        className="relative px-10 md:px-24 py-section border-t border-light-outline-variant"
      >
        <div className="max-w-3xl mx-auto">
          <h2 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface mb-gutter-xl">
            Ask us anything.
          </h2>

          <div id="faq-chat" className="flex flex-col gap-gutter-lg">
            {faqs.map((item) => (
              <div key={item.id} className="flex flex-col gap-gutter-sm">
                <div className="self-end max-w-md rounded-lg bg-ink text-paper px-gutter-md py-gutter-sm font-body text-body-md">
                  {item.question}
                </div>
                <div className="faq-answer self-start max-w-lg rounded-lg bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface">
                  {item.answer}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive FAQ Question Prompt */}
          <div className="mt-gutter-xl pt-gutter-lg border-t border-light-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleAskQuestion(prompt)}
                  className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface hover:border-electric-cobalt hover:text-electric-cobalt transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleFaqSubmit} className="flex items-center gap-gutter-sm mt-1">
              <input
                type="text"
                value={customQuestion}
                onChange={(e) => setCustomQuestion(e.target.value)}
                placeholder="Ask a question about engagement, timeline, or architecture..."
                aria-label="Ask a studio question"
                className="flex-1 rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-electric-cobalt focus:outline-none"
              />
              <button
                type="submit"
                data-magnetic="0.24"
                className="rounded bg-ink text-paper px-gutter-md py-gutter-sm font-label text-label-md hover:bg-electric-cobalt transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ask
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* CONTACT US */}
      <section
        id="contact"
        className="relative px-10 md:px-24 py-section border-t border-light-outline-variant"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
          <div className="md:col-span-5 flex flex-col justify-between gap-gutter-lg">
            <div>
              <h2 className="font-display text-display-xl-mobile md:text-display-lg text-light-on-surface mb-gutter-md">
                Let&apos;s talk
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Direct inquiries:{' '}
                <a
                  href={`mailto:${STUDIO_COPY.email}`}
                  className="text-light-on-surface font-medium underline underline-offset-4 hover:text-electric-cobalt transition-colors"
                >
                  {STUDIO_COPY.email}
                </a>
              </p>
            </div>

            <div className="flex flex-col gap-gutter-xs font-label text-label-md text-light-on-surface-variant">
              {STUDIO_COPY.socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="w-fit hover:text-light-on-surface transition-colors"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-7">
            {submittedDetails ? (
              <div
                id="contact-status"
                role="status"
                aria-live="polite"
                className="rounded-lg border border-electric-cobalt/35 bg-light-surface-container-low p-gutter-xl flex flex-col gap-gutter-lg shadow-[0_14px_36px_rgba(47,91,255,0.08)]"
              >
                <div className="flex items-start justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm">
                    <span
                      className="w-10 h-10 rounded-full bg-electric-cobalt/12 text-electric-cobalt inline-flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </span>
                    <div>
                      <span className="block font-label text-label-sm uppercase tracking-wider text-electric-cobalt">
                        Brief Confirmed
                      </span>
                      <h3 className="font-headline text-headline-md text-light-on-surface leading-tight">
                        Thank you, {submittedDetails.name}.
                      </h3>
                    </div>
                  </div>
                </div>

                <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                  We have received your project inquiry and sent a confirmation note to{' '}
                  <span className="text-light-on-surface font-medium">{submittedDetails.email}</span>.
                  Our principals review every brief directly and will follow up within one business day.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
                  <div>
                    <span className="block font-label text-label-sm uppercase text-light-on-surface-variant">
                      Response Window
                    </span>
                    <span className="font-body text-body-md font-medium text-light-on-surface tabular-nums">
                      Within 24 hours
                    </span>
                  </div>
                  <div>
                    <span className="block font-label text-label-sm uppercase text-light-on-surface-variant">
                      Assigned Team
                    </span>
                    <span className="font-body text-body-md font-medium text-light-on-surface">
                      Architecture &amp; Strategy
                    </span>
                  </div>
                  <div>
                    <span className="block font-label text-label-sm uppercase text-light-on-surface-variant">
                      Focus Area
                    </span>
                    <span className="font-body text-body-md font-medium text-light-on-surface">
                      {submittedDetails.topic || 'General Consultation'}
                    </span>
                  </div>
                </div>

                <div className="pt-gutter-xs">
                  <button
                    type="button"
                    data-magnetic="0.24"
                    onClick={handleResetContact}
                    className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface px-5 py-2 font-label text-label-md text-light-on-surface hover:border-electric-cobalt hover:text-electric-cobalt transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
              <form
                id="contact-form"
                onSubmit={handleContactSubmit}
                noValidate
                className="flex flex-col gap-gutter-md"
              >
                {selectedTopic && (
                  <div className="flex items-center justify-between px-gutter-md py-gutter-xs rounded border border-electric-cobalt/40 bg-light-surface-container-low">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Topic: {selectedTopic}
                    </span>
                    <button
                      type="button"
                      onClick={onClearTopic}
                      className="font-label text-label-sm text-light-on-surface-variant hover:text-ink cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}

                {/* Floating Label: Name */}
                <div className="flex flex-col gap-1.5">
                  <div className="relative">
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (!touched.name && e.target.value.length > 0) {
                          setTouched((prev) => ({ ...prev, name: true }));
                        }
                      }}
                      onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                      placeholder=" "
                      aria-invalid={showNameError}
                      aria-describedby={showNameError ? 'contact-name-error' : undefined}
                      className={`peer w-full rounded bg-light-surface-container-low border px-gutter-md pt-6 pb-2 pr-10 font-body text-body-md text-light-on-surface placeholder-transparent transition-colors duration-state-change focus:outline-none ${
                        showNameError
                          ? 'border-red-600 focus:border-red-600'
                          : nameValid
                          ? 'border-electric-cobalt/50 focus:border-electric-cobalt'
                          : 'border-light-outline-variant focus:border-electric-cobalt'
                      }`}
                    />
                    <label
                      htmlFor="contact-name"
                      className={`pointer-events-none absolute left-4 top-2 font-label text-label-sm uppercase tracking-wider transition-all duration-150 origin-left peer-placeholder-shown:top-4 peer-placeholder-shown:text-body-md peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:font-body peer-focus:top-2 peer-focus:text-label-sm peer-focus:uppercase peer-focus:tracking-wider peer-focus:font-label ${
                        showNameError
                          ? 'text-red-700 peer-focus:text-red-700'
                          : 'text-light-on-surface-variant peer-focus:text-electric-cobalt'
                      }`}
                    >
                      Your name
                    </label>
                    {nameValid && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-electric-cobalt"
                      >
                        <Check className="w-4 h-4" />
                      </span>
                    )}
                    {showNameError && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-red-600"
                      >
                        <AlertCircle className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                  {showNameError && (
                    <p id="contact-name-error" role="alert" className="font-body text-body-sm text-red-700">
                      {nameErrorRaw}
                    </p>
                  )}
                </div>

                {/* Floating Label: Email */}
                <div className="flex flex-col gap-1.5">
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-[22px] text-light-on-surface-variant"
                    >
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      >
                        <rect x="2" y="3.5" width="12" height="9" rx="1.5" />
                        <path d="M2.5 4.5L8 8.5l5.5-4" />
                      </svg>
                    </span>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      inputMode="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (!touched.email && e.target.value.includes('@')) {
                          setTouched((prev) => ({ ...prev, email: true }));
                        }
                      }}
                      onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                      placeholder=" "
                      aria-invalid={showEmailError}
                      aria-describedby={showEmailError ? 'contact-email-error' : undefined}
                      className={`peer w-full rounded bg-light-surface-container-low border pl-10 pr-10 pt-6 pb-2 font-body text-body-md text-light-on-surface placeholder-transparent transition-colors duration-state-change focus:outline-none ${
                        showEmailError
                          ? 'border-red-600 focus:border-red-600'
                          : emailValid
                          ? 'border-electric-cobalt/50 focus:border-electric-cobalt'
                          : 'border-light-outline-variant focus:border-electric-cobalt'
                      }`}
                    />
                    <label
                      htmlFor="contact-email"
                      className={`pointer-events-none absolute left-10 top-2 font-label text-label-sm uppercase tracking-wider transition-all duration-150 origin-left peer-placeholder-shown:top-4 peer-placeholder-shown:text-body-md peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:font-body peer-focus:top-2 peer-focus:text-label-sm peer-focus:uppercase peer-focus:tracking-wider peer-focus:font-label ${
                        showEmailError
                          ? 'text-red-700 peer-focus:text-red-700'
                          : 'text-light-on-surface-variant peer-focus:text-electric-cobalt'
                      }`}
                    >
                      Work email
                    </label>
                    {emailValid && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-electric-cobalt"
                      >
                        <Check className="w-4 h-4" />
                      </span>
                    )}
                    {showEmailError && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-red-600"
                      >
                        <AlertCircle className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                  {showEmailError && (
                    <p id="contact-email-error" role="alert" className="font-body text-body-sm text-red-700">
                      {emailErrorRaw}
                    </p>
                  )}
                </div>

                {/* Floating Label: Message */}
                <div className="flex flex-col gap-1.5">
                  <div className="relative">
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (!touched.message && e.target.value.trim().length >= 4) {
                          setTouched((prev) => ({ ...prev, message: true }));
                        }
                      }}
                      onBlur={() => setTouched((prev) => ({ ...prev, message: true }))}
                      placeholder=" "
                      aria-invalid={showMessageError}
                      aria-describedby={showMessageError ? 'contact-message-error' : undefined}
                      className={`peer w-full rounded bg-light-surface-container-low border px-gutter-md pt-7 pb-3 font-body text-body-md text-light-on-surface placeholder-transparent transition-colors duration-state-change focus:outline-none ${
                        showMessageError
                          ? 'border-red-600 focus:border-red-600'
                          : messageValid
                          ? 'border-electric-cobalt/50 focus:border-electric-cobalt'
                          : 'border-light-outline-variant focus:border-electric-cobalt'
                      }`}
                    />
                    <label
                      htmlFor="contact-message"
                      className={`pointer-events-none absolute left-4 top-2.5 font-label text-label-sm uppercase tracking-wider transition-all duration-150 origin-left peer-placeholder-shown:top-4 peer-placeholder-shown:text-body-md peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:font-body peer-focus:top-2.5 peer-focus:text-label-sm peer-focus:uppercase peer-focus:tracking-wider peer-focus:font-label ${
                        showMessageError
                          ? 'text-red-700 peer-focus:text-red-700'
                          : 'text-light-on-surface-variant peer-focus:text-electric-cobalt'
                      }`}
                    >
                      Tell us what you are building
                    </label>
                    {messageValid && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 top-3.5 text-electric-cobalt"
                      >
                        <Check className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    {showMessageError ? (
                      <p id="contact-message-error" role="alert" className="font-body text-body-sm text-red-700">
                        {messageErrorRaw}
                      </p>
                    ) : (
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {messageValid ? 'Looks good — ready to send' : 'Scope, timeline, or goals'}
                      </span>
                    )}
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums shrink-0">
                      {message.trim().length} chars
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-gutter-xs">
                  <button
                    type="submit"
                    data-magnetic="0.24"
                    className="group inline-flex items-center gap-gutter-sm rounded-full bg-ink text-paper pl-1.5 pr-4 py-1.5 border border-dark-outline-variant transition-transform duration-pill-roll ease-pill-roll hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-cobalt cursor-pointer whitespace-nowrap shrink-0"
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
                        send message
                      </span>
                      <span
                        aria-hidden="true"
                        className="font-body text-label-lg lowercase leading-5 transition-transform duration-pill-roll ease-pill-roll group-hover:-translate-y-full"
                      >
                        send message
                      </span>
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FOOTER WITH 3-LAYER NEW YORK SKYLINE SILHOUETTE */}
      <footer className="relative border-t border-light-outline-variant pt-16 overflow-hidden">
        <div className="px-10 md:px-24 max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md pb-12">
          <span className="font-display text-headline-md text-light-on-surface">
            {STUDIO_COPY.brand}
          </span>
          <nav className="flex flex-wrap gap-gutter-md font-body text-body-sm text-light-on-surface-variant">
            <a href="#manifesto" className="hover:text-light-on-surface whitespace-nowrap">
              Intro
            </a>
            <a href="#work" className="hover:text-light-on-surface whitespace-nowrap">
              Work
            </a>
            <a href="#services" className="hover:text-light-on-surface whitespace-nowrap">
              Services
            </a>
            <a href="#how-it-works" className="hover:text-light-on-surface whitespace-nowrap">
              Problem Solving
            </a>
            <a href="#system-zoom" className="hover:text-light-on-surface whitespace-nowrap">
              Process
            </a>
            <a href="#about" className="hover:text-light-on-surface whitespace-nowrap">
              About
            </a>
            <a href="#reviews" className="hover:text-light-on-surface whitespace-nowrap">
              Review
            </a>
            <a href="#faq" className="hover:text-light-on-surface whitespace-nowrap">
              FAQ
            </a>
            <a href="#contact" className="hover:text-light-on-surface whitespace-nowrap">
              Contact Us
            </a>
          </nav>
          <span className="font-label text-label-md text-light-on-surface-variant">
            © 2026 {STUDIO_COPY.brand}
          </span>
        </div>

        {/* 3-Layer Flat-Colour New York Skyline Silhouette */}
        <div
          className="relative w-full h-36 sm:h-48 overflow-hidden pointer-events-none select-none"
          aria-hidden="true"
        >
          <svg
            id="skyline-layer-1"
            ref={sky1Ref}
            className="absolute inset-x-0 bottom-0 w-full h-full will-change-transform"
            viewBox="0 0 1440 200"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 200V150H60V120H110V155H160V95H200V140H260V105H305V145H360V70H395V45H402V70H425V135H490V110H540V150H610V80H650V130H710V30H720V10H724V30H740V125H810V95H865V140H930V75H980V135H1050V100H1105V145H1170V65H1210V120H1280V90H1340V145H1440V200H0Z"
              fill="#D9D6CE"
            />
          </svg>
          <svg
            id="skyline-layer-2"
            ref={sky2Ref}
            className="absolute inset-x-0 bottom-0 w-full h-full will-change-transform"
            viewBox="0 0 1440 200"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 200V168H90V135H145V170H220V118H275V160H340V125H385V165H460V95H510V155H580V110H640V162H705V88H755V155H840V115H895V165H970V102H1030V155H1120V122H1180V168H1260V110H1320V162H1390V130H1440V200H0Z"
              fill="#6E6E6E"
            />
          </svg>
          <svg
            id="skyline-layer-3"
            className="absolute inset-x-0 bottom-0 w-full h-full will-change-transform"
            viewBox="0 0 1440 200"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 200V182H120V160H185V185H290V148H350V180H440V155H505V185H600V145H660V182H770V138H830V180H920V152H990V185H1090V158H1160V182H1250V145H1310V184H1440V200H0Z"
              fill="#0E0E10"
            />
          </svg>
        </div>
      </footer>
    </>
  );
}
