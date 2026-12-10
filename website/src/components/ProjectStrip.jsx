// "My work": project screens drop into a box like the skill tags on About,
// and can be grabbed and thrown around. A plain click (no drag) opens the project.
import { useRef } from "react";
import { Link } from "react-router-dom";
import usePhysicsBox from "./usePhysicsBox.js";

const CLICK_SLOP = 6; // px the pointer may move and still count as a click
// a size for each screen (repeats), so the pile looks mixed rather than uniform
const SIZES = [1.35, 0.85, 1.1, 0.75, 1.2, 0.95, 1.45, 0.8, 1.05];

export default function ProjectStrip({ projects }) {
  const stageRef = useRef(null);
  const down = useRef(null);
  usePhysicsBox(stageRef, { selector: ".drop-shot", radius: () => 10, count: projects.length, freezeOnHover: true, upright: true });

  // a drag ends in a click event too: swallow it so throwing a screen doesn't open the project
  const onPointerDown = (e) => { down.current = { x: e.clientX, y: e.clientY }; };
  const onClickCapture = (e) => {
    const d = down.current;
    if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > CLICK_SLOP) e.preventDefault();
  };

  // the zoom is on the inner .drop-zoom (the outer link carries the physics transform);
  // grow from the point that keeps the enlarged screen fully inside the box:
  // resting on the floor it grows upward, near a side it grows inward
  const aim = (e) => {
    const el = e.currentTarget;
    const box = stageRef.current.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const grow = 1 + 0.6 / (parseFloat(el.style.getPropertyValue("--s")) || 1);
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
      <p className="drop-hint">Grab a screen and throw it around. Click one to open it.</p>
      <div ref={stageRef} className="fall-stage drop-stage" onPointerDown={onPointerDown} onClickCapture={onClickCapture}>
        {projects.map((p, i) => (
          <Link key={p.id} className="drop-shot" to={`/project/${p.id}`} state={{ project: p }} draggable={false} style={{ "--s": SIZES[i % SIZES.length] }} onMouseEnter={aim}>
            <span className="drop-zoom">
              <img src={p.imageUrl} alt={p.title} draggable={false} />
              <span className="drop-name">{p.title}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
