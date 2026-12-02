// Sections of the Services page.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { firebaseReady } from "../firebase";
import { listProjects } from "../services/projects";
import { FALLBACK_PROJECTS, PROFILE } from "../content";

gsap.registerPlugin(ScrollTrigger);

// ---------------- illustrations ----------------
const Win = ({ x, y, w, h, hi }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect className="art-card" width={w} height={h} rx="10" />
    {[11, 19, 27].map((cx) => <circle key={cx} className="art-line" cx={cx} cy="10" r="2.2" />)}
    <rect className={hi ? "art-hi" : "art-soft"} x="5" y="19" width={w - 10} height={h - 24} rx="7" />
    <rect className="art-line" x={w * 0.25} y={h * 0.42} width={w * 0.5} height="6" rx="3" />
    <rect className="art-line" x={w * 0.2} y={h * 0.55} width={w * 0.6} height="3" rx="1.5" />
    <rect className="art-line" x={w * 0.38} y={h * 0.67} width={w * 0.24} height="7" rx="3.5" />
  </g>
);

const hex = (x, y, r) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

function MapArt() {
  const cells = [[125, 60], [185, 60], [245, 60], [305, 60], [95, 112], [155, 112], [275, 112], [335, 112], [125, 164], [185, 164], [245, 164], [305, 164]];
  return (
    <svg viewBox="0 0 430 224">
      {cells.map(([x, y]) => (
        <g key={`${x}-${y}`} opacity={x < 130 || x > 300 ? 0.55 : 1}>
          <polygon className="art-card" points={hex(x, y, 30)} />
          <circle className="art-line" cx={x} cy={y} r="6" />
        </g>
      ))}
      <g className="art-float">
        <polygon className="art-card" points={hex(215, 112, 46)} />
        <polygon className="art-hi" points={hex(215, 112, 37)} />
        <rect className="art-line" x="197" y="100" width="36" height="6" rx="3" />
        <rect className="art-line" x="201" y="111" width="28" height="4" rx="2" />
        <rect className="art-line" x="208" y="120" width="14" height="4" rx="2" />
      </g>
    </svg>
  );
}

function JourneyArt() {
  return (
    <svg viewBox="0 0 350 190">
      <circle className="art-card" cx="165" cy="62" r="34" />
      <path className="art-card" d="M104 168c0-34 28-56 61-56s61 22 61 56c0 8-122 8-122 0Z" />
      <g className="art-float">
        <circle className="art-card" cx="72" cy="94" r="34" />
        <circle className="art-hi" cx="72" cy="94" r="27" />
        <text className="art-mark" x="72" y="106" textAnchor="middle">?</text>
      </g>
      <g className="art-float late"><Win x={214} y={30} w={96} h={96} hi /></g>
    </svg>
  );
}

function MismatchArt() {
  return (
    <svg viewBox="0 0 350 190">
      <path className="art-dash" d="M112 40h58v26M166 138v16h56" />
      <Win x={16} y={18} w={96} h={96} />
      <Win x={222} y={62} w={96} h={96} />
      <g className="art-float">
        <path className="art-card" d="M158 66q8-13 16 0l36 62q6 12-8 12h-72q-14 0-8-12Z" />
        <path className="art-hi" d="M161 74q5-8 10 0l30 52q4 8-5 8h-60q-9 0-5-8Z" />
        <text className="art-mark" x="166" y="124" textAnchor="middle">!</text>
      </g>
    </svg>
  );
}

function ScaleArt() {
  return (
    <svg viewBox="0 0 430 190">
      <rect className="art-dash" x="24" y="40" width="382" height="112" rx="12" />
      <Win x={40} y={52} w={120} h={88} />
      <Win x={270} y={52} w={120} h={88} />
      <g className="art-float"><Win x={130} y={26} w={170} h={140} hi /></g>
    </svg>
  );
}

// ---------------- icons ----------------
const ICONS = {
  research: <><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" /><circle cx="11.5" cy="11.5" r="3.5" /><path d="m14 14 2.5 2.5" /></>,
  layers: <><path d="M12 3 3 8l9 5 9-5-9-5Z" /><path d="m3 12.5 9 5 9-5M3 17l9 5 9-5" /></>,
  flow: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /><path d="M6.5 10v5.5a2 2 0 0 0 2 2H14" /></>,
  wire: <><rect x="9" y="3" width="6" height="5" rx="1" /><rect x="3" y="16" width="6" height="5" rx="1" /><rect x="15" y="16" width="6" height="5" rx="1" /><path d="M12 8v4M6 16v-4h12v4" /></>,
  brush: <><path d="m14 4 6 6-7 7-6-6 7-7Z" /><path d="m7 11-3 3c-1.5 1.5 0 6-1 7 2-.5 5.5.5 7-1l3-3" /></>,
  play: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="m10 9 5 3-5 3V9Z" /></>,
  screens: <><rect x="3" y="4" width="13" height="12" rx="2" /><rect x="14" y="10" width="7" height="11" rx="2" /><path d="M6 20h5" /></>,
  system: <><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="3.5" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></>,
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 5l-4 14" />,
  star: <path d="m12 3 2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100-4.400-4.300 6.100-.9L12 3Z" />,
  pin: <><path d="M12 21.500s-7-6.200-7-11.500a7 7 0 0 1 14 0c0 5.300-7 11.500-7 11.500Z" /><circle cx="12" cy="10" r="2.5" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500a6.500 6.500 0 0 1 3.500 5.500" /></>,
  rocket: <><path d="M12 15 9 12c2-5 6-8.500 11-9-.5 5-4 9-9 11Z" /><path d="M9 12H5l3-4h3M12 15v4l4-3v-3M6 15c-2 .5-3 3-3 6 3 0 5.500-1 6-3" /></>,
  grow: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  team: <><rect x="3" y="3" width="8" height="8" rx="4" /><rect x="13" y="13" width="8" height="8" rx="2" /><path d="M17 3v8M13 7h8M7 13v8M3 17h8" /></>,
};
const Icon = ({ name }) => (
  <svg className="sx-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>
);

// ---------------- content ----------------
const PROBLEMS = [
  { title: "Confusing navigation", text: "Sites and tools that have grown page by page, until people can’t tell where to go next.", Art: MapArt, artFirst: true },
  { title: "Drop-offs in key journeys", text: "Sign-up, enquiry, search and checkout steps that ask too much or explain too little, so people leave before they finish.", Art: JourneyArt },
  { title: "Mismatched screens", text: "Buttons, forms and layouts that behave differently from page to page and slowly wear down trust.", Art: MismatchArt },
  { title: "Designs that don’t grow", text: "One-off screens that make every new feature slower to design and harder for developers to build.", Art: ScaleArt, artFirst: true },
];

const CAPABILITIES = [
  ["research", "User research", "I learn who the product is for, what they are trying to do and where the current experience gets in their way."],
  ["layers", "Information architecture", "I sort pages, content and features into a structure and navigation that feel predictable."],
  ["flow", "User flows", "I map the steps and decisions behind each important task before any screen is polished."],
  ["wire", "Wireframing", "I settle layout and hierarchy early, while changes are still quick to make."],
  ["brush", "UI design", "I turn the structure into clear, consistent screens with type, colour, components and states."],
  ["play", "Prototyping", "I build clickable prototypes so you can try the key journeys before development starts."],
  ["screens", "Responsive design", "I design layouts that work comfortably on phones, tablets and desktops."],
  ["system", "Design systems", "I set up reusable components and rules that keep the product consistent as it grows."],
  ["code", "Developer handoff", "I prepare specs and assets and stay close while developers build the design."],
];

// Estimates to confirm: edit these to match how long your projects really take.
const TIMELINES = [
  ["research", "UX review & focused research", "1–2", "weeks"],
  ["brush", "Landing page design", "1–2", "weeks"],
  ["screens", "Business website UI/UX", "3–5", "weeks"],
  ["system", "Dashboard or SaaS product", "6–10", "weeks"],
];

const CLIENTS = [
  ["rocket", "New products", "Shape the first version: the key journeys, the screens and a prototype you can show before development starts."],
  ["grow", "Growing businesses", "Rework a website or tool so it explains itself, works on every screen and is ready for what you add next."],
  ["team", "Product & dev teams", "Bring flows, components and handoff-ready screens to a team that needs design support while building."],
];

const WHY = [
  ["star", "1+", "years of experience"],
  ["users", "10+", "happy clients"],
  ["layers", "20+", "projects delivered"],
];

// ---------------- sections ----------------
function SelectedWork() {
  const ref = useRef(null);
  const [projects, setProjects] = useState(null);

  useEffect(() => {
    let live = true;
    const use = (rows) => live && setProjects((rows.length ? rows : FALLBACK_PROJECTS).slice(0, 4));
    if (!firebaseReady) use([]);
    else listProjects().then(use).catch((err) => { console.error(err); use([]); });
    return () => { live = false; };
  }, []);

  // each card shrinks and dims as the next one slides over it
  useEffect(() => {
    if (!projects) return;
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const cards = gsap.utils.toArray(".sx-project");
      cards.slice(0, -1).forEach((card, i) => {
        gsap.to(card.firstElementChild, {
          scale: 0.92, filter: "brightness(.55)", ease: "none",
          // from the moment the next card touches this one until it has fully stacked
          scrollTrigger: {
            trigger: cards[i + 1],
            start: () => `top ${parseFloat(card.style.top) + card.offsetHeight}px`,
            end: () => `top ${parseFloat(cards[i + 1].style.top)}px`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });
    }, ref);
    // the page just grew, so put the triggers back in page order and measure again
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [projects]);

  return (
    <section ref={ref} className="sx-work">
      <h2>Selected work</h2>
      <div className="sx-stack">
        {(projects || []).map((p, i) => (
          <div key={p.id} className="sx-project" style={{ top: `${90 + i * 18}px` }}>
            <Link to={`/project/${p.id}`} state={{ project: p }}>
              <span className="sx-project-copy">
                <span className="sx-project-head"><b>{p.title}</b>{p.category && <em>{p.category}</em>}</span>
                <span className="sx-project-text">{p.description}</span>
              </span>
              <span className="sx-project-img">
                {p.imageUrl ? <img src={p.imageUrl} alt="" loading="lazy" /> : <i>{(p.title || "?").charAt(0)}</i>}
              </span>
            </Link>
          </div>
        ))}
      </div>
      <Link className="sx-btn" to="/projects">All projects</Link>
    </section>
  );
}

export function ServicesTop() {
  return (
    <>
      {/* intro: inset box that grows to full screen on scroll */}
      <section className="az-hero sx-hero">
        <div className="az-hero-card">
          <div className="az-hero-card-in">
            <h1>
              <span className="line"><span>UX Research &amp; UI Design</span></span>
            </h1>
            <div className="az-hero-sub">
              <div>
                <p>
                  Research, interface design, prototypes and developer handoff for websites, SaaS
                  products and dashboards. One designer, from problem to launch.
                </p>
                <Link className="sx-btn" to="/contact">Get in touch</Link>
              </div>
              <span className="az-label"><i />What I do</span>
            </div>
          </div>
          <span className="az-card-eye" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <g className="eye-open"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></g>
              <g className="eye-shut"><path d="M3 10c2.5 3.3 5.5 5 9 5s6.5-1.700 9-5M12 15v3.500M7 13.800l-1.800 3M17 13.800l1.800 3M3.500 10.700 1.800 13M20.500 10.700 22.200 13" /></g>
            </svg>
          </span>
        </div>
      </section>

      <section className="sx-solve sx-wrap">
        <h2 className="sx-rise">What I help solve</h2>
        <div className="sx-bento">
          {PROBLEMS.map(({ title, text, Art, artFirst }) => (
            <article key={title} className={"sx-card sx-rise" + (artFirst ? " art-first" : "")}>
              <div className="sx-copy">
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
              <div className="sx-art" aria-hidden="true"><Art /></div>
            </article>
          ))}
        </div>
      </section>

      <section className="sx-caps sx-wrap">
        <h2 className="sx-rise">My capabilities</h2>
        <div className="sx-grid">
          {CAPABILITIES.map(([icon, title, text]) => (
            <article key={title} className="sx-cap sx-rise">
              <Icon name={icon} />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <SelectedWork />
    </>
  );
}

export function ServicesBottom() {
  return (
    <>
      <section className="sx-times sx-wrap">
        <h2 className="sx-rise">Typical UX/UI timelines</h2>
        <div className="sx-times-grid">
          {TIMELINES.map(([icon, title, span, unit]) => (
            <article key={title} className="sx-time sx-rise">
              <Icon name={icon} />
              <h3>{title}</h3>
              <b>{span}</b>
              <small>{unit}</small>
            </article>
          ))}
        </div>
        <p className="sx-note sx-rise">Timelines depend on how complex the product is, how much research it needs and how quickly feedback comes in.</p>
      </section>

      <section className="sx-who sx-wrap">
        <h2 className="sx-rise">Who I work with</h2>
        {CLIENTS.map(([icon, title, text]) => (
          <article key={title} className="sx-row sx-rise">
            <Icon name={icon} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </section>

      <section className="sx-why sx-wrap">
        <h2 className="sx-rise">Why work with me</h2>
        <div className="sx-row sx-rise">
          <h3>About {PROFILE.name.split(" ")[0]}</h3>
          <p className="wide">
            I’m a UI/UX Designer at KBK Business Solutions in Hyderabad, designing web interfaces,
            SaaS dashboards and landing pages. I turn requirements into user flows and wireframes,
            then into polished, production-ready UI.
          </p>
        </div>
        <div className="sx-why-grid">
          {WHY.map(([icon, n, label]) => (
            <article key={label} className="sx-fact sx-rise">
              <Icon name={icon} />
              <b>{n}</b>
              <small>{label}</small>
            </article>
          ))}
          <article className="sx-fact half sx-rise">
            <Icon name="flow" />
            <p>One designer from research to developer handoff</p>
          </article>
          <article className="sx-fact half sx-rise">
            <Icon name="pin" />
            <p>Based in Hyderabad, working with teams anywhere</p>
          </article>
        </div>
      </section>

      <section className="sx-outro">
        <span className="sx-peaks" aria-hidden="true"><i /><i /><i /><i /></span>
        <div className="sx-rise">
          <h2>Let’s make it easier to use</h2>
          <p>Tell me where your product is today, what you want to achieve and what is getting in the way.</p>
          <Link className="sx-btn" to="/contact">Get in touch</Link>
        </div>
      </section>
    </>
  );
}
