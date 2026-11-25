import React, { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Footer from '../components/Footer';
import './system.css';

gsap.registerPlugin(ScrollTrigger);

const PAGE_TITLE = 'What we do | Manifest Tech Media';

const services = [
  {
    number: '01',
    title: 'Ads',
    slug: 'ads',
    statement: 'We put you in front of the right people.',
    paragraph:
      'We run your ads on Instagram, Facebook, Google, and LinkedIn so the people most likely to buy see your offer. No more guessing who to reach.'
  },
  {
    number: '02',
    title: 'Funnels',
    slug: 'funnels',
    statement: 'We give them a clear path to buying.',
    paragraph:
      'A funnel is the page someone lands on after clicking your ad. We build it so they understand what you sell, trust it, and either buy or book a call.'
  },
  {
    number: '03',
    title: 'Email automations',
    slug: 'email-automations',
    statement: 'We follow up so nobody slips away.',
    paragraph:
      'Most people don’t buy the first time they see you. Automatic emails remind them, answer their doubts, and bring them back, without you sending anything by hand.'
  },
  {
    number: '04',
    title: 'AI automations',
    slug: 'ai-automations',
    statement: 'We put the repetitive work on autopilot.',
    paragraph:
      'AI assistants reply to new leads, ask the right questions, book calls, and keep your records updated, day and night. No enquiry sits waiting until morning.'
  },
  {
    number: '05',
    title: 'Social media',
    slug: 'social-media',
    statement: 'We keep you visible every day.',
    paragraph:
      'We plan and create your posts and reels, so when someone checks you out after seeing an ad, they find an active page that looks credible.'
  },
  {
    number: '06',
    title: 'Personal branding',
    slug: 'personal-branding',
    statement: 'We make people trust you before they talk to you.',
    paragraph:
      'We shape how you show up online, your story, your voice, your face, so you become the name people choose over the competition.'
  }
];

export default function SystemPage() {
  const rootRef = useRef(null);

  // Page title (restored on unmount)
  useEffect(() => {
    const previous = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previous;
    };
  }, []);

  // Always start at the top, via Lenis.
  useLayoutEffect(() => {
    if (window.lenis) window.lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const ease = 'power3.out';

        // Hero: each word slides up from a masked wrapper, once.
        gsap.from('.sys-h1-word', {
          yPercent: 110,
          duration: 1,
          ease,
          stagger: 0.12,
          delay: 0.1
        });
        gsap.from('.sys-hero-intro', {
          opacity: 0,
          y: 16,
          duration: 0.9,
          ease,
          delay: 0.65
        });

        // Items: rule draws left to right, then label, statement, paragraph rise.
        gsap.utils.toArray('.sys-row').forEach((row) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: row, start: 'top 85%', once: true }
          });
          tl.from(row.querySelector('.sys-rule'), {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.9,
            ease
          })
            .from(
              row.querySelector('.sys-label'),
              { y: 24, opacity: 0, duration: 0.8, ease },
              '-=0.55'
            )
            .from(
              row.querySelector('.sys-statement'),
              { y: 24, opacity: 0, duration: 0.8, ease },
              '-=0.55'
            )
            .from(
              row.querySelector('.sys-paragraph'),
              { y: 24, opacity: 0, duration: 0.8, ease },
              '-=0.55'
            );
        });
      });
    }, root);

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      ctx.revert(); // kills this page's tweens and ScrollTriggers
    };
  }, []);

  return (
    <div ref={rootRef} className="sys-page">
      <section className="sys-hero">
        <h1 className="sys-h1">
          <span className="sys-h1-line">
            <span className="sys-h1-word">What</span>
          </span>{' '}
          <span className="sys-h1-line">
            <span className="sys-h1-word">we</span>
          </span>{' '}
          <span className="sys-h1-line">
            <span className="sys-h1-word">
              do<span className="sys-dot" aria-hidden="true">.</span>
            </span>
          </span>
        </h1>
        <p className="sys-hero-intro">
          Everything it takes to get customers, in one place.
        </p>
      </section>

      <ol className="sys-list">
        {services.map((s) => (
          <li key={s.slug} className="sys-row" data-slug={s.slug}>
            <div className="sys-rule" aria-hidden="true" />
            <div className="sys-row-inner">
              <div className="sys-label">
                <span className="sys-num">{s.number}</span>
                <h2 className="sys-title">{s.title}</h2>
              </div>
              <div className="sys-body">
                <p className="sys-statement">{s.statement}</p>
                <p className="sys-paragraph">{s.paragraph}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="sys-end-rule" aria-hidden="true" />

      <Footer />
    </div>
  );
}
