import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ClientMediaRows from './ClientMediaRows';
import { Link } from '../lib/router';
import { isDebugMode } from '../lib/hitch';
import { revealDuration, revealStagger, softerEase } from '../lib/scrollPace';

gsap.registerPlugin(ScrollTrigger);

export default function WhyChooseUs() {
  const sectionRef = useRef(null);
  const heroRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    const hero = heroRef.current;
    if (!el || !hero) return;

    const isReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) return;

    const DEBUG = isDebugMode();
    const ctx = gsap.context(() => {
      gsap.from(hero.children, {
        y: 35,
        opacity: 0,
        duration: revealDuration(0.7),
        stagger: revealStagger(0.12),
        ease: softerEase('power3.out'),
        scrollTrigger: {
          trigger: el,
          start: 'top 75%',
          once: true,
          markers: DEBUG,
          invalidateOnRefresh: true
        }
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="why-choose-us"
      style={{
        position: 'relative',
        zIndex: 10,
        width: '100%',
        backgroundColor: 'var(--color-bg)',
        color: '#181818',
        padding: '140px 2.5rem 120px',
        boxSizing: 'border-box'
      }}
    >
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* HERO */}
        <div ref={heroRef} style={{ marginBottom: '5rem', willChange: 'transform, opacity' }}>
          <h2
            style={{
              fontFamily: 'var(--font-intro)',
              fontSize: 'clamp(3.2rem, 7vw, 6.2rem)',
              fontWeight: 900,
              letterSpacing: '-0.04em',
              lineHeight: 0.92,
              color: '#181818',
              textTransform: 'uppercase',
              margin: '0 0 1.5rem 0',
              maxWidth: '900px'
            }}
          >
            What <span style={{ color: 'var(--color-accent-burgundy, #7A2331)' }}>clients</span><br />
            say about us
          </h2>
          <p
            style={{
              fontSize: 'clamp(1.1rem, 2vw, 1.6rem)',
              fontWeight: 400,
              color: 'rgba(24, 24, 24, 0.7)',
              margin: 0
            }}
          >
            Don’t take our word for it.
          </p>
        </div>

        {/* CLIENT MEDIA ROWS */}
        <ClientMediaRows />

        <div style={{ textAlign: 'center', marginTop: '6rem' }}>
          <p
            style={{
              fontFamily: 'var(--font-intro)',
              fontSize: 'clamp(2rem, 4.5vw, 3.6rem)',
              fontWeight: 900,
              letterSpacing: '-0.04em',
              lineHeight: 0.95,
              color: '#181818',
              textTransform: 'uppercase',
              margin: '0 0 2rem 0'
            }}
          >
            Your screenshot could be next.
          </p>
          <Link
            href="/book"
            className="btn-book"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '0.9rem 2.2rem',
              borderRadius: '9999px',
              fontFamily: 'var(--font-body)',
              fontSize: '0.8rem',
              fontWeight: 800,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              textDecoration: 'none'
            }}
          >
            Book a Strategy Call
          </Link>
        </div>
      </div>

      <style>{`
        @media (min-width: 768px) and (prefers-reduced-motion: no-preference) {
          #why-choose-us {
            margin-top: -100svh !important;
            position: relative !important;
            z-index: 10 !important;
          }
          #why-choose-us::before {
            content: '';
            position: absolute;
            top: -28px;
            left: 0;
            right: 0;
            height: 28px;
            background: linear-gradient(to top, rgba(0, 0, 0, 0.16), transparent);
            pointer-events: none;
          }
        }
      `}</style>
    </section>
  );
}
