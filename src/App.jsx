import React, { Suspense, lazy, useEffect, useLayoutEffect, useState, useRef } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger } from './lib/gsap';
import { RouterProvider, useRouter } from './lib/router';
import { initGlobalRefreshListeners } from './lib/refresh';
import './lib/utm.js';

// Navigation & Structure
import Intro from './components/Intro';
import Navbar from './components/Navbar';
import MobileStickyBar from './components/MobileStickyBar';
import { IntroContext } from './lib/introContext';
import { BookingProvider } from './lib/bookingContext';

// Pages (eagerly load Home; lazy-load secondary routes for faster initial load)
import Home from './pages/Home';
const CaseStudiesPage = lazy(() => import('./pages/CaseStudiesPage'));
const SystemPage = lazy(() => import('./pages/SystemPage'));
const ClientsPage = lazy(() => import('./pages/ClientsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const BookPage = lazy(() => import('./pages/BookPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const IndustryDetailPage = lazy(() => import('./pages/IndustryDetailPage'));

const LENIS_LERP = 0.05; // Tune: lower = slower, floatier glide; higher = snappier
const LENIS_WHEEL_MULTIPLIER = 0.6;
const LENIS_TOUCH_MULTIPLIER = 1.2;

function AppContent() {
  const { pathname } = useRouter();
  const [sequenceState, setSequenceState] = useState(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return 'completed';
    }
    return 'loading';
  });

  const [displayPath, setDisplayPath] = useState(pathname);
  const [transitionState, setTransitionState] = useState('entering'); // 'entering' | 'exiting'
  const lenisRef = useRef(null);
  const isFirstMountRef = useRef(true);

  // Mark session as visited
  useEffect(() => {
    try {
      sessionStorage.setItem('manifest:visited', '1');
    } catch {
      /* ignore */
    }
  }, []);

  // Save scroll position for the current path (throttled to avoid timer churn per scroll frame)
  useEffect(() => {
    let saveTimer = null;
    const persistScroll = () => {
      try {
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        sessionStorage.setItem(`manifest_scroll_${pathname}`, String(y));
      } catch {
        /* ignore */
      }
    };
    const handleScroll = () => {
      if (saveTimer !== null) return;
      saveTimer = setTimeout(() => {
        saveTimer = null;
        persistScroll();
      }, 250);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pagehide', persistScroll);
    return () => {
      if (saveTimer !== null) clearTimeout(saveTimer);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pagehide', persistScroll);
    };
  }, [pathname]);

  // Restore scroll position on initial mount / refresh
  useLayoutEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    try {
      const saved = sessionStorage.getItem(`manifest_scroll_${pathname}`);
      if (saved !== null) {
        const y = parseFloat(saved);
        if (!isNaN(y) && y > 0) {
          window.scrollTo(0, y);
          if (lenisRef.current) {
            lenisRef.current.scrollTo(y, { immediate: true });
          }
        }
      }
    } catch {
      /* ignore */
    }
  }, [pathname]);

  // Sync body data attribute and class so other components (e.g. Header/Navbar) know if intro is active
  useEffect(() => {
    const isIntro = sequenceState !== 'completed';
    if (typeof document !== 'undefined') {
      if (isIntro) {
        document.body.classList.add('intro-playing');
        document.body.setAttribute('data-intro-playing', 'true');
      } else {
        document.body.classList.remove('intro-playing');
        document.body.removeAttribute('data-intro-playing');
      }
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.body.classList.remove('intro-playing');
        document.body.removeAttribute('data-intro-playing');
      }
    };
  }, [sequenceState]);

  // Failsafe timer: Guarantee sequenceState transitions if frozen after 12s
  useEffect(() => {
    if (sequenceState !== 'completed') {
      const timer = setTimeout(() => {
        setSequenceState('completed');
      }, 12000);
      return () => clearTimeout(timer);
    }
  }, [sequenceState]);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      lerp: prefersReduced ? 1 : LENIS_LERP,
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: !prefersReduced,
      wheelMultiplier: prefersReduced ? 1 : LENIS_WHEEL_MULTIPLIER,
      touchMultiplier: prefersReduced ? 1 : LENIS_TOUCH_MULTIPLIER
    });

    lenisRef.current = lenis;
    window.lenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick, false, true);
    gsap.ticker.lagSmoothing(0);

    const cleanupRefresh = initGlobalRefreshListeners();

    // Listen to prefers-reduced-motion dynamic change
    let motionQuery = null;
    let handleMotionChange = null;
    if (typeof window !== 'undefined' && window.matchMedia) {
      motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      handleMotionChange = (e) => {
        if (lenisRef.current) {
          lenisRef.current.options.smoothWheel = !e.matches;
          lenisRef.current.options.lerp = e.matches ? 1 : LENIS_LERP;
          lenisRef.current.options.wheelMultiplier = e.matches ? 1 : LENIS_WHEEL_MULTIPLIER;
        }
      };
      if (motionQuery.addEventListener) {
        motionQuery.addEventListener('change', handleMotionChange);
      } else if (motionQuery.addListener) {
        motionQuery.addListener(handleMotionChange);
      }
    }

    return () => {
      if (motionQuery && handleMotionChange) {
        if (motionQuery.removeEventListener) {
          motionQuery.removeEventListener('change', handleMotionChange);
        } else if (motionQuery.removeListener) {
          motionQuery.removeListener(handleMotionChange);
        }
      }
      cleanupRefresh();
      gsap.ticker.remove(tick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      delete window.lenis;
      document.body.style.overflow = '';
    };
  }, []);

  // Separate Scroll Lock / Unlock lifecycle during shimmery intro animation
  useEffect(() => {
    const lenis = lenisRef.current;
    let cancelled = false;

    if (sequenceState !== 'completed') {
      if (lenis) lenis.stop();
    } else {
      if (lenis) {
        lenis.start();
        lenis.resize();
      }
      try {
        const saved = sessionStorage.getItem(`manifest_scroll_${pathname}`);
        if (saved !== null) {
          const y = parseFloat(saved);
          if (!isNaN(y) && y > 0) {
            window.scrollTo(0, y);
            if (lenis) {
              lenis.scrollTo(y, { immediate: true });
            }
          }
        }
      } catch {
        /* ignore */
      }
      document.fonts.ready.then(() => {
        if (cancelled) return;
        requestAnimationFrame(() => {
          if (cancelled) return;
          try {
            const saved = sessionStorage.getItem(`manifest_scroll_${pathname}`);
            if (saved !== null) {
              const y = parseFloat(saved);
              if (!isNaN(y) && y > 0) {
                window.scrollTo(0, y);
                if (lenis) {
                  lenis.scrollTo(y, { immediate: true });
                }
              }
            }
          } catch {
            /* ignore */
          }
          ScrollTrigger.refresh();
        });
      });
    }
    return () => {
      cancelled = true;
    };
  }, [sequenceState, pathname]);

  // Immediate scroll to top and ScrollTrigger refresh on route change
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    window.scrollTo(0, 0);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }
    let rafId = null;
    const timer = setTimeout(() => {
      rafId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }, 100);
    return () => {
      clearTimeout(timer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  // Page Transition Route Handler
  useEffect(() => {
    if (pathname !== displayPath) {
      setTransitionState('exiting');
      const timer = setTimeout(() => {
        setDisplayPath(pathname);
        setTransitionState('entering');

        window.scrollTo(0, 0);
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true });
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [pathname, displayPath]);

  // Layout stabilization checks
  useEffect(() => {
    if (transitionState === 'entering') {
      const timer = setTimeout(() => {
        if (lenisRef.current) {
          lenisRef.current.resize();
        }
        ScrollTrigger.refresh();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [displayPath, transitionState]);

  const handleGlobalSkip = () => {
    try {
      sessionStorage.setItem('intro:seen', '1');
    } catch {
      /* ignore */
    }
    setSequenceState('completed');
  };

  const renderActivePage = (path) => {
    if (path.startsWith('/industries/') && path !== '/industries/') {
      const slug = path.replace('/industries/', '');
      return <IndustryDetailPage slug={slug} />;
    }

    switch (path) {
      case '/book':
        return <BookPage />;
      case '/privacy':
        return <PrivacyPage />;
      case '/terms':
        return <TermsPage />;
      case '/services':
      case '/system':
        return <SystemPage />;
      case '/clients':
        return <ClientsPage />;
      case '/about':
      case '/founders':
        return <AboutPage />;
      case '/case-studies':
        return <CaseStudiesPage />;
      case '/':
      default:
        return (
          <Home
            sequenceState={sequenceState}
            setSequenceState={setSequenceState}
            handleGlobalSkip={handleGlobalSkip}
            onSkipAll={handleGlobalSkip}
          />
        );
    }
  };

  const isIntroActive = sequenceState !== 'completed';

  return (
    <IntroContext.Provider value={{ isIntroPlaying: isIntroActive, skipIntro: handleGlobalSkip }}>
      <div className="app-container" style={{ overflowX: 'clip', width: '100%', maxWidth: '100vw' }}>
        {/* Full shimmery intro splash overlay */}
        {sequenceState === 'loading' && (
          <Intro
            onFinished={() => setSequenceState('completed')}
            onSkip={handleGlobalSkip}
          />
        )}

        <Navbar />

        <main
          style={{
            opacity: transitionState === 'entering' ? 1 : 0,
            transition: 'opacity 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
            width: '100%',
            overflowX: 'clip'
          }}
        >
          <Suspense fallback={<div style={{ minHeight: '100vh', backgroundColor: '#0F1017' }} />}>
            {renderActivePage(displayPath)}
          </Suspense>
        </main>

        <MobileStickyBar />
      </div>
    </IntroContext.Provider>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <BookingProvider>
        <AppContent />
      </BookingProvider>
    </RouterProvider>
  );
}


