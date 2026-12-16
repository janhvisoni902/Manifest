import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { assetUrl } from '../lib/router';
import { debouncedRefresh } from '../lib/refresh';
import { videos, messages, dashboards } from '../data/clientMedia';
import TestimonialModal from './TestimonialModal';
import './clientMediaRows.css';

gsap.registerPlugin(ScrollTrigger);

const DRIFT_SPEED = 38; // px per second
const MIN_DASH_PLACEHOLDERS = 4;

const tabs = [
  { key: 'messaging', label: 'Messaging campaigns', result: 'Conversations started.' },
  { key: 'calls', label: 'Call booking campaigns', result: 'Calls booked.' },
  { key: 'sales', label: 'Sales campaigns', result: 'Sales made.' },
  { key: 'leads', label: 'Leads campaigns', result: 'Leads generated.' }
];

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Hover-triggered drift. The strip never moves until the pointer is inside its
 * full rectangle (or focus is inside it). Velocity is eased 0 <-> DRIFT_SPEED.
 */
function useDrift(stripRef, { loop, pausedRef }) {
  useEffect(() => {
    const el = stripRef.current;
    if (!el) return undefined;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine || prefersReduced()) return undefined;

    const proxy = { v: 0 };
    let pos = el.scrollLeft;
    let lastRead = pos;
    let lastScroll = pos;
    let pointerInside = false;
    let focusInside = false;
    let ticking = false;
    let tween = null;

    const setWidth = () => {
      const sets = el.querySelectorAll('[data-set]');
      return sets.length > 1 ? sets[1].offsetLeft - sets[0].offsetLeft : 0;
    };

    const tick = (time, deltaTime) => {
      if (el.offsetParent === null) return; // hidden panel
      if (Math.abs(el.scrollLeft - lastRead) > 1.5) pos = el.scrollLeft; // user scrolled
      const dt = Math.min(deltaTime, 100) / 1000;
      if (!(pausedRef && pausedRef.current)) pos += proxy.v * dt;
      if (loop) {
        const S = setWidth();
        if (S > 0 && pos >= S) pos -= S;
      } else {
        const max = el.scrollWidth - el.clientWidth;
        if (pos >= max) pos = max;
      }
      el.scrollLeft = pos;
      lastRead = el.scrollLeft;
    };

    const startTicker = () => {
      if (ticking) return;
      ticking = true;
      pos = el.scrollLeft;
      lastRead = pos;
      gsap.ticker.add(tick);
    };
    const stopTicker = () => {
      if (!ticking) return;
      ticking = false;
      gsap.ticker.remove(tick);
    };

    const update = () => {
      const target = pointerInside || focusInside ? DRIFT_SPEED : 0;
      if (tween) tween.kill();
      if (target > 0) startTicker();
      tween = gsap.to(proxy, {
        v: target,
        duration: 0.6,
        ease: 'power2.out',
        overwrite: true,
        onComplete: () => {
          if (target === 0) stopTicker();
        }
      });
    };

    const onEnter = (e) => {
      if (e.pointerType === 'touch') return;
      pointerInside = true;
      update();
    };
    const onLeave = (e) => {
      if (e.pointerType === 'touch') return;
      pointerInside = false;
      update();
    };
    const onFocusIn = () => {
      focusInside = true;
      update();
    };
    const onFocusOut = (e) => {
      if (e.relatedTarget && el.contains(e.relatedTarget)) return;
      focusInside = false;
      update();
    };
    const onScroll = () => {
      if (!loop) return;
      const S = setWidth();
      if (!S) return;
      const sl = el.scrollLeft;
      if (sl >= S) {
        el.scrollLeft = sl - S;
        pos = el.scrollLeft;
        lastRead = pos;
      } else if (sl <= 1 && sl < lastScroll) {
        el.scrollLeft = sl + S;
        pos = el.scrollLeft;
        lastRead = pos;
      }
      lastScroll = el.scrollLeft;
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('focusin', onFocusIn);
    el.addEventListener('focusout', onFocusOut);
    el.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('focusin', onFocusIn);
      el.removeEventListener('focusout', onFocusOut);
      el.removeEventListener('scroll', onScroll);
      if (tween) tween.kill();
      stopTicker();
    };
  }, [stripRef, loop, pausedRef]);
}

function Strip({ label, loop, pausedRef, className, children }) {
  const ref = useRef(null);
  useDrift(ref, { loop, pausedRef });
  return (
    <div
      ref={ref}
      className={`cmr-strip ${className || ''}`}
      tabIndex={0}
      role="region"
      aria-label={label}
    >
      {children}
    </div>
  );
}

function ShotItem({ src, alt, w, h, kind }) {
  return (
    <li className={`cmr-item cmr-item--${kind}`}>
      {src ? (
        <img
          className="cmr-shot"
          src={assetUrl(src)}
          alt={alt}
          width={w}
          height={h}
          loading="lazy"
          decoding="async"
          draggable="false"
        />
      ) : (
        <div className="cmr-block" />
      )}
    </li>
  );
}

function LoopStrip({ label, items, kind, alt, w, h }) {
  return (
    <Strip label={label} loop className={`cmr-strip--${kind}`}>
      <div className="cmr-track">
        <ul className="cmr-set" data-set>
          {items.map((src, i) => (
            <ShotItem key={i} src={src} alt={alt} w={w} h={h} kind={kind} />
          ))}
        </ul>
        <ul className="cmr-set" data-set aria-hidden="true" inert>
          {items.map((src, i) => (
            <ShotItem key={i} src={src} alt="" w={w} h={h} kind={kind} />
          ))}
        </ul>
      </div>
    </Strip>
  );
}

function VideoCard({ video, index, onOpenModal, hoveredIndex, setHoveredIndex }) {
  const ref = useRef(null);
  const hasVideo = Boolean(video.src);
  const isHovered = hoveredIndex === index;
  const [isMuted, setIsMuted] = useState(false);
  const [userMuted, setUserMuted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasVideo) return;
    const sync = () => setIsMuted(userMuted || (!el.paused && el.muted));
    el.addEventListener('volumechange', sync);
    el.addEventListener('play', sync);
    el.addEventListener('pause', sync);
    return () => {
      el.removeEventListener('volumechange', sync);
      el.removeEventListener('play', sync);
      el.removeEventListener('pause', sync);
    };
  }, [hasVideo, userMuted]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasVideo) return;

    if (isHovered) {
      if (userMuted) {
        el.muted = true;
        setIsMuted(true);
        el.play().catch(() => {});
        return;
      }
      el.muted = false;
      el.volume = 1;
      const playPromise = el.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsMuted(el.muted);
          })
          .catch(() => {
            // If browser policy prevents unmuted autoplay before document click,
            // fallback to muted playback so visual playback still triggers smoothly:
            el.muted = true;
            setIsMuted(true);
            el.play().catch(() => {});
          });
      }
    } else {
      el.pause();
      setIsMuted(userMuted);
    }
  }, [isHovered, hasVideo, userMuted]);

  const handleToggleSound = (e) => {
    e.stopPropagation();
    const el = ref.current;
    if (!el || !hasVideo) return;
    if (isMuted) {
      setUserMuted(false);
      setHoveredIndex(index);
      el.muted = false;
      el.volume = 1;
      el.play().catch(() => {});
      setIsMuted(false);
    } else {
      setUserMuted(true);
      el.muted = true;
      setIsMuted(true);
    }
  };

  const handleMouseEnter = () => {
    setHoveredIndex(index);
  };

  const handleMouseLeave = () => {
    if (hoveredIndex === index) {
      setHoveredIndex(-1);
    }
  };

  const handleClick = () => {
    if (ref.current) {
      ref.current.muted = true;
      ref.current.pause();
    }
    setHoveredIndex(-1);
    if (onOpenModal && hasVideo) {
      onOpenModal(video);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <li className="cmr-item cmr-item--video">
      <div
        className="cmr-video-frame cmr-video-card-interactive"
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        aria-label={`Video testimonial: ${video.label || `Client video ${index + 1}`}. Hover for sound, click to open bigger.`}
        style={{
          cursor: hasVideo ? 'pointer' : 'default',
          transform: isHovered ? 'scale(1.02)' : 'scale(1)',
          boxShadow: isHovered ? '0 16px 36px rgba(0, 0, 0, 0.22)' : 'none',
          transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease'
        }}
      >
        {hasVideo ? (
          <>
            <video
              ref={ref}
              src={assetUrl(video.src)}
              poster={video.poster ? assetUrl(video.poster) : undefined}
              loop
              playsInline
              preload="metadata"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />

            {/* Sound / Mute Toggle Button */}
            <button
              type="button"
              onClick={handleToggleSound}
              onKeyDown={(e) => e.stopPropagation()}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              aria-pressed={!isMuted}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                zIndex: 4,
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                backgroundColor: 'rgba(0, 0, 0, 0.72)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#FFFFFF',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0
              }}
            >
              {isMuted ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.59 3L19 9.59 17.59 8.17 15.17 10.6 12.76 8.17 11.34 9.59 13.76 12l-2.42 2.41 1.42 1.42 2.41-2.42 2.42 2.42L19 14.41 16.59 12z" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05A4.47 4.47 0 0 0 16.5 12zM14 3.23v2.06a7 7 0 0 1 0 13.42v2.06a9 9 0 0 0 0-17.54z" />
                </svg>
              )}
            </button>

            {/* Expand / Open Bigger Prompt */}
            <div
              className="cmr-expand-badge"
              style={{
                position: 'absolute',
                bottom: '12px',
                left: '12px',
                zIndex: 3,
                backgroundColor: 'rgba(0, 0, 0, 0.85)',
                color: '#FFFFFF',
                padding: '6px 12px',
                borderRadius: '9999px',
                fontFamily: 'var(--font-mono, monospace)',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                pointerEvents: 'none',
                opacity: isHovered ? 1 : 0,
                transform: isHovered ? 'translateY(0)' : 'translateY(6px)',
                transition: 'opacity 0.25s ease, transform 0.25s ease'
              }}
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                <path d="M1.5 1a.5.5 0 0 0-.5.5v4a.5.5 0 0 0 1 0V2h3.5a.5.5 0 0 0 0-1h-4zM10 1a.5.5 0 0 0 0 1h3.5v3.5a.5.5 0 0 0 1 0v-4a.5.5 0 0 0-.5-.5h-4zM1.5 15a.5.5 0 0 1-.5-.5v-4a.5.5 0 0 1 1 0V14h3.5a.5.5 0 0 1 0 1h-4zM10 15a.5.5 0 0 1 0-1h3.5v-3.5a.5.5 0 0 1 1 0v4a.5.5 0 0 1-.5.5h-4z" />
              </svg>
              <span>Click to open bigger</span>
            </div>

            {/* Play Button Overlay on hover */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: isHovered ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0.85)',
                opacity: isHovered ? 0.95 : 0,
                pointerEvents: 'none',
                transition: 'transform 0.25s ease, opacity 0.25s ease',
                zIndex: 2,
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.92)',
                color: '#0F1017',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)'
              }}
            >
              <svg width="18" height="18" viewBox="0 0 14 16" fill="currentColor" style={{ marginLeft: '3px' }}>
                <path d="M2 1.5 L12.5 8 L2 14.5 Z" />
              </svg>
            </div>
          </>
        ) : (
          <div className="cmr-block cmr-video-poster" />
        )}
      </div>
      {video.label ? <p className="cmr-video-label">{video.label}</p> : null}
    </li>
  );
}

function VideosRow() {
  const [modalVideo, setModalVideo] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(-1);

  return (
    <>
      <div className="cmr-videos-wrap" role="region" aria-label="Client videos">
        <ul className="cmr-videos-grid">
          {videos.map((v, i) => (
            <VideoCard
              key={v.id || i}
              video={v}
              index={i}
              hoveredIndex={hoveredIndex}
              setHoveredIndex={setHoveredIndex}
              onOpenModal={(vid) => setModalVideo(vid)}
            />
          ))}
        </ul>
      </div>

      {/* Testimonial Modal: Opens bigger with sound & full controls */}
      <TestimonialModal
        isOpen={Boolean(modalVideo)}
        onClose={() => setModalVideo(null)}
        testimonial={
          modalVideo
            ? {
                clientName: modalVideo.label || 'Client Testimonial',
                company: 'Manifest Partner',
                videoUrl: assetUrl(modalVideo.src),
                posterUrl: modalVideo.poster ? assetUrl(modalVideo.poster) : '',
                provider: 'mp4'
              }
            : null
        }
      />
    </>
  );
}

function Dashboards({ onChange }) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef([]);
  const panelWrapRef = useRef(null);
  const listRef = useRef(null);
  const fadeOutRef = useRef(null);
  const fadeInRef = useRef(null);
  const first = useRef(true);

  useEffect(
    () => () => {
      if (fadeOutRef.current) fadeOutRef.current.kill();
      if (fadeInRef.current) fadeInRef.current.kill();
    },
    []
  );

  const select = (i, focus) => {
    if (i === active) return;
    const wrap = panelWrapRef.current;
    if (wrap) wrap.style.minHeight = `${wrap.offsetHeight}px`;
    if (prefersReduced() || !wrap) {
      setActive(i);
    } else {
      fadeOutRef.current = gsap.to(wrap, {
        opacity: 0,
        duration: 0.15,
        ease: 'power1.out',
        onComplete: () => setActive(i)
      });
    }
    if (focus) tabRefs.current[i]?.focus();
  };

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const wrap = panelWrapRef.current;
    const strip = wrap.querySelector(`#cmr-panel-${tabs[active].key} .cmr-strip`);
    if (strip) strip.scrollLeft = 0;
    const done = () => {
      wrap.style.minHeight = '';
      onChange();
    };
    if (prefersReduced()) {
      gsap.set(wrap, { opacity: 1 });
      done();
      return;
    }
    fadeInRef.current = gsap.to(wrap, { opacity: 1, duration: 0.3, ease: 'power1.out', onComplete: done });
  }, [active, onChange]);

  useEffect(() => {
    const el = tabRefs.current[active];
    if (el && listRef.current && listRef.current.scrollWidth > listRef.current.clientWidth) {
      el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: prefersReduced() ? 'auto' : 'smooth' });
    }
  }, [active]);

  const onKey = (e, i) => {
    let n = null;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = tabs.length - 1;
    if (n === null) return;
    e.preventDefault();
    select(n, true);
  };

  return (
    <div className="cmr-dash">
      <div className="cmr-tablist" role="tablist" aria-label="Ad dashboards" ref={listRef}>
        {tabs.map((tab, i) => (
          <button
            key={tab.key}
            ref={(el) => (tabRefs.current[i] = el)}
            type="button"
            role="tab"
            id={`cmr-tab-${tab.key}`}
            aria-selected={active === i}
            aria-controls={`cmr-panel-${tab.key}`}
            tabIndex={active === i ? 0 : -1}
            className="cmr-tab"
            onClick={() => select(i, false)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div ref={panelWrapRef} className="cmr-panels">
        {tabs.map((tab, i) => {
          const arr = dashboards[tab.key] || [];
          const items = arr.length ? arr : Array.from({ length: MIN_DASH_PLACEHOLDERS }, () => '');
          return (
            <div
              key={tab.key}
              role="tabpanel"
              id={`cmr-panel-${tab.key}`}
              aria-labelledby={`cmr-tab-${tab.key}`}
              hidden={active !== i}
              className="cmr-panel"
            >
              <p className="cmr-result">{tab.result}</p>
              <div className="cmr-bleed">
                <LoopStrip
                  label={tab.label}
                  items={items}
                  kind="dash"
                  alt="Ad dashboard screenshot"
                  w={1600}
                  h={1000}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ClientMediaRows() {
  const rootRef = useRef(null);
  const refresh = useCallback(() => {
    debouncedRefresh(150);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.cmr-row').forEach((row) => {
          gsap.from(row, {
            y: 24,
            opacity: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: row, start: 'top 88%', once: true }
          });
        });
      });
    }, root);
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, []);

  // Gutter = distance from viewport edge to the content column (for the right-edge bleed).
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const set = () => {
      const g = Math.max(0, (document.documentElement.clientWidth - root.offsetWidth) / 2);
      root.style.setProperty('--cmr-gutter', `${g}px`);
    };
    set();
    window.addEventListener('resize', set);
    return () => window.removeEventListener('resize', set);
  }, []);

  const msgItems = messages.length ? messages : ['', '', '', '', '', ''];

  return (
    <div ref={rootRef} className="cmr-root">
      <div className="cmr-row">
        <div className="cmr-label"><span className="cmr-num">01</span><span>Videos</span></div>
        <VideosRow />
      </div>

      <div className="cmr-row">
        <div className="cmr-label"><span className="cmr-num">02</span><span>Messages</span></div>
        <div className="cmr-bleed">
          <LoopStrip label="Client messages" items={msgItems} kind="msg" alt="Client message screenshot" w={900} h={1600} />
        </div>
      </div>

      <div className="cmr-row">
        <div className="cmr-label"><span className="cmr-num">03</span><span>Ad dashboards</span></div>
        <Dashboards onChange={refresh} />
      </div>
    </div>
  );
}
