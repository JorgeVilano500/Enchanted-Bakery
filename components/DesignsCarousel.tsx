'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Design } from '@/content/en/designs';
import { designsSection as t } from '@/content/en/home';
import { getPosition, wrapIndex } from '@/lib/carousel';
import { PhotoPlaceholder } from './PhotoPlaceholder';
import { TreatIcon } from './TreatIcon';
import styles from './DesignsCarousel.module.css';

const SWIPE_THRESHOLD = 40; // px, from the design guide

function ArrowGlyph() {
  // Drawn pointing left; the "next" button mirrors it in CSS.
  return (
    <svg viewBox="0 0 15 7" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <path d="M14.5 3.5H0.6M4.2 0.75L0.6 3.5l3.6 2.75" />
    </svg>
  );
}

type DesignsCarouselProps = { designs: readonly Design[] };

export function DesignsCarousel({ designs }: DesignsCarouselProps) {
  const [current, setCurrent] = useState(0);
  const startX = useRef<number | null>(null);
  // A mouse/trackpad drag ends with a click on the card under the pointer, which by then
  // is a side card; without this flag that click would undo the swipe.
  const swiped = useRef(false);
  const count = designs.length;
  const show = (index: number) => setCurrent(wrapIndex(index, count));

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      show(current - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      show(current + 1);
    }
  }

  function onPointerUp(e: PointerEvent) {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > SWIPE_THRESHOLD) {
      swiped.current = true;
      show(current + (dx < 0 ? 1 : -1));
    }
  }

  function onCardClick(index: number) {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    show(index);
  }

  return (
    <>
      <div className={styles.car}>
        <button type="button" className={styles.arrow} aria-label={t.previous} onClick={() => show(current - 1)}>
          <ArrowGlyph />
        </button>
        <div
          className={styles.stage}
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label={t.regionLabel}
          onKeyDown={onKeyDown}
          onPointerDown={(e) => {
            startX.current = e.clientX;
            swiped.current = false;
          }}
          onPointerUp={onPointerUp}
          // A gesture that leaves the carousel or is cancelled never counts as a swipe.
          onPointerLeave={() => (startX.current = null)}
          onPointerCancel={() => (startX.current = null)}
        >
          {designs.map((design, i) => {
            const pos = getPosition(i, current, count);
            return (
              <article
                key={design.id}
                className={styles.slide}
                data-pos={Math.abs(pos) <= 1 ? pos : 'x'}
                aria-hidden={pos !== 0}
                onClick={pos !== 0 ? () => onCardClick(i) : undefined}
              >
                <PhotoPlaceholder variant="slide">
                  <TreatIcon name={design.icon} />
                </PhotoPlaceholder>
                <h3>{design.title}</h3>
                <p>{design.description}</p>
              </article>
            );
          })}
        </div>
        <button
          type="button"
          className={`${styles.arrow} ${styles.next}`}
          aria-label={t.next}
          onClick={() => show(current + 1)}
        >
          <ArrowGlyph />
        </button>
      </div>
      <div className={styles.dots}>
        {designs.map((design, i) => (
          <button
            key={design.id}
            type="button"
            aria-label={t.showDesign(design.title)}
            aria-current={i === current ? 'true' : undefined}
            onClick={() => show(i)}
          />
        ))}
      </div>
      <p className="note" aria-live="polite" style={{ margin: 0 }}>
        {t.announce(designs[current].title, current + 1, count)}
      </p>
    </>
  );
}
