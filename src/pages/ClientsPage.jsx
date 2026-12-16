import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Footer from '../components/Footer';
import TestimonialModal from '../components/TestimonialModal';
import { Link, assetUrl } from '../lib/router';
import { videos, messages, dashboards } from '../data/clientMedia';
import './clients.css';

gsap.registerPlugin(ScrollTrigger);

const PAGE_TITLE = 'Clients | Manifest Tech Media';

const PLACEHOLDER_MESSAGES = 6;
const PLACEHOLDER_DASHBOARDS = 4;

const tabs = [
  { key: 'messaging', label: 'Messaging campaigns', result: 'Conversations started.' },
  { key: 'calls', label: 'Call booking campaigns', result: 'Calls booked.' },
  { key: 'sales', label: 'Sales campaigns', result: 'Sales made.' },
  { key: 'leads', label: 'Leads campaigns', result: 'Leads generated.' }
];

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Shot({ src, alt, w, h, onLoad }) {
  if (!src) {
    return <div className="cl-shot cl-placeholder" style={{ aspectRatio: `${w} / ${h}` }} />;
  }
  return (
    <img
      className="cl-shot"
      src={assetUrl(src)}
      alt={alt}
      width={w}
      height={h}
      loading="lazy"
      decoding="async"
      onLoad={onLoad}
    />
  );
}

function ShotGrid({ items, placeholders, alt, w, h, cols, onLoad }) {
  const list = items.length ? items : Array.from({ length: placeholders }, () => '');
  const columns = Array.from({ length: cols }, () => []);
  list.forEach((src, i) => columns[i % cols].push(src));
  return (
    <div className="cl-grid" data-cols={cols}>
      {columns.map((col, ci) => (
        <div className="cl-grid-col" key={ci}>
          {col.map((src, i) => (
            <Shot key={i} src={src} alt={alt} w={w} h={h} onLoad={onLoad} />
          ))}
        </div>
      ))}
    </div>
  );
}

function useCols() {
  const get = () => (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);
  const [cols, setCols] = useState(get);
  useEffect(() => {
    const on = () => setCols(get());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return cols;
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
    <li className="cl-video-card">
      <div
        className="cl-video-frame"
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        aria-label={`Video testimonial: ${video.label || `Client video ${index + 1}`}. Hover for sound, click to open bigger.`}
        style={{
          cursor: hasVideo ? 'pointer' : 'default',
          position: 'relative',
          borderRadius: '8px',
          overflow: 'hidden',
          transform: isHovered ? 'scale(1.02)' : 'scale(1)',
          boxShadow: isHovered ? '0 16px 36px rgba(0, 0, 0, 0.25)' : 'none',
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
              style={{
                position: 'absolute',
                bottom: '12px',
                left: '12px',
                zIndex: 3,
                backgroundColor: 'rgba(0, 0, 0, 0.75)',
                color: '#FFFFFF',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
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
          <div className="cl-placeholder cl-video-poster" />
        )}
      </div>
      {video.label ? <p className="cl-video-label">{video.label}</p> : null}
    </li>
  );
}

function Videos() {
  const scrollerRef = useRef(null);
  const [modalVideo, setModalVideo] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 2);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    update();
    const el = scrollerRef.current;
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update]);

  const step = (dir) => {
    const el = scrollerRef.current;
    const card = el.querySelector('.cl-video-card');
    const gap = parseFloat(getComputedStyle(el.firstElementChild).columnGap) || 0;
    el.scrollBy({
      left: dir * (card.offsetWidth + gap),
      behavior: prefersReduced() ? 'auto' : 'smooth'
    });
  };

  return (
    <div className="cl-videos-wrap">
      <div className="cl-arrows">
        <button type="button" className="cl-arrow" aria-label="Previous video" disabled={atStart} onClick={() => step(-1)}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M10 3 L5 8 L10 13" />
          </svg>
        </button>
        <button type="button" className="cl-arrow" aria-label="Next video" disabled={atEnd} onClick={() => step(1)}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M6 3 L11 8 L6 13" />
          </svg>
        </button>
      </div>
      <div
        ref={scrollerRef}
        className="cl-scroller"
        tabIndex={0}
        role="region"
        aria-label="Client videos"
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
      >
        <ul className="cl-video-list">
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

      {/* Modal to open video bigger */}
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
    </div>
  );
}

function Dashboards({ onChange, cols }) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef([]);
  const panelRef = useRef(null);
  const listRef = useRef(null);
  const fadeOutRef = useRef(null);

  // Kill a pending fade-out tween if the page unmounts mid-click.
  useEffect(() => () => {
    if (fadeOutRef.current) fadeOutRef.current.kill();
  }, []);

  const select = (i, focus) => {
    if (i === active) return;
    const panel = panelRef.current;
    if (panel) panel.style.minHeight = `${panel.offsetHeight}px`;
    const swap = () => {
      setActive(i);
    };
    if (prefersReduced() || !panel) {
      swap();
    } else {
      fadeOutRef.current = gsap.to(panel, { opacity: 0, duration: 0.15, ease: 'power1.out', onComplete: swap });
    }
    if (focus) tabRefs.current[i]?.focus();
  };

  // After swap: fade in, release min-height, refresh triggers.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    const panel = panelRef.current;
    const done = () => {
      panel.style.minHeight = '';
      onChange();
    };
    if (prefersReduced()) {
      gsap.set(panel, { opacity: 1 });
      done();
      return undefined;
    }
    const t = gsap.to(panel, { opacity: 1, duration: 0.3, ease: 'power1.out', onComplete: done });
    return () => t.kill();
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

  const t = tabs[active];
  return (
    <div className="cl-dash">
      <div className="cl-tablist" role="tablist" aria-label="Ad dashboards" ref={listRef} data-lenis-prevent-touch>
        {tabs.map((tab, i) => (
          <button
            key={tab.key}
            ref={(el) => (tabRefs.current[i] = el)}
            type="button"
            role="tab"
            id={`cl-tab-${tab.key}`}
            aria-selected={active === i}
            aria-controls={`cl-panel-${tab.key}`}
            tabIndex={active === i ? 0 : -1}
            className="cl-tab"
            onClick={() => select(i, false)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        ref={panelRef}
        role="tabpanel"
        id={`cl-panel-${t.key}`}
        aria-labelledby={`cl-tab-${t.key}`}
        className="cl-panel"
      >
        <p className="cl-result">{t.result}</p>
        <ShotGrid
          items={dashboards[t.key]}
          placeholders={PLACEHOLDER_DASHBOARDS}
          alt="Ad dashboard screenshot"
          w={1600}
          h={1000}
          cols={Math.min(cols, 2) === 1 ? 1 : cols === 3 ? 3 : 2}
          onLoad={onChange}
        />
      </div>
    </div>
  );
}

export default function ClientsPage() {
  const rootRef = useRef(null);
  const cols = useCols();
  const refresh = useCallback(() => {
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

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
        gsap.from('.cl-h1-line-inner', { yPercent: 110, duration: 1, ease, stagger: 0.12, delay: 0.1 });
        gsap.from('.cl-hero-sub', { opacity: 0, y: 16, duration: 0.9, ease, delay: 0.7 });

        gsap.utils.toArray('.cl-section').forEach((sec) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 85%', once: true } });
          tl.from(sec.querySelector('.cl-rule'), { scaleX: 0, transformOrigin: 'left center', duration: 0.9, ease })
            .from(sec.querySelector('.cl-label'), { y: 24, opacity: 0, duration: 0.8, ease }, '-=0.55')
            .from(sec.querySelector('.cl-statement'), { y: 24, opacity: 0, duration: 0.8, ease }, '-=0.55')
            .from(sec.querySelector('.cl-content'), { y: 24, opacity: 0, duration: 0.8, ease }, '-=0.55');
        });

        gsap.from('.cl-video-list', {
          y: 24,
          opacity: 0,
          duration: 0.9,
          ease,
          scrollTrigger: { trigger: '.cl-video-list', start: 'top 90%', once: true }
        });

        gsap.from('.cl-closing > *', {
          y: 24,
          opacity: 0,
          duration: 0.9,
          ease,
          stagger: 0.12,
          scrollTrigger: { trigger: '.cl-closing', start: 'top 85%', once: true }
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
    <div ref={rootRef} className="cl-page">
      <section className="cl-hero" aria-labelledby="cl-h1">
        <h1 id="cl-h1" className="cl-h1">
          <span className="cl-h1-line"><span className="cl-h1-line-inner">What clients</span></span>
          <span className="cl-h1-line"><span className="cl-h1-line-inner">say about us<span className="cl-dot" aria-hidden="true">.</span></span></span>
        </h1>
        <p className="cl-hero-sub">Don’t take our word for it.</p>
      </section>

      <section className="cl-section" aria-labelledby="cl-s1">
        <div className="cl-rule" aria-hidden="true" />
        <div className="cl-inner">
          <div className="cl-label"><span className="cl-num">01</span><span>Videos</span></div>
          <h2 id="cl-s1" className="cl-statement">Hear it from them.</h2>
        </div>
        <div className="cl-content cl-content-bleed">
          <Videos />
        </div>
      </section>

      <section className="cl-section" aria-labelledby="cl-s2">
        <div className="cl-rule" aria-hidden="true" />
        <div className="cl-inner">
          <div className="cl-label"><span className="cl-num">02</span><span>Messages</span></div>
          <h2 id="cl-s2" className="cl-statement">Unedited.</h2>
        </div>
        <div className="cl-content">
          <ShotGrid items={messages} placeholders={PLACEHOLDER_MESSAGES} alt="Client message screenshot" w={900} h={1200} cols={cols} onLoad={refresh} />
        </div>
      </section>

      <section className="cl-section" aria-labelledby="cl-s3">
        <div className="cl-rule" aria-hidden="true" />
        <div className="cl-inner">
          <div className="cl-label"><span className="cl-num">03</span><span>Ad dashboards</span></div>
          <h2 id="cl-s3" className="cl-statement">Real campaigns. Real results.</h2>
        </div>
        <div className="cl-content">
          <Dashboards onChange={refresh} cols={cols} />
        </div>
      </section>

      <section className="cl-closing-section" aria-labelledby="cl-close">
        <div className="cl-rule-static" aria-hidden="true" />
        <div className="cl-closing">
          <h2 id="cl-close" className="cl-closing-title">Your screenshot could be next.</h2>
          <Link href="/book" className="cl-cta btn-book">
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
