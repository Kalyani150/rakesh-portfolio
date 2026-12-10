import { useRef } from "react";
import usePhysicsBox from "./usePhysicsBox.js";

const COLORS = ["#ff6620", "#bdff00", "#b91b4c", "#111111", "#60a5fa", "#a78bfa", "#34d399", "#facc15", "#f472b6", "#22d3ee", "#fb923c"];
const DARK_TEXT_OFF = new Set(["#b91b4c", "#111111"]); // chips that need white text

// Pill tags that drop into a box as real rigid bodies and can be dragged and thrown.
export default function FallingTags({ tags }) {
  const stageRef = useRef(null);
  usePhysicsBox(stageRef, { selector: ".fall-chip", count: tags.length });

  return (
    <div className="ab-fall" role="group" aria-label="Skills">
      <div ref={stageRef} className="fall-stage">
        {tags.map((t, i) => {
          const bg = COLORS[i % COLORS.length];
          return (
            <span key={t} className="fall-chip" style={{ background: bg, color: DARK_TEXT_OFF.has(bg) ? "#fff" : "#0a0d18" }}>
              {t}
            </span>
          );
        })}
      </div>
    </div>
  );
}
