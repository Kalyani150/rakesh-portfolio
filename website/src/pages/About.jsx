import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import AzFooter from "../components/AzFooter.jsx";
import { AzNav } from "../components/AzChrome.jsx";
import FallingTags from "../components/FallingTags.jsx";
import ToolIcon from "../components/ToolIcon.jsx";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { PROFILE, EXPERIENCE, SKILLS, PRINCIPLES, TOOLS, LEARNING, STORY } from "../content";
import { useResume, ResumeLink } from "../services/resume.jsx";

gsap.registerPlugin(ScrollTrigger);

const STATS = [
  ["1–2", "", "Years of experience"],
  [10, "+", "Websites designed"],
  [20, "+", "Landing pages designed"],
];

const STEPS = [
  ["Brief", "Understand who it is for and what the business needs."],
  ["Competitor review", "Study similar products to see what already works."],
  ["User flows & structure", "Organise pages and map each key journey."],
  ["High-fidelity UI", "Design clear, consistent screens with all states."],
  ["Developer handoff", "Explain layouts and interactions and support the build."],
];

const reduceMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Line icons for the "Who I am" cards (same stroke and size everywhere).
const WHO_ICONS = {
  experience: <><rect x="3" y="7.5" width="18" height="12.5" rx="2.5" /><path d="M8.500 7.500V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.500M3 12.500c5.500 2.700 12.500 2.700 18 0M12 13.200v2" /></>,
  websites: <><rect x="3" y="4" width="18" height="16" rx="2.500" /><path d="M3 9h18M6.200 6.500h.01M8.700 6.500h.01M7 13h5M7 16h3" /><rect x="14.500" y="12.500" width="3.500" height="4" rx=".8" /></>,
  landing: <><rect x="5" y="3" width="14" height="18" rx="2.500" /><path d="M8.500 7h7M8.500 10h4.500" /><rect x="8.500" y="13.500" width="7" height="4" rx="1.500" /></>,
  useful: <><circle cx="12" cy="12" r="8.500" /><path pathLength="1" d="m8.300 12.300 2.600 2.600 4.900-5.300" /></>,
  simple: <><path d="M4 7h16" /><path d="M7 12h10" /><path d="M10 17h4" /></>,
  consistent: <><rect x="4" y="4" width="6.500" height="6.500" rx="1.800" /><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.800" /><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.800" /><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.800" /></>,
  location: <><path d="M12 21s-6.800-5.900-6.800-11.200a6.800 6.800 0 0 1 13.600 0C18.800 15.100 12 21 12 21Z" /><circle cx="12" cy="9.800" r="2.400" /></>,
};
const STAT_ICONS = ["experience", "websites", "landing"];
const PRINCIPLE_ICONS = ["useful", "simple", "consistent"];
const BUBBLE_COLORS = ["#ff3d7f", "#ffc21a", "#2fd6f5", "#ff6620", "#bdff00", "#9b6bff"];
// Glowing bubbles released by a click: [sideways px, upward px, size px, delay s]
const BUBBLES = [
  [-46, -38, 14, 0], [-24, -74, 20, 0.06], [4, -92, 12, 0.14], [30, -70, 22, 0.03], [54, -40, 13, 0.1],
  [62, 6, 9, 0.16], [-58, 4, 10, 0.12], [-34, 40, 8, 0.05], [38, 42, 11, 0.08], [16, -48, 8, 0.22],
];

// Hovering or clicking an icon plays its animation (styles.css, "ico-"); each time starts it again from the beginning.
// The outer span never changes, so restarting the inner one does not count as a new hover.
// still: a plain icon with no effect (the location card).
function WhoIcon({ name, still = false }) {
  const [plays, setPlays] = useState(0);
  const [playing, setPlaying] = useState(false);
  const play = () => { if (still) return; setPlays((n) => n + 1); setPlaying(true); };
  // once the bubbles are gone the icon is back to normal
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setPlaying(false), 1700);
    return () => clearTimeout(t);
  }, [plays, playing]);
  return (
    <span className={"ab2-ico-hit" + (still ? " still" : "")} onPointerEnter={(e) => e.pointerType === "mouse" && play()} onClick={play}>
      <span key={plays} className={"ab2-ico ico-" + name + (playing ? " play" : "")} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{WHO_ICONS[name]}</svg>
        {playing && BUBBLES.map(([x, y, size, delay], i) => (
          <i key={i} className="ico-bubble" style={{ "--glow": BUBBLE_COLORS[i % BUBBLE_COLORS.length], "--x": `${x}px`, "--y": `${y}px`, "--d": `${delay}s`, width: size, height: size }} />
        ))}
      </span>
    </span>
  );
}

export default function About() {
  const root = useRef(null);
  const resume = useResume();

  useLayoutEffect(() => {
    if (reduceMotion) return;
    const lenis = new Lenis({ lerp: 0.1 });
    window.__lenis = lenis; // used by the back-to-top button
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power4.out" } })
        .from(".ab2-hero h1 .line > span", { yPercent: 110, duration: 1.2, stagger: 0.12 }, 0.1)
        .from(".ab2-hero .ab2-eyebrow, .ab2-hero .ab2-lede", { y: 20, opacity: 0, duration: 0.9, stagger: 0.15 }, 0.6)
        .from(".ab2-dot", { scale: 0, duration: 1, ease: "back.out(1.8)" }, 0.6);

      gsap.utils.toArray(".ab2-rise").forEach((el) => {
        gsap.from(el, {
          y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      gsap.utils.toArray(".ab2-stagger").forEach((group) => {
        gsap.from(group.children, {
          y: 40, opacity: 0, stagger: 0.08, duration: 0.8, ease: "power3.out",
          scrollTrigger: { trigger: group, start: "top 88%", once: true },
        });
      });
      gsap.utils.toArray(".ab2-num").forEach((el) => {
        const to = Number(el.dataset.to);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: to, duration: 1.6, ease: "power2.out",
          onUpdate: () => (el.textContent = String(Math.round(obj.v))),
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });
    }, root);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      if (window.__lenis === lenis) window.__lenis = null;
      lenis.destroy();
    };
  }, []);

  const first = PROFILE.name.split(" ")[0];

  return (
    <div ref={root} className={"home about ab2" + (reduceMotion ? " reduce" : "")}>
      <AzNav current="/about" />

      {/* hero */}
      <section className="ab2-hero">
        <div className="ab2-hero-card">
          <div>
            <span className="ab2-eyebrow">About me</span>
            <h1>
              <span className="line"><span>Designing for</span></span>
              <span className="line"><span>people, not</span></span>
              <span className="line"><span><em>pixels.</em></span></span>
            </h1>
            <p className="ab2-lede">
              I’m {first}, a {PROFILE.role} in Hyderabad. I design websites, dashboards and booking
              flows that are simple and easy to use.
            </p>
          </div>
          {/* turning badge, same as the one beside Areas of focus on Home */}
          <div className="ab2-open" aria-hidden="true">
            <div className="orb-badge ab2-badge">
              <svg viewBox="0 0 150 150">
                <defs>
                  <path id="ab2-ring" d="M75,75 m-55,0 a55,55 0 1,1 110,0 a55,55 0 1,1 -110,0" />
                </defs>
                <text><textPath href="#ab2-ring" textLength="342">UI/UX DESIGNER • HYDERABAD • OPEN TO WORK •</textPath></text>
              </svg>
              <span>✦</span>
            </div>
          </div>
        </div>
      </section>

      {/* who I am: intro, stats, principles, location */}
      <section className="ab2-who">
        <div className="ab2-intro ab2-rise">
          <span className="ab2-label">Who I am</span>
          <p>
            I’m the only designer at KBK Business Solutions. Since June 2025 I’ve taken 10+ websites
            and 20+ landing pages from client brief to developer handoff, along with admin
            dashboards and booking flows.
          </p>
        </div>

        <div className="ab2-stats ab2-stagger">
          {STATS.map(([n, suffix, label], i) => (
            <div key={label} className={"ab2-stat s" + i}>
              <WhoIcon name={STAT_ICONS[i]} />
              <b>{typeof n === "number" ? <span className="ab2-num" data-to={n}>{n}</span> : n}{suffix}</b>
              <small>{label}</small>
            </div>
          ))}
        </div>

        <div className="ab2-principles ab2-stagger">
          {PRINCIPLES.map(([title, text], i) => (
            <div key={title} className={"ab2-pr p" + i}>
              <WhoIcon name={PRINCIPLE_ICONS[i]} />
              <span className="ab2-pr-n">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>

        <div className="ab2-loc ab2-rise">
          <div className="ab2-loc-main">
            <WhoIcon name="location" still />
            <div>
              <small>Based in</small>
              <h3>Hyderabad,<br />India</h3>
            </div>
          </div>
          <p>Open to roles in Hyderabad or remote.</p>
        </div>
      </section>

      {/* my story */}
      <section className="ab2-story">
        <span className="ab2-label">My story</span>
        <div className="ab2-story-grid">
          <div className={"ab2-photo ab2-rise" + (STORY.photo ? " has-img" : "")}>
            {STORY.photo ? <img src={STORY.photo} alt={PROFILE.name} /> : <span>{first}</span>}
          </div>
          <div className="ab2-story-copy ab2-rise">
            <h2>From people to products</h2>
            <p>
              Before design, I studied commerce and HR and worked in customer-facing roles at
              Muthoot Finance and Lalitha Jewellery Mart.
            </p>
            {STORY.reason && <p className="ab2-reason">{STORY.reason}</p>}
            <p>
              In 2024 I completed a diploma in UI/UX design, and since June 2025 I’ve been the only
              designer at KBK Business Solutions. Today I’m open to full-time UI/UX designer roles.
            </p>
          </div>
        </div>
      </section>

      {/* how I work */}
      <section className="ab2-how">
        <span className="ab2-label">How I work</span>
        <h2 className="ab2-h2 ab2-rise">From brief to build</h2>
        <ol className="ab2-steps ab2-stagger">
          {STEPS.map(([title, text], i) => (
            <li key={title} className={"ab2-step st" + i}>
              <span>0{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>

        <span className="ab2-label ab2-label-gap">Skills</span>
        <p className="ab2-hint">Grab a tag and throw it around.</p>
        <FallingTags tags={SKILLS} />
      </section>

      {/* tools */}
      <section className="ab2-tools">
        <span className="ab2-label">Tools I use</span>
        <h2 className="ab2-h2 ab2-rise">The tools behind my work</h2>
        <div className="ab2-tool-grid ab2-stagger">
          {TOOLS.map(([name, use, color]) => (
            <div key={name} className="ab2-tool">
              <ToolIcon name={name} color={color} />
              <b>{name}</b>
              <small>{use}</small>
            </div>
          ))}
        </div>
      </section>

      {/* experience & education */}
      <section className="ab2-exp">
        <div className="ab2-exp-head ab2-rise">
          <span className="ab2-label">Experience</span>
          <h2>Experience &amp;<br />education</h2>
        </div>
        <div className="ab2-exp-list ab2-stagger">
          {EXPERIENCE.map((e, i) => (
            <article key={e.company + e.period} className={"ab2-job" + (i === 0 ? " now" : "")}>
              <div className="ab2-job-top">
                <span className="ab2-pill">{e.period}</span>
                <small>{e.place}</small>
              </div>
              <h3>{e.role}</h3>
              <b>{e.company}</b>
              <p>{e.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* currently learning */}
      <section className="ab2-learn">
        <div className="ab2-learn-card ab2-rise">
          <span className="ab2-label">Currently learning</span>
          <h2>Always improving my process</h2>
          <div className="ab2-chips">
            {LEARNING.map((l, i) => (
              <span key={l} className={"ab2-chip c-" + ["lime", "orange", "crimson"][i % 3]}>{l}</span>
            ))}
          </div>
        </div>
      </section>

      {/* call to action */}
      <section className="ab2-cta">
        <div className="ab2-cta-card ab2-rise">
          <h2>Open to full-time UI/UX roles.</h2>
          <p>Hyderabad or remote. Let’s talk about how I can help your team.</p>
          <div className="ab2-cta-btns">
            <ResumeLink resume={resume} className="lime-btn">Download resume</ResumeLink>
            <Link className="ab2-dark-btn" to="/contact">Contact me</Link>
          </div>
        </div>
      </section>

      <AzFooter />
    </div>
  );
}
