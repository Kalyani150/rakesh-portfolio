// Shared physics for "drop into a box, grab and throw" (About › Skills tags, Home › My work screens).
// Every element matching `selector` inside the stage becomes a rigid body that rains in from above
// once the box scrolls into view, can be dragged and flung, and is dropped again if thrown out.
import { useEffect } from "react";
import Matter from "matter-js";

const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint, Sleeping } = Matter;

const WALL = 120;
const STEP = 1000 / 60;

// freezeOnHover: hold an item still while the cursor rests on it (so a hover zoom does not shake).
export default function usePhysicsBox(stageRef, { selector, radius = (w, h) => h / 2, count = 0, freezeOnHover = false, upright = false }) {
  // upright: once an item slows down it turns back to straight (angle 0), so nothing ends up tilted or upside down
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stage.classList.add("still");
      return;
    }
    if (!stage.querySelector(selector)) return; // nothing to drop yet (e.g. projects still loading)

    let W = stage.clientWidth;
    let H = stage.clientHeight;
    let pairs = null; // created the first time the box scrolls into view
    let frame = 0;
    let last = 0;
    let owed = 0;

    // sleeping lets bodies that have come to rest stop completely instead of micro-jittering
    const engine = Engine.create({ enableSleeping: true });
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

    // On touch screens only a finger that lands on an item grabs it.
    let touching = false;
    const touchStart = (e) => {
      if (!e.target.closest(selector)) return;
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

    // Start above the box, 70px apart, so the items rain in one after another.
    const drop = ({ body, w }, i) => {
      const min = w / 2 + 4;
      Body.setPosition(body, { x: min + Math.random() * Math.max(0, W - min * 2), y: -80 - i * 70 });
      Body.setVelocity(body, { x: 0, y: 0 });
      Body.setAngularVelocity(body, 0);
      Body.setAngle(body, (Math.random() - 0.5) * 0.6);
    };

    // hover freeze: the body under the cursor turns static; grabbing or leaving releases it
    let held = null;
    const hold = (body) => {
      if (held === body || mouse.button === 0) return;
      unhold();
      held = body;
      Body.setStatic(body, true);
    };
    const unhold = () => {
      if (!held) return;
      Body.setStatic(held, false);
      Sleeping.set(held, false);
      held = null;
    };
    const unholdOnGrab = () => unhold();
    if (freezeOnHover) stage.addEventListener("mousedown", unholdOnGrab, true);
    const hoverOff = [];

    const build = () => {
      pairs = Array.from(stage.querySelectorAll(selector), (el, i) => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const body = Bodies.rectangle(0, 0, w, h, { restitution: 0.52, friction: 0.32, frictionAir: 0.012, chamfer: { radius: radius(w, h) } });
        const pair = { el, body, w, h };
        if (freezeOnHover) {
          const enter = () => hold(body);
          const leave = () => held === body && unhold();
          el.addEventListener("mouseenter", enter);
          el.addEventListener("mouseleave", leave);
          hoverOff.push(() => { el.removeEventListener("mouseenter", enter); el.removeEventListener("mouseleave", leave); });
        }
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
      if (upright) pairs.forEach(({ body }) => {
        if (body.isStatic || body.isSleeping || drag.body === body) return;
        const speed = Math.hypot(body.velocity.x, body.velocity.y);
        if (speed > 2.5) return; // let it tumble while flying
        const a = Math.atan2(Math.sin(body.angle), Math.cos(body.angle)); // nearest equivalent angle in -PI..PI
        if (Math.abs(a) < 0.002) { Body.setAngle(body, 0); Body.setAngularVelocity(body, 0); return; }
        Body.setAngle(body, a);
        Body.setAngularVelocity(body, -a * 0.12);
      });
      pairs.forEach((p, i) => {
        const { x, y } = p.body.position;
        if (y > H + 200 || x < -100 || x > W + 100) { if (held === p.body) unhold(); drop(p, i); } // flung out: drop it again
        p.el.style.transform = `translate(${x - p.w / 2}px, ${y - p.h / 2}px) rotate(${p.body.angle}rad)`;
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
      stage.removeEventListener("mousedown", unholdOnGrab, true);
      hoverOff.forEach((off) => off());
      stage.removeEventListener("mousemove", mouse.mousemove);
      stage.removeEventListener("mousedown", mouse.mousedown);
      stage.removeEventListener("mouseup", mouse.mouseup);
      Composite.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, [stageRef, selector, count, freezeOnHover, upright]); // eslint-disable-line react-hooks/exhaustive-deps
}
