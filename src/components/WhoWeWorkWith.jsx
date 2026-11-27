import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '../lib/router';

gsap.registerPlugin(ScrollTrigger);

const clientTypes = [
  'SaaS Founders',
  'Ecommerce & Product Brands',
  'Coaches & Consultants',
  'Agencies & Service Based Businesses',
  'Real Estate Agents & Companies',
  'Law Firms',
  'Financial Services',
  'Personal Brands & Course Creators'
];

export default function WhoWeWorkWith() {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const gridRef = useRef(null);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const headingEl = headingRef.current;
    const gridEl = gridRef.current;
    if (!sectionEl) return;

    const isReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isReduced) {
      if (headingEl) gsap.set(headingEl, { opacity: 1, y: 0 });
      if (gridEl) gsap.set(gridEl.children, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      if (headingEl) {
        gsap.fromTo(
          headingEl,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headingEl,
              start: 'top 85%',
              once: true
            }
          }
        );
      }

      if (gridEl) {
        gsap.fromTo(
          gridEl.children,
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: gridEl,
              start: 'top 80%',
              once: true
            }
          }
        );
      }
    }, sectionEl);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="who-we-work-with"
      style={{
        position: 'relative',
        zIndex: 2,
        width: '100%',
        minHeight: 'auto',
        backgroundColor: '#1C1C1C',
        color: '#E9E9E9',
        padding: 'clamp(96px, 12vw, 180px) 8vw clamp(96px, 12vw, 180px) 10vw',
        boxSizing: 'border-box'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '1440px',
          margin: '0 auto'
        }}
      >
        {/* Heading */}
        <h2
          ref={headingRef}
          style={{
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 700,
            lineHeight: 1.05,
            fontSize: 'clamp(2.5rem, 6vw, 6rem)',
            color: '#E9E9E9',
            textAlign: 'left',
            margin: '0 0 clamp(72px, 9vw, 140px) 0'
          }}
        >
          Who do we work with?
        </h2>

        {/* 4x2 Grid */}
        <ul ref={gridRef} className="who-we-work-grid">
          {clientTypes.map((title) => (
            <li key={title} className="who-we-work-card">
              <span>{title}</span>
            </li>
          ))}
        </ul>

        {/* Bottom CTA */}
        <div
          style={{
            textAlign: 'center',
            marginTop: 'clamp(64px, 8vw, 100px)'
          }}
        >
          <p
            style={{
              fontSize: 'clamp(1rem, 1.5vw, 1.35rem)',
              fontWeight: 400,
              color: 'rgba(233, 233, 233, 0.75)',
              margin: '0 0 2rem 0',
              lineHeight: 1.4
            }}
          >
            Brands ready to turn attention into growth.
          </p>
          <Link
            href="/book"
            className="btn-book-dark"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '0.9rem 2.2rem',
              borderRadius: '9999px',
              backgroundColor: '#E9E9E9',
              color: '#1A1A1A',
              fontFamily: 'var(--font-mono, monospace)',
              fontSize: '0.8rem',
              fontWeight: 800,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              transition: 'opacity 0.25s ease, transform 0.25s ease'
            }}
          >
            Book a Strategy Call
          </Link>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@600;700&display=swap');

        .who-we-work-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: clamp(12px, 1.75vw, 28px);
          width: 100%;
          list-style: none;
          padding: 0;
          margin: 0;
          box-sizing: border-box;
        }

        @media (max-width: 1023px) {
          .who-we-work-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 479px) {
          .who-we-work-grid {
            grid-template-columns: 1fr;
          }
        }

        .who-we-work-card {
          background-color: #E9E9E9;
          border-radius: 28px;
          aspect-ratio: 2.2 / 1;
          min-height: 100px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 24px;
          box-sizing: border-box;
          color: #1A1A1A;
          font-family: 'Poppins', sans-serif;
          font-weight: 600;
          line-height: 1.25;
          font-size: clamp(1rem, 1.5vw, 1.375rem);
          border: none;
          box-shadow: none;
        }

        .btn-book-dark:hover {
          opacity: 0.9;
          transform: translateY(-2px);
        }
      `}</style>
    </section>
  );
}
