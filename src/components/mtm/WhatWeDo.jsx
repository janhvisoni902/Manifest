import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Observer } from 'gsap/Observer';
import { Link, assetUrl } from '../../lib/router';

gsap.registerPlugin(ScrollTrigger, Observer);
ScrollTrigger.config({ ignoreMobileResize: true });

// Label of the button on the System page (change here).
const READ_MORE_LABEL = 'Read more about it →';

// Delayed shade constants (0 until 30% covered, then builds smoothly)
const SHADE_COLOR = 'rgb(210, 210, 215)';
const SHADE_MAX_OPACITY = 0.55;
const SHADE_START = 'top 70%';
const SHADE_END = 'top top';

/* ==========================================================================
 * TUNABLE SETTINGS: horizontal scroll "hitch" (hold at each panel)
 * --------------------------------------------------------------------------
 * HOLD_MIN / HOLD_MAX  Hold length per panel, in "slides" (1 = the scroll
 *                      distance of one slide movement). Longer text = longer
 *                      hold. Override any panel with data-hold="0.8".
 *                      Rule: (HOLD_MAX / 2 + 0.5) * UNIT must stay below
 *                      ~0.8 * viewport height so one Page Down advances.
 * UNIT                 Scroll distance (px) for one slide movement.
 * SNAP_DELAY_MS        How long scrolling must be idle before settling.
 * SNAP_DURATION        Settle animation length in seconds [min, max].
 * MOVE_EASE            Ease of the sideways move between panels.
 * STRICT_PAGING        Off by default. When true, one wheel/swipe gesture
 *                      inside the section moves exactly one panel.
 * ========================================================================== */
const HOLD_MIN = 0.4;
const HOLD_MAX = 0.65;
const UNIT = () => window.innerHeight * 0.95;
const SNAP_DELAY_MS = 450;
const SNAP_DURATION = [0.25, 0.7];
const MOVE_EASE = 'power1.inOut';
const STRICT_PAGING = false;

export default function WhatWeDo() {
  const triggerRef = useRef(null);
  const trackRef = useRef(null);
  const stackInnerRef = useRef(null);
  const stackOverlayRef = useRef(null);

  useEffect(() => {
    const triggerEl = triggerRef.current;
    const trackEl = trackRef.current;
    if (!triggerEl || !trackEl) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        isMobile: '(max-width: 767px), (prefers-reduced-motion: reduce)'
      },
      (context) => {
        const { isDesktop } = context.conditions;
        // Mobile and reduced motion: panels stack vertically via CSS. No pin, holds or snap.
        if (!isDesktop) return;

        const panels = gsap.utils.toArray(trackEl.querySelectorAll('.system-scene-panel'));
        const holdFor = (panel) => {
          const override = parseFloat(panel.dataset.hold);
          if (!Number.isNaN(override)) return override;
          const words = (panel.innerText || '').trim().split(/\s+/).filter(Boolean).length;
          return gsap.utils.clamp(HOLD_MIN, HOLD_MAX, 0.35 + words / 150);
        };

        // One timeline of alternating hold / move segments.
        const tl = gsap.timeline({ defaults: { ease: 'none' } });
        const centers = []; // timeline time of each hold centre
        const moveStarts = []; // timeline time where each move (into panel i+1) starts
        let t = 0;
        panels.forEach((panel, i) => {
          if (i > 0) {
            moveStarts.push(t);
            // Slide horizontally on top of previous panel instead of beside it
            tl.fromTo(
              panel,
              { xPercent: 100 },
              { xPercent: 0, duration: 1, ease: MOVE_EASE },
              t
            );
            // Delayed soft grey-white shade on Panel 01 image: 0 until 30% covered, then builds to SHADE_MAX_OPACITY
            const heroShadeEl = trackEl.querySelector('.what-we-do-hero-shade');
            if (heroShadeEl) {
              tl.fromTo(
                heroShadeEl,
                { opacity: 0 },
                { opacity: SHADE_MAX_OPACITY, duration: 0.7, ease: 'none' },
                t + 0.3
              );
            }
            t += 1;
          }
          const hold = holdFor(panel);
          centers.push(t + hold / 2);
          tl.to({}, { duration: hold }, t); // hold: nothing moves, scroll distance still passes
          t += hold;
        });

        // Hold segment at the end so #system stays pinned while #why-choose-us slides up on top of it
        const slideOverDuration = 1 / 0.95; // (window.innerHeight / UNIT()) = 1 / 0.95
        tl.to({}, { duration: slideOverDuration }, t);
        t += slideOverDuration;

        const st = ScrollTrigger.create({
          trigger: triggerEl,
          start: 'top top',
          end: () => '+=' + tl.duration() * UNIT(),
          pin: true,
          pinSpacing: true,
          scrub: 1,
          animation: tl,
          invalidateOnRefresh: true,
          onRefresh: () => {
            if (window.lenis) window.lenis.resize();
          }
        });

        const centerPx = (i) => st.start + (centers[i] / tl.duration()) * (st.end - st.start);
        // Panel that owns a timeline time: the boundary is halfway through each move.
        const panelAt = (time) => moveStarts.filter((s) => time >= s + 0.5).length;

        const scrollToPx = (px, duration = 0.6) => {
          if (window.lenis) {
            window.lenis.scrollTo(px, { duration, easing: (x) => 1 - Math.pow(1 - x, 2) });
          } else {
            window.scrollTo({ top: px, behavior: 'smooth' });
          }
        };

        // Snap: debounced "scroll ended" handler (ScrollTrigger's built-in snap fights Lenis).
        let snapTimer = null;
        let snapping = false;
        const settle = () => {
          if (snapping || !st.isActive) return;
          if (document.body.style.overflow === 'hidden') return; // intro / restore still running
          // Never interrupt active Lenis momentum
          if (window.lenis && Math.abs(window.lenis.velocity) > 0.05) {
            clearTimeout(snapTimer);
            snapTimer = setTimeout(settle, SNAP_DELAY_MS);
            return;
          }
          const time = st.progress * tl.duration();
          // The first and last panels release freely in their outer half (hand-off zones).
          if (time <= centers[0] || time >= centers[centers.length - 1]) return;
          const i = panelAt(time);
          const target = centerPx(i);
          const dist = Math.abs(window.scrollY - target);
          if (dist < 2) return;
          const unitPx = UNIT();
          const dur = gsap.utils.clamp(SNAP_DURATION[0], SNAP_DURATION[1], (dist / unitPx) * SNAP_DURATION[1]);
          snapping = true;
          scrollToPx(target, dur);
          setTimeout(() => { snapping = false; }, dur * 1000 + 60);
        };
        const onScroll = () => {
          if (snapping) return;
          clearTimeout(snapTimer);
          snapTimer = setTimeout(settle, SNAP_DELAY_MS);
        };
        window.addEventListener('scroll', onScroll, { passive: true });

        // Keyboard focus inside an off-screen panel: bring that panel to its hold centre.
        const onFocusIn = (e) => {
          const panel = e.target.closest && e.target.closest('.system-scene-panel');
          if (!panel) return;
          triggerEl.scrollLeft = 0; // undo the browser's own scroll-into-view inside the clipped section
          const i = panels.indexOf(panel);
          if (i >= 0) scrollToPx(centerPx(i), 0.5);
        };
        triggerEl.addEventListener('focusin', onFocusIn);

        // Optional strict paging (off by default): one gesture = one panel.
        let observer = null;
        if (STRICT_PAGING) {
          let busy = false;
          const page = (dir) => {
            if (!st.isActive || busy) return;
            const i = panelAt(st.progress * tl.duration());
            const next = i + dir;
            if (next < 0 || next >= panels.length) return; // let the page scroll out of the section
            busy = true;
            if (window.lenis) {
              window.lenis.scrollTo(centerPx(next), { duration: 0.8, lock: true, onComplete: () => { busy = false; } });
            } else {
              window.scrollTo({ top: centerPx(next), behavior: 'smooth' });
              setTimeout(() => { busy = false; }, 800);
            }
          };
          observer = Observer.create({
            target: window,
            type: 'wheel,touch',
            tolerance: 10,
            onDown: () => page(1),
            onUp: () => page(-1)
          });
        }

        requestAnimationFrame(() => ScrollTrigger.refresh());

        return () => {
          clearTimeout(snapTimer);
          window.removeEventListener('scroll', onScroll);
          triggerEl.removeEventListener('focusin', onFocusIn);
          if (observer) observer.kill();
          st.kill();
          tl.kill();
        };
      }
    );

    return () => mm.revert();
  }, []);

  // Stacked-section delayed shade: 0 until #why-choose-us covers 30% of viewport, then builds to SHADE_MAX_OPACITY
  useEffect(() => {
    const overlayEl = stackOverlayRef.current;
    const incomingSection = document.getElementById('why-choose-us');
    if (!overlayEl || !incomingSection) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        overlayEl,
        { opacity: 0 },
        {
          opacity: SHADE_MAX_OPACITY,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: incomingSection,
            start: SHADE_START,
            end: SHADE_END,
            scrub: true,
            invalidateOnRefresh: true
          }
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={triggerRef}
      id="system"
      data-section="what-we-do-section"
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '100vw',
        height: '100svh',
        overflow: 'hidden',
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text)',
        margin: 0,
        padding: 0
      }}
    >
      <div
        ref={stackInnerRef}
        className="stack-inner"
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transformOrigin: 'center top',
          willChange: 'transform'
        }}
      >
      <div
        ref={trackRef}
        className="horizontal-scroll-track"
        style={{
          position: 'relative',
          width: '100vw',
          height: '100svh',
          overflow: 'hidden',
          margin: 0
        }}
      >
        {/* PANEL 01: WHAT WE DO HERO IMAGE */}
        <div
          className="system-scene-panel what-we-do-hero-panel"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100vw',
            height: '100svh',
            zIndex: 1,
            overflow: 'hidden',
            backgroundColor: 'var(--color-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box'
          }}
        >
          <img
            src={assetUrl('/images/what-we-do-hero.jpg')}
            alt="WHAT WE DO — Manifest Tech Media"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 70%',
              transform: 'scale(1.12)',
              transformOrigin: 'center center',
              filter: 'grayscale(100%) contrast(105%)',
              display: 'block'
            }}
          />
          <div
            className="what-we-do-hero-shade"
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: SHADE_COLOR,
              opacity: 0,
              pointerEvents: 'none',
              zIndex: 2,
              willChange: 'opacity'
            }}
          />
        </div>

        {/* PANEL 02: THE SYSTEM INTRO */}
        <div
          className="system-scene-panel system-intro-panel"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100vw',
            height: '100svh',
            zIndex: 2,
            backgroundColor: 'var(--color-bg)',
            borderLeft: '1px solid rgba(0, 0, 0, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 clamp(2rem, 8vw, 10rem)',
            boxSizing: 'border-box'
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              fontWeight: 700,
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              color: 'rgba(0, 0, 0, 0.6)',
              display: 'block',
              marginBottom: '1.5rem'
            }}
          >
            — THE SYSTEM
          </span>
          <h2
            style={{
              fontFamily: 'var(--font-intro)',
              fontSize: 'clamp(2.8rem, 6.5vw, 6rem)',
              fontWeight: 900,
              letterSpacing: '-0.04em',
              lineHeight: 0.95,
              color: 'var(--color-text)',
              textTransform: 'uppercase',
              maxWidth: '1100px',
              margin: '0 0 2rem 0'
            }}
          >
            We turn clicks into <span style={{ color: 'var(--color-accent-burgundy, #7A2331)' }}>customers</span>.

          </h2>
          <p
            style={{
              fontSize: 'clamp(1.1rem, 2vw, 1.6rem)',
              fontWeight: 400,
              lineHeight: 1.5,
              color: 'rgba(0, 0, 0, 0.72)',
              maxWidth: '780px',
              margin: 0
            }}
          >
            We run your ads, funnels, email automations, AI automations, social media, and personal brand under one roof, so every channel feeds the next sale.

          </p>
          <div style={{ marginTop: 'clamp(1.5rem, 4svh, 2.5rem)' }}>
            <Link
              href="/system"
              className="system-readmore"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '1rem 2.2rem',
                backgroundColor: 'var(--color-text)',
                color: 'var(--color-bg)',
                border: '2px solid var(--color-text)',
                borderRadius: '9999px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
                fontWeight: 800,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                textDecoration: 'none'
              }}
            >
              {READ_MORE_LABEL}
            </Link>
          </div>
        </div>

      </div>
      </div>

      <div
        ref={stackOverlayRef}
        className="stack-overlay"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: SHADE_COLOR,
          opacity: 0,
          pointerEvents: 'none',
          zIndex: 20,
          willChange: 'opacity'
        }}
      />

      <style>{`
        @media (max-width: 767px), (prefers-reduced-motion: reduce) {
          #system, #what-we-do-section { height: auto !important; min-height: auto !important; overflow: visible !important; }
          .horizontal-scroll-track { position: relative !important; flex-direction: column !important; width: 100% !important; height: auto !important; min-height: auto !important; transform: none !important; overflow: visible !important; }
          .system-scene-panel { position: relative !important; transform: none !important; width: 100% !important; height: auto !important; min-height: auto !important; overflow: visible !important; box-sizing: border-box !important; }
          .what-we-do-hero-panel { display: none !important; }
          .system-intro-panel { position: relative !important; transform: none !important; min-height: auto !important; padding: 4rem 1.5rem 3rem !important; box-shadow: none !important; }
          .system-intro-panel h2 { font-size: clamp(2.2rem, 9vw, 3.4rem) !important; line-height: 1.02 !important; margin-bottom: 1.5rem !important; }
          .system-intro-panel p { font-size: 16px !important; line-height: 1.55 !important; }
        }
        .system-readmore { transition: background-color 0.25s ease, color 0.25s ease, transform 0.25s ease; }
        .system-readmore:hover { background-color: transparent !important; color: var(--color-text) !important; transform: translateY(-2px); }
        .system-readmore:focus-visible { outline: 3px solid var(--color-text); outline-offset: 4px; }
      `}</style>
    </section>
  );
}


