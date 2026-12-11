import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '../lib/router';
import Footer from '../components/Footer';
import './about.css';

gsap.registerPlugin(ScrollTrigger);

const PAGE_TITLE = 'About | manifestTechmedia';

const founders = [
  {
    number: '01',
    initials: 'OK',
    name: 'Oshim Kher',
    title: 'Co-founder & Chairman',
    role: 'EX-GOOGLE · PERFORMANCE MARKETING · FORBES 30U30',
    bio: "Oshim spent over half a decade inside Google's core ad algorithms team, engineering programmatic bidding protocols and AI attribution models. Having managed $200M+ in ad spend for 400+ businesses, he turns ad spend into predictable revenue systems.",
    stat1: { value: '$200M+', label: 'AD SPEND MANAGED' },
    stat2: { value: '400+', label: 'BUSINESSES SERVED' }
  },
  {
    number: '02',
    initials: 'AS',
    name: 'Aishwarya Soni',
    title: 'Co-founder & CEO',
    role: 'EX-OGILVY · BRAND STRATEGY · FORBES 30U30',
    bio: 'Aishwarya began her career at Ogilvy shaping global brand narratives and campaign positioning. At MTM, she bridges cinematic brand direction with direct-response psychological triggers — crafting high-converting VSLs and brand authority.',
    stat1: { value: 'OGILVY', label: 'BRAND LEGACY' },
    stat2: { value: 'FORBES 30U30', label: 'HONOREE' }
  }
];

export default function AboutPage({ onScheduleCall }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const previous = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previous;
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const ease = 'power3.out';

        gsap.from('.ab-h1-word', { yPercent: 110, duration: 1, ease, stagger: 0.12, delay: 0.1 });

        gsap.from('.ab-statement', {
          y: 36,
          opacity: 0,
          duration: 1,
          ease,
          scrollTrigger: { trigger: '.ab-statement-section', start: 'top 80%', once: true }
        });

        gsap.utils.toArray('.ab-row').forEach((row) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: row, start: 'top 85%', once: true }
          });
          const rule = row.querySelector('.ab-rule');
          if (rule) {
            tl.from(rule, { scaleX: 0, transformOrigin: 'left center', duration: 0.9, ease });
          }
          tl.from(row.querySelector('.ab-aside'), { y: 24, opacity: 0, duration: 0.8, ease }, rule ? '-=0.55' : 0)
            .from(row.querySelector('.ab-name'), { y: 24, opacity: 0, duration: 0.8, ease }, '-=0.55')
            .from(row.querySelector('.ab-role'), { y: 24, opacity: 0, duration: 0.8, ease }, '-=0.6')
            .from(row.querySelector('.ab-bio'), { y: 24, opacity: 0, duration: 0.8, ease }, '-=0.6')
            .from(row.querySelector('.ab-stats'), { y: 24, opacity: 0, duration: 0.8, ease }, '-=0.6');
        });

        gsap.from('.ab-closing > *', {
          y: 24,
          opacity: 0,
          duration: 0.9,
          ease,
          scrollTrigger: { trigger: '.ab-closing', start: 'top 90%', once: true }
        });
      });
    }, root);

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="ab-page">
      <section className="ab-hero" aria-labelledby="ab-h1">
        <h1 id="ab-h1" className="ab-h1">
          <span className="ab-h1-line">
            <span className="ab-h1-word">About</span>
          </span>{' '}
          <span className="ab-h1-line">
            <span className="ab-h1-word">
              us<span className="ab-dot" aria-hidden="true">.</span>
            </span>
          </span>
        </h1>
      </section>

      <section className="ab-statement-section" aria-labelledby="ab-statement">
        <h2 id="ab-statement" className="ab-statement">
          Founded in <span className="ab-accent">2019</span> by Oshim Kher and Aishwarya Soni.
        </h2>
      </section>

      <ol className="ab-list">
        {founders.map((f) => (
          <li key={f.name} className="ab-row">
            <div className="ab-rule" aria-hidden="true" />
            <div className="ab-row-inner">
              <div className="ab-aside">
                <div className="ab-label">
                  <span className="ab-num">{f.number}</span>
                  <span className="ab-title">{f.title}</span>
                </div>
                <div className="ab-avatar" aria-hidden="true">
                  {f.initials}
                </div>
              </div>

              <div className="ab-body">
                <h2 className="ab-name">{f.name}</h2>
                <p className="ab-role">{f.role}</p>
                <p className="ab-bio">{f.bio}</p>

                <div className="ab-stats">
                  <div>
                    <div className="ab-stat-value">{f.stat1.value}</div>
                    <div className="ab-stat-label">{f.stat1.label}</div>
                  </div>
                  <div>
                    <div className="ab-stat-value">{f.stat2.value}</div>
                    <div className="ab-stat-label">{f.stat2.label}</div>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <section className="ab-closing-section" aria-label="Schedule a call">
        <div className="ab-rule-static" aria-hidden="true" />
        <div className="ab-closing">
          <Link
            href="/book"
            className="ab-cta btn-book"
            onClick={(e) => {
              if (onScheduleCall) {
                e.preventDefault();
                onScheduleCall();
              }
            }}
          >
            <span>Book a Strategy Call</span>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M2 1 h5 v5 M7 1 L1 7" />
            </svg>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
