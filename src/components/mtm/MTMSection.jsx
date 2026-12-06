import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { playIntro } from '../../lib/animations';
import { Link, assetUrl } from '../../lib/router';
import { scaleScrub } from '../../lib/scrollPace';

gsap.registerPlugin(ScrollTrigger);

const isDebugMode = () =>
  typeof window !== 'undefined' &&
  (window.location.search.includes('debug=true') || window.location.search.includes('debug=1'));

export default function MTMSection({ sequenceState }) {
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);

  // 1. Entrance animation on page load (starts when sequenceState === 'completed')
  useEffect(() => {
    const el = sectionRef.current;
    const content = contentRef.current;
    if (!el || !content) return;

    if (sequenceState !== 'completed') return;

    const isReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let fallbackTimer = null;
    let hardTimeout = null;

    const unlock = () => {
      document.body.style.overflow = '';
      if (window.lenis) {
        window.lenis.start();
        window.lenis.resize();
      }
      ScrollTrigger.refresh();
    };

    // Apply scroll lock during load entrance (max ~1.5s, hard timeout 2s) if motion allowed
    if (!isReduced) {
      document.body.style.overflow = 'hidden';
      if (window.lenis) window.lenis.stop();

      fallbackTimer = setTimeout(unlock, 1500);
      hardTimeout = setTimeout(unlock, 2000);

      const handleVisibilityChange = () => {
        if (document.hidden) unlock();
      };
      window.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('error', unlock);

      document.fonts.ready.then(() => {
        playIntro(content, {
          onComplete: () => {
            clearTimeout(fallbackTimer);
            clearTimeout(hardTimeout);
            unlock();
          }
        });
      });

      return () => {
        if (fallbackTimer) clearTimeout(fallbackTimer);
        if (hardTimeout) clearTimeout(hardTimeout);
        window.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('error', unlock);
        unlock();
      };
    } else {
      document.fonts.ready.then(() => {
        playIntro(content);
      });
    }
  }, [sequenceState]);

  // 2. MTM Exit Scrub Animation as user scrolls from MTM to Hello
  // y: 0 -> -40, opacity: 1 -> 0.3, scrub: 0.5, trigger: top top -> bottom top
  useEffect(() => {
    const el = sectionRef.current;
    const content = contentRef.current;
    if (!el || !content) return;

    const DEBUG = isDebugMode();
    const mm = gsap.matchMedia();

    mm.add(
      {
        isMotionAllowed: '(prefers-reduced-motion: no-preference)',
        isReduced: '(prefers-reduced-motion: reduce)'
      },
      (context) => {
        const { isMotionAllowed } = context.conditions;
        if (!isMotionAllowed) return;

        gsap.to(content, {
          y: -40,
          opacity: 0.3,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom top',
            scrub: scaleScrub(0.5),
            markers: DEBUG,
            invalidateOnRefresh: true
          }
        });
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="mtm"
      style={{
        position: 'relative',
        zIndex: 2,
        width: '100%',
        minHeight: '100svh',
        height: '100vh',
        backgroundColor: '#0F1017',
        backgroundImage: `url("${assetUrl('/images/mtm-bg-2.jpg')}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 2rem',
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}
    >
      {/* Soft radial gradient + 20% base dim + subtle edge vignette for crisp legibility */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.2)), radial-gradient(ellipse 65% 65% at 50% 48%, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0) 65%), radial-gradient(ellipse at center, transparent 55%, rgba(0, 0, 0, 0.25) 100%)',
          pointerEvents: 'none',
          zIndex: 1
        }}
      />

      <div
        ref={contentRef}
        className="mtm-content-container"
        style={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          maxWidth: '900px',
          margin: '-3.5vh auto 0 auto',
          willChange: 'transform, opacity'
        }}
      >
        {/* Single Page H1 for Accessibility & SEO */}
        <h1
          ref={titleRef}
          className="animate-item"
          style={{
            fontFamily: "'Familjen Grotesk', sans-serif",
            fontSize: 'var(--fs-hero-title, clamp(3.5rem, 6.8vw, 6.5rem))',
            fontWeight: 700,
            letterSpacing: '-0.03em',
            lineHeight: 1.04,
            color: '#FFFFFF',
            textShadow: '0 2px 24px rgba(0, 0, 0, 0.35)',
            textTransform: 'uppercase',
            margin: '0 0 16px 0',
            opacity: 0,
            transform: 'translateY(12px)',
            willChange: 'transform, opacity'
          }}
        >
          MANIFEST<br />
          TECH MEDIA
        </h1>

        <p
          ref={subtitleRef}
          className="animate-item"
          style={{
            fontFamily: 'var(--font-mono, monospace)',
            fontSize: 'var(--fs-hero-tagline, clamp(0.78rem, 1.05vw, 0.92rem))',
            fontWeight: 600,
            letterSpacing: '0.2em',
            color: 'rgba(255, 255, 255, 0.86)',
            textTransform: 'uppercase',
            margin: '0 0 16px 0',
            opacity: 0,
            transform: 'translateY(12px)',
            willChange: 'transform, opacity'
          }}
        >
          We turn clicks into customers.
        </p>

        <p
          className="animate-item"
          style={{
            fontFamily: 'var(--font-body, sans-serif)',
            fontSize: 'var(--fs-hero-body, clamp(0.98rem, 1.2vw, 1.125rem))',
            lineHeight: 1.6,
            color: 'rgba(255, 255, 255, 0.92)',
            maxWidth: '620px',
            textWrap: 'balance',
            margin: '0 auto 32px auto',
            opacity: 0,
            transform: 'translateY(12px)',
            willChange: 'transform, opacity'
          }}
        >
          We run your ads, funnels, email automations, AI automations, social media, and personal brand under one roof, so every channel feeds the next sale.
        </p>

        <div
          className="animate-item"
          style={{
            opacity: 0,
            transform: 'translateY(12px)',
            willChange: 'transform, opacity'
          }}
        >
          <Link
            href="/book"
            className="nav-cta-btn btn-book btn-book--on-dark"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '0.9rem 2.15rem',
              borderRadius: '9999px',
              fontFamily: 'var(--font-body)',
              fontSize: '0.8rem',
              fontWeight: 700,
              letterSpacing: '0.11em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            <span>Book a Strategy Call</span>
            <svg className="cta-arrow" viewBox="0 0 10 10" style={{ width: '12px', height: '12px' }}>
              <path d="M2 1 h5 v5 M7 1 L1 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Link>
          <p
            style={{
              fontFamily: 'var(--font-body, sans-serif)',
              fontSize: '0.85rem',
              color: 'rgba(255, 255, 255, 0.6)',
              margin: '0.85rem 0 0 0',
              letterSpacing: '0.02em'
            }}
          >
            
          </p>
        </div>
      </div>
    </section>
  );
}
