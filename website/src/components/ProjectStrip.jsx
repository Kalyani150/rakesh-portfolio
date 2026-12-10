// "My work": project screens drop into a box like the skill tags on About,
// and can be grabbed and thrown around. A plain click (no drag) opens the project.
import { useRef } from "react";
import { Link } from "react-router-dom";
import usePhysicsBox from "./usePhysicsBox.js";

const CLICK_SLOP = 6; // px the pointer may move and still count as a click

export default function ProjectStrip({ projects }) {
  const stageRef = useRef(null);
  const down = useRef(null);
  usePhysicsBox(stageRef, { selector: ".drop-shot", radius: () => 10, count: projects.length });

  // a drag ends in a click event too: swallow it so throwing a screen doesn't open the project
  const onPointerDown = (e) => { down.current = { x: e.clientX, y: e.clientY }; };
  const onClickCapture = (e) => {
    const d = down.current;
    if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > CLICK_SLOP) e.preventDefault();
  };

  return (
    <div className="ps-strip ab-fall drop-box" role="group" aria-label="Projects">
      <p className="drop-hint">Grab a screen and throw it around. Click one to open it.</p>
      <div ref={stageRef} className="fall-stage drop-stage" onPointerDown={onPointerDown} onClickCapture={onClickCapture}>
        {projects.map((p) => (
          <Link key={p.id} className="drop-shot" to={`/project/${p.id}`} state={{ project: p }} draggable={false}>
            <img src={p.imageUrl} alt={p.title} draggable={false} />
            <span className="drop-name">{p.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
