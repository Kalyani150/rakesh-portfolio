// "My work" strip: every project screen in a row that drifts along on its own.
// Hover (or keyboard focus) pauses it; the arrow buttons below glide it one screen left or right.
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

const SECONDS_PER_SHOT = 5; // auto-scroll pace: one screen every 5 seconds

export default function ProjectStrip({ projects }) {
  const strip = useRef(null);
  const track = useRef(null);
  const motion = useRef({ offset: 0, target: 0, paused: false });

  useEffect(() => {
    const el = track.current;
    const m = motion.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      const shot = el.firstElementChild;
      if (shot) {
        const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
        const step = shot.offsetWidth + gap;
        const loop = (el.scrollWidth + gap) / 2; // the list is drawn twice: one copy's length
        if (!m.paused && !still) m.target += (step / SECONDS_PER_SHOT) * dt;
        m.offset += (m.target - m.offset) * Math.min(1, dt * 8);
        // wrap both values together so the loop never shows a jump
        if (loop > 0) {
          while (m.offset >= loop) { m.offset -= loop; m.target -= loop; }
          while (m.offset < 0) { m.offset += loop; m.target += loop; }
        }
        el.style.transform = `translateX(${-m.offset}px)`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const nudge = (dir) => {
    const el = track.current;
    const shot = el.firstElementChild;
    if (!shot) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    motion.current.target += dir * (shot.offsetWidth + gap);
  };
  const pause = (on) => () => { motion.current.paused = on; };

  return (
    <>
      <div
        ref={strip}
        className="ps-strip"
        onPointerEnter={pause(true)}
        onPointerLeave={pause(false)}
        onFocus={pause(true)}
        onBlur={pause(false)}
      >
        <div ref={track} className="ps-track">
          {[0, 1].map((copy) =>
            projects.map((p) => (
              <Link
                key={`${copy}-${p.id}`}
                className="ps-shot"
                to={`/project/${p.id}`}
                state={{ project: p }}
                aria-hidden={copy === 1 || undefined}
                tabIndex={copy === 1 ? -1 : undefined}
              >
                <img src={p.imageUrl} alt={copy === 0 ? p.title : ""} loading="lazy" />
                <span className="ps-shot-name">{p.title}</span>
              </Link>
            ))
          )}
        </div>
      </div>
      <div className="ps-arrows">
        <button type="button" className="ps-arrow" onClick={() => nudge(-1)} aria-label="Previous projects">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <button type="button" className="ps-arrow" onClick={() => nudge(1)} aria-label="Next projects">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </>
  );
}
