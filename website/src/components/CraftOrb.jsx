// Animated showpiece beside "My areas of focus": a liquid orb in an arch, an orbit,
// a turning badge, the start year and a card that rotates through the projects.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FALLBACK_PROJECTS } from "../content";

// artwork coordinates (the box keeps this shape at any size)
const W = 760;
const H = 640;
const BLOB = { x: 369, y: 330, size: 500 };
const ORBIT = { x: 370, y: 368, rx: 294, ry: 104, tilt: -10 };

const VERT = "attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }";

const FRAG = `
precision highp float;
varying vec2 v;
uniform float t;

vec3 hash(vec3 p){
  p = vec3(dot(p, vec3(127.1,311.7,74.7)), dot(p, vec3(269.5,183.3,246.1)), dot(p, vec3(113.5,271.9,124.6)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p), u = f*f*(3.0 - 2.0*f);
  #define G(o) dot(hash(i + o), f - o)
  return mix(mix(mix(G(vec3(0,0,0)), G(vec3(1,0,0)), u.x), mix(G(vec3(0,1,0)), G(vec3(1,1,0)), u.x), u.y),
             mix(mix(G(vec3(0,0,1)), G(vec3(1,0,1)), u.x), mix(G(vec3(0,1,1)), G(vec3(1,1,1)), u.x), u.y), u.z);
}

void main(){
  float a = atan(v.y, v.x);
  vec3 ring = vec3(cos(a), sin(a), 0.0);
  // the outline slowly changes shape
  float r = 0.752 + 0.1 * noise(ring * 1.3 + vec3(0.0, 0.0, t * 0.5)) + 0.018 * noise(ring * 1.9 - vec3(t * 0.38))
          + 0.018 * cos(3.0 * a + t * 0.8);
  float d = length(v) / r;
  float inside = 1.0 - smoothstep(0.988, 1.004, d);

  float z = sqrt(max(0.0, 1.0 - d * d));
  vec3 n = normalize(vec3(v / r, z + 0.05));

  // flowing silk bands: noise bent by more noise
  vec3 q = vec3(v / r * (1.0 + (1.0 - z) * 0.35), t * 0.16);
  vec2 warp = vec2(noise(q * 1.05 + vec3(0.0, 0.0, t * 0.08)), noise(q * 1.05 + vec3(5.2, 1.3, 0.0)));
  float f = noise(vec3(q.x * 0.8 + warp.x * 1.3, q.y * 2.0 + warp.y * 1.8, q.z));
  float band = smoothstep(-0.32, 0.36, f);

  vec3 col = mix(vec3(0.2, 0.008, 0.032), vec3(0.7, 0.012, 0.13), smoothstep(0.0, 0.55, band));
  col = mix(col, vec3(1.0, 0.06, 0.23), smoothstep(0.5, 1.0, band));

  float light = clamp(dot(n, normalize(vec3(0.35, 0.65, 0.62))), 0.0, 1.0);
  col *= 0.24 + 1.08 * light;

  // glossy highlight, stretched on a slant
  vec2 s = v - vec2(0.17, 0.31) - 0.04 * vec2(sin(t * 0.7), cos(t * 0.5));
  s = mat2(0.766, -0.643, 0.643, 0.766) * s;
  col += vec3(1.0, 0.82, 0.72) * exp(-dot(s * vec2(8.5, 17.0), s * vec2(8.5, 17.0))) * 0.95;

  // warm rim
  float rim = pow(1.0 - z, 3.0);
  col = mix(col, vec3(1.0, 0.52, 0.36), clamp(rim * 1.1, 0.0, 1.0));

  float halo = d > 1.0 ? exp(-(d - 1.0) * 13.0) * 0.32 : 0.0;
  halo *= 1.0 - smoothstep(0.9, 1.0, length(v));
  vec3 outc = col * inside + vec3(0.9, 0.08, 0.2) * halo * (1.0 - inside);
  gl_FragColor = vec4(outc, inside + halo * (1.0 - inside));
}`;

const pct = (n, of) => `${(n / of) * 100}%`;

export default function CraftOrb({ projects }) {
  const box = useRef(null);
  const canvas = useRef(null);
  const back = useRef(null);
  const front = useRef(null);
  const [index, setIndex] = useState(0);
  const [flat, setFlat] = useState(false); // no WebGL: show a plain orb

  const list = projects.length ? projects : FALLBACK_PROJECTS;
  const project = list[index % list.length];

  // move on to the next project every few seconds
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((i) => i + 1), 2800);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const c = canvas.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = c.getContext("webgl", { alpha: true, premultipliedAlpha: true });
    let program = null;
    let buffer = null;
    let time = null;

    if (gl) {
      const shader = (type, source) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, source);
        gl.compileShader(s);
        return s;
      };
      program = gl.createProgram();
      gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(program);
      if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        time = gl.getUniformLocation(program, "t");
      } else {
        console.error(gl.getProgramInfoLog(program));
      }
    }
    if (!buffer) setFlat(true);

    const dots = [back.current, front.current];
    const draw = (seconds) => {
      // the little planet: behind the orb on the far half of the orbit, in front on the near half
      const a = seconds * 1.13 + 0.3; // one lap in about 5.5s
      const tilt = (ORBIT.tilt * Math.PI) / 180;
      const ex = Math.cos(a) * ORBIT.rx;
      const ey = Math.sin(a) * ORBIT.ry;
      const x = ORBIT.x + ex * Math.cos(tilt) - ey * Math.sin(tilt);
      const y = ORBIT.y + ex * Math.sin(tilt) + ey * Math.cos(tilt);
      const near = Math.sin(a) > 0 ? 1 : 0;
      dots.forEach((dot, i) => {
        dot.setAttribute("cx", x);
        dot.setAttribute("cy", y);
        dot.style.opacity = i === near ? 1 : 0;
      });

      if (!buffer) return;
      const size = Math.round(c.clientWidth * Math.min(window.devicePixelRatio || 1, 1.5));
      if (c.width !== size) c.width = c.height = size;
      gl.viewport(0, 0, size, size);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      const p = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(p);
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    let frame = 0;
    const loop = (now) => {
      draw(now / 1000);
      frame = requestAnimationFrame(loop);
    };
    // animate only while it is on screen
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      box.current.classList.toggle("paused", !entry.isIntersecting);
      if (!entry.isIntersecting) return;
      if (still) draw(2);
      else frame = requestAnimationFrame(loop);
    });
    seen.observe(box.current);

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      if (program) gl.deleteProgram(program);
      if (buffer) gl.deleteBuffer(buffer);
    };
  }, []);

  // a small dot follows the pointer and a ring trails after it
  useEffect(() => {
    const el = box.current;
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const dot = el.querySelector(".orb-cursor-dot");
    const ring = el.querySelector(".orb-cursor-ring");
    const mouse = { x: 0, y: 0 };
    const trail = { x: 0, y: 0 };
    let frame = 0;
    const follow = () => {
      trail.x += (mouse.x - trail.x) * 0.14;
      trail.y += (mouse.y - trail.y) * 0.14;
      dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px)`;
      ring.style.transform = `translate(${trail.x}px, ${trail.y}px)`;
      frame = requestAnimationFrame(follow);
    };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      if (!frame) {
        Object.assign(trail, mouse);
        el.classList.add("live");
        frame = requestAnimationFrame(follow);
      }
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      el.classList.remove("live");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      leave();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const orbit = (half) => {
    const sweep = half === "near" ? 1 : 0;
    return `M ${ORBIT.x - ORBIT.rx} ${ORBIT.y} A ${ORBIT.rx} ${ORBIT.ry} 0 0 ${1 - sweep} ${ORBIT.x + ORBIT.rx} ${ORBIT.y}`;
  };
  const turn = `rotate(${ORBIT.tilt} ${ORBIT.x} ${ORBIT.y})`;

  return (
    <div ref={box} className="orb">
      {/* dark tilted card the whole showpiece sits on */}
      <span className="orb-bg" aria-hidden="true" />

      <svg className="orb-layer" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <path className="orb-orbit" d={orbit("far")} transform={turn} />
        <circle ref={back} className="orb-planet" r="12" />
      </svg>

      <canvas
        ref={canvas}
        className={"orb-blob" + (flat ? " flat" : "")}
        style={{ left: pct(BLOB.x - BLOB.size / 2, W), top: pct(BLOB.y - BLOB.size / 2, H), width: pct(BLOB.size, W) }}
        aria-hidden="true"
      />

      <svg className="orb-layer" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <ellipse className="orb-streak" cx="368" cy="338" rx="332" ry="15" transform="rotate(-35 368 338)" />
        <path className="orb-orbit" d={orbit("near")} transform={turn} />
        <circle ref={front} className="orb-planet" r="12" />
      </svg>

      <div className="orb-badge" aria-hidden="true">
        <svg viewBox="0 0 150 150">
          <defs>
            <path id="orb-ring" d="M75,75 m-55,0 a55,55 0 1,1 110,0 a55,55 0 1,1 -110,0" />
          </defs>
          <text><textPath href="#orb-ring" textLength="342">UI/UX DESIGNER • HYDERABAD • OPEN TO WORK •</textPath></text>
        </svg>
        <span>✦</span>
      </div>

      <p className="orb-year">
        <small>At KBK since</small>
        <b>2025</b>
      </p>

      <Link
        className="orb-card"
        to={projects.length ? `/project/${project.id}` : "/projects"}
        state={projects.length ? { project } : undefined}
      >
        <span className="orb-card-label"><i />Selected work</span>
        <span key={project.id} className="orb-card-item">
          <b>{project.title}</b> {(project.category || "").split(/\s*[•·]\s*/)[0]}
        </span>
      </Link>

      <span className="orb-cursor-dot" aria-hidden="true" />
      <span className="orb-cursor-ring" aria-hidden="true" />
    </div>
  );
}
