import React, { useState, useEffect } from 'react';
import { Link, useRouter } from '../lib/router';
import { useIntro } from '../lib/introContext';

export default function MobileStickyBar({ onScheduleCall }) {
  const { pathname } = useRouter();
  const { isIntroPlaying } = useIntro();
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [footerInView, setFooterInView] = useState(false);

  // Monitor scroll position on mobile viewports only to show bar after hero scrolls past
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mq = window.matchMedia('(max-width: 767px)');
    let rafId = null;
    let listening = false;

    const evaluateScroll = () => {
      rafId = null;
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const threshold = Math.min(window.innerHeight * 0.65, 450);
      const next = scrollY > threshold;
      setScrolledPastHero((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(evaluateScroll);
    };

    const syncListeners = () => {
      if (mq.matches && !listening) {
        evaluateScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        listening = true;
      } else if (!mq.matches && listening) {
        window.removeEventListener('scroll', onScroll);
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        listening = false;
        setScrolledPastHero(false);
      }
    };

    syncListeners();
    if (mq.addEventListener) {
      mq.addEventListener('change', syncListeners);
    } else if (mq.addListener) {
      mq.addListener(syncListeners);
    }

    return () => {
      if (listening) {
        window.removeEventListener('scroll', onScroll);
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (mq.removeEventListener) {
        mq.removeEventListener('change', syncListeners);
      } else if (mq.removeListener) {
        mq.removeListener(syncListeners);
      }
    };
  }, [pathname]);

  // Observer to hide bar when footer is in view (prevents covering footer text)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let observer = null;
    const findAndObserveFooter = () => {
      const footer = document.querySelector('footer') || document.getElementById('footer');
      if (footer && 'IntersectionObserver' in window) {
        observer = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            setFooterInView(entry.isIntersecting);
          },
          { threshold: 0.05 }
        );
        observer.observe(footer);
      }
    };

    findAndObserveFooter();

    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, [pathname]);

  // Hidden during intro or on /book
  if (isIntroPlaying || pathname === '/book') {
    return null;
  }

  const isVisible = scrolledPastHero && !footerInView;

  return (
    <aside
      className="mobile-sticky-bar"
      aria-label="Mobile booking action"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        width: '100%',
        zIndex: 998,
        padding: '0.75rem 1.25rem calc(0.75rem + env(safe-area-inset-bottom, 0px))',
        backgroundColor: 'rgba(15, 16, 23, 0.97)',
        borderTop: '1px solid rgba(255, 255, 255, 0.12)',
        boxSizing: 'border-box',
        transform: isVisible ? 'translateY(0)' : 'translateY(110%)',
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? 'auto' : 'none',
        transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease'
      }}
    >
      <Link
        href="/book"
        className="btn-book"
        onClick={(e) => {
          if (onScheduleCall) {
            e.preventDefault();
            onScheduleCall();
          }
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          width: '100%',
          padding: '0.85rem 1.5rem',
          backgroundColor: '#7A2331',
          color: '#FFFFFF',
          textDecoration: 'none',
          borderRadius: '9999px',
          fontFamily: 'var(--font-mono, monospace)',
          fontSize: '0.82rem',
          fontWeight: 800,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          boxShadow: '0 4px 20px rgba(122, 35, 49, 0.35)',
          boxSizing: 'border-box',
          transition: 'background-color 0.25s ease'
        }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#5c1a24')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#7A2331')}
      >
        <span>Book a Strategy Call</span>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2 1 h5 v5 M7 1 L1 7" />
        </svg>
      </Link>

      <style>{`
        @media (min-width: 768px) {
          .mobile-sticky-bar {
            display: none !important;
          }
        }
      `}</style>
    </aside>
  );
}

