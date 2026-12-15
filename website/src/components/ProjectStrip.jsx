// "My work": project screens drop into a box like the skill tags on About,
// and can be grabbed and thrown around. A plain click (no drag) opens the project.
// Every screen carries a label (name + category); hover, keyboard focus or a tap enlarges the screen and
// opens the label into a small card. On touch screens the first tap shows the card, the second opens the project.
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { hasCaseStudy, sized } from "../content";
import usePhysicsBox from "./usePhysicsBox.js";

const CLICK_SLOP = 6; // px the pointer may move and still count as a click
// a size for each screen (repeats), so the pile looks mixed rather than uniform
const SIZES = [1.35, 0.85, 1.1, 0.75, 1.2, 0.95, 1.45, 0.8, 1.05];

export default function ProjectStrip({ projects }) {
  const stageRef = useRef(null);
  const down = useRef(null);
  const navigate = useNavigate();
  const cursor = useRef({ x: -1, y: -1 }); // last real mouse position
  const [open, setOpen] = useState(null); // id of the screen opened by a tap
  usePhysicsBox(stageRef, { selector: ".drop-shot", radius: () => 10, count: projects.length, freezeOnHover: true, upright: true });

  // a drag ends in a click event too: swallow it so throwing a screen doesn't open the project
  const onPointerDown = (e) => { down.current = { x: e.clientX, y: e.clientY }; };
  const onClickCapture = (e) => {
    const d = down.current;
    if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > CLICK_SLOP) e.preventDefault();
  };

  // the physics cancels the click that normally follows a touch, so taps are handled here
  const onTouchStart = (e) => {
    const t = e.changedTouches[0];
    down.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e, p) => {
    const t = e.changedTouches[0];
    const d = down.current;
    if (!d || Math.hypot(t.clientX - d.x, t.clientY - d.y) > CLICK_SLOP) return;
    if (e.cancelable) e.preventDefault(); // no second, browser-made click
    if (open === p.id) return navigate(`/project/${p.id}`, { state: { project: p } });
    aim(e);
    setOpen(p.id);
  };

  // Escape or a tap elsewhere closes the card (Escape also covers hover and keyboard focus)
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    const key = (e) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      setQuiet(true);
    };
    const out = (e) => { if (!e.target.closest?.(".drop-shot")) setOpen(null); };
    document.addEventListener("keydown", key);
    document.addEventListener("touchstart", out, { passive: true });
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("touchstart", out);
    };
  }, []);

  // the zoom is on the inner .drop-zoom (the outer link carries the physics transform);
  // grow from the point that keeps the enlarged screen fully inside the box:
  // resting on the floor it grows upward, near a side it grows inward
  const aim = (e) => {
    const el = e.currentTarget;
    const box = stageRef.current.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const css = getComputedStyle(el);
    const grow = 1 + (parseFloat(css.getPropertyValue("--extra")) || 0.6) / (parseFloat(css.getPropertyValue("--s")) || 1);
    const pad = 8;
    const fit = (start, size, room) => {
      const extra = size * (grow - 1); // how much bigger it gets along this axis
      const lo = (start + size + extra - (room - pad)) / extra; // smallest origin that keeps the far edge in
      const hi = (start - pad) / extra; // largest origin that keeps the near edge in
      return Math.min(1, Math.max(0, Math.min(Math.max(0.5, lo), hi)));
    };
    const ox = fit(r.left - box.left, r.width, box.width);
    const oy = fit(r.top - box.top, r.height, box.height);
    el.firstElementChild.style.transformOrigin = `${ox * 100}% ${oy * 100}%`;
  };

  return (
    <div className="ps-strip ab-fall drop-box" role="group" aria-label="Projects">
      <div ref={stageRef} className={"fall-stage drop-stage" + (quiet ? " quiet" : "")} onMouseMove={(e) => { cursor.current = { x: e.clientX, y: e.clientY }; }} onPointerDown={onPointerDown} onClickCapture={onClickCapture}>
        {projects.map((p, i) => (
          <Link
            key={p.id}
            className={"drop-shot" + (open === p.id ? " open" : "")}
            to={`/project/${p.id}`}
            state={{ project: p }}
            draggable={false}
            style={{ "--s": SIZES[i % SIZES.length] }}
            aria-label={`${p.title}${hasCaseStudy(p) ? " case study" : " project"}`}
            onMouseEnter={(e) => {
              // a screen sliding under a resting cursor also "enters": only a moved mouse reopens after Escape
              if (e.clientX !== cursor.current.x || e.clientY !== cursor.current.y) setQuiet(false);
              aim(e);
            }}
            onFocus={(e) => { setQuiet(false); aim(e); }}
            onTouchStart={onTouchStart}
            onTouchEnd={(e) => onTouchEnd(e, p)}
          >
            <span className="drop-zoom">
              <img src={sized(p.imageUrl, 800)} alt={`${p.title}, ${p.tag || p.category || "project"} design screenshot`} draggable={false} />
              <span className="drop-chip">
                <b>{p.title}</b>
                {p.tag && <small>{p.tag}</small>}
                <span className="drop-more">
                  <span>
                    {(p.role || p.kind) && <em>{p.role ? `Role: ${p.role.replace(/designer/i, "Designer")}` : p.kind}</em>}
                    {p.blurb && <span className="drop-blurb">{p.blurb}</span>}
                    <span className="drop-go">{hasCaseStudy(p) ? "View case study" : "View project"} →</span>
                  </span>
                </span>
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
