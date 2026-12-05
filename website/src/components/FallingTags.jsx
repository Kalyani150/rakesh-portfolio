import { useEffect, useRef } from "react";
import Matter from "matter-js";

const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint } = Matter;

const COLORS = ["#ff6620", "#bdff00", "#b91b4c", "#111111", "#60a5fa", "#a78bfa", "#34d399", "#facc15", "#f472b6", "#22d3ee", "#fb923c"];
const DARK_TEXT_OFF = new Set(["#b91b4c", "#111111"]); // chips that need white text
const WALL = 120;
const STEP = 1000 / 60;

// Pill tags that drop into a box as real rigid bodies and can be dragged and thrown.
export default function FallingTags({ tags }) {
  const stageRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stage.classList.add("still");
      return;
    }

    let W = stage.clientWidth;
    let H = stage.clientHeight;
    let pairs = null; // created the first time the box scrolls into view
    let frame = 0;
    let last = 0;
    let owed = 0;

    const engine = Engine.create();
    engine.gravity.y = 1;

    const wall = { isStatic: true };
    const floor = Bodies.rectangle(W / 2, H + WALL / 2, W * 3, WALL, wall);
    const left = Bodies.rectangle(-WALL / 2, 0, WALL, H * 12, wall);
    const right = Bodies.rectangle(W + WALL / 2, 0, WALL, H * 12, wall);
    Composite.add(engine.world, [floor, left, right]);

    const mouse = Mouse.create(stage);
    // Let the wheel and touch swipes keep scrolling the page.
    ["wheel", "mousewheel", "DOMMouseScroll"].forEach((t) => mouse.element.removeEventListener(t, mouse.mousewheel));
    stage.removeEventListener("touchstart", mouse.mousedown);
    stage.removeEventListener("touchmove", mouse.mousemove);
    stage.removeEventListener("touchend", mouse.mouseup);

    const drag = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.16, render: { visible: false } } });
    Composite.add(engine.world, drag);

    // On touch screens only a finger that lands on a tag grabs it.
    let touching = false;
    const touchStart = (e) => {
      if (!e.target.closest(".fall-chip")) return;
      touching = true;
      mouse.mousedown(e);
    };
    const touchMove = (e) => touching && mouse.mousemove(e);
    const release = () => {
      touching = false;
      mouse.button = -1; // also covers letting go outside the box
    };
    const touchEnd = (e) => {
      if (touching) mouse.mouseup(e);
      release();
    };
    stage.addEventListener("touchstart", touchStart, { passive: false });
    stage.addEventListener("touchmove", touchMove, { passive: false });
    stage.addEventListener("touchend", touchEnd, { passive: false });
    stage.addEventListener("touchcancel", release);
    window.addEventListener("mouseup", release);

    // Start above the box, 70px apart, so the tags rain in one after another.
    const drop = ({ body, w }, i) => {
      const min = w / 2 + 4;
      Body.setPosition(body, { x: min + Math.random() * Math.max(0, W - min * 2), y: -80 - i * 70 });
      Body.setVelocity(body, { x: 0, y: 0 });
      Body.setAngularVelocity(body, 0);
      Body.setAngle(body, (Math.random() - 0.5) * 0.6);
    };

    const build = () => {
      pairs = Array.from(stage.querySelectorAll(".fall-chip"), (el, i) => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const body = Bodies.rectangle(0, 0, w, h, { restitution: 0.52, friction: 0.32, frictionAir: 0.012, chamfer: { radius: h / 2 } });
        const pair = { el, body, w, h };
        drop(pair, i);
        Composite.add(engine.world, body);
        return pair;
      });
    };

    const loop = (now) => {
      owed = Math.min(owed + (now - last), STEP * 4);
      last = now;
      while (owed >= STEP) {
        Engine.update(engine, STEP);
        owed -= STEP;
      }
      pairs.forEach((p, i) => {
        const { x, y } = p.body.position;
        if (y > H + 200 || x < -100 || x > W + 100) drop(p, i); // flung out: drop it again
        p.el.style.transform = `translate(${p.body.position.x - p.w / 2}px, ${p.body.position.y - p.h / 2}px) rotate(${p.body.angle}rad)`;
        p.el.style.visibility = "visible";
      });
      frame = requestAnimationFrame(loop);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    // Run only while the box is on screen.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return stop();
        if (frame) return;
        if (!pairs) build();
        last = performance.now();
        frame = requestAnimationFrame(loop);
      },
      { threshold: 0.25 }
    );
    seen.observe(stage);

    const resize = new ResizeObserver(() => {
      if (!stage.clientWidth || (stage.clientWidth === W && stage.clientHeight === H)) return;
      W = stage.clientWidth;
      H = stage.clientHeight;
      Body.setPosition(floor, { x: W / 2, y: H + WALL / 2 });
      Body.setPosition(right, { x: W + WALL / 2, y: 0 });
      pairs?.forEach((p, i) => p.body.position.x > W && drop(p, i));
    });
    resize.observe(stage);

    return () => {
      stop();
      seen.disconnect();
      resize.disconnect();
      stage.removeEventListener("touchstart", touchStart);
      stage.removeEventListener("touchmove", touchMove);
      stage.removeEventListener("touchend", touchEnd);
      stage.removeEventListener("touchcancel", release);
      window.removeEventListener("mouseup", release);
      stage.removeEventListener("mousemove", mouse.mousemove);
      stage.removeEventListener("mousedown", mouse.mousedown);
      stage.removeEventListener("mouseup", mouse.mouseup);
      Composite.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, []);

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
