import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import AzFooter from "../components/AzFooter.jsx";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { listProjects } from "../services/projects";
import { firebaseReady } from "../firebase";
import { AzNav, Loader, PixelTitle } from "../components/AzChrome.jsx";
import { playLoaderStar } from "../components/LoaderStar.jsx";
import CraftOrb from "../components/CraftOrb.jsx";
import HomeStory from "../components/HomeStory.jsx";
import ProjectStrip from "../components/ProjectStrip.jsx";

gsap.registerPlugin(ScrollTrigger);

const PAPER = "#ffffff";

// areas of focus: four categories, each with what it covers (no skill repeated across categories)
const SERVICES = [
  ["Website & landing page design", "Business websites · Landing pages · Responsive layouts · Information architecture"],
  ["SaaS & dashboard design", "SaaS interfaces · Admin dashboards · Data management · Tables, filters & analytics"],
  ["UI/UX design", "User flows · Wireframes · High-fidelity UI · Interface improvements · Developer handoff"],
  ["Digital product experiences", "Booking experiences · E-commerce interfaces · Multi-step journeys · Web apps"],
];

const PHASES = [
  ["01", "Understanding requirements"],
  ["02", "Reference & competitor review"],
  ["03", "Information architecture"],
  ["04", "User flows & wireframes"],
  ["05", "High-fidelity UI design"],
  ["06", "Developer handoff"],
];


// left/right page edge shared by every Home section: same inset as the logo in the nav (clamp(18px, 4vw, 56px))
const edgePx = () => Math.min(56, Math.max(18, window.innerWidth * 0.04));

const reduceMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Home() {
  const root = useRef(null);
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | empty | error

  useEffect(() => {
    if (!firebaseReady) {
      setStatus("error");
      return;
    }
    listProjects()
      .then((rows) => {
        setProjects(rows);
        setStatus(rows.length ? "ready" : "empty");
      })
      .catch((err) => {
        console.error(err);
        setStatus("error");
      });
  }, []);

  // The work grid changes page height once projects arrive.
  useEffect(() => {
    if (status !== "loading") ScrollTrigger.refresh();
  }, [status]);

  useLayoutEffect(() => {
    if (reduceMotion) return;

    // Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync.
    const lenis = new Lenis({ lerp: 0.1 });
    window.__lenis = lenis; // used by the back-to-top button
    lenis.stop(); // locked while the loader plays, like the reference
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // ---- loader: star draws itself, colour shifts, panel lifts away; then the name assembles ----
      gsap.set(".hero-tag p", { opacity: 0, y: 24 });
      gsap.set(".az-nav", { opacity: 0, y: -20 });
      gsap.set(".corr i", { opacity: 0 });

      playLoaderStar(gsap.timeline({ delay: 0.2 }))
        .to(".az-loader", { backgroundColor: "#b91b4c", duration: 1.2, ease: "none" }, 0.9)
        .to(".az-loader", { yPercent: -100, duration: 1, ease: "power4.inOut" }, 2.7)
        .to(".corr i", { opacity: 1, duration: 1.2, stagger: 0.15, ease: "power2.out" }, 3.0)
        .add(() => window.dispatchEvent(new Event("az:ready")), 3.1)
        .add(() => lenis.start(), 3.4)
        .to(".hero-tag p", { opacity: 1, y: 0, duration: 0.9, stagger: 0.15, ease: "power3.out" }, 4.2)
        .to(".az-nav", { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, 3.4)
        .set(".az-loader", { display: "none" });

      // nav: not sticky (it scrolls away with the page), so the links and, on phones, the menu button show from the start

      // corridor drifts a little as you scroll out of the hero
      gsap.to(".corr", {
        xPercent: 6, ease: "none",
        scrollTrigger: { trigger: ".intro", start: "top top", end: "+=60%", scrub: true },
      });

      // ---- 1–3. Angled wipe → shrink to card → cube flip (one pinned timeline) ----
      gsap.set(".intro-panel", {
        xPercent: 58,
        rotationY: -22,
        transformPerspective: 1400,
        transformOrigin: "100% 50%",
        clipPath: "inset(0vh 0vw 0vh 0vw round 0px)",
      });
      gsap.set(".cube-wrap", { autoAlpha: 0 });
      gsap.set(".device", { autoAlpha: 0 });
      gsap.set(".device-b", { autoAlpha: 0 });

      const intro = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: ".intro",
          start: "top top",
          // the cube turns only once (two faces), so the pin is just long enough for that
          end: "+=300%",
          pin: ".intro-stage",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      intro
        .to(".intro-panel", { xPercent: 0, rotationY: 0, duration: 1 }, 0)
        .to(".intro-hero", { opacity: 0.12, duration: 1 }, 0)
        .to(".intro-stage", { backgroundColor: PAPER, duration: 0.001 }, 1)
        .to(".corr", { autoAlpha: 0, duration: 0.5 }, 1)
        .fromTo(".panel-copy", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, 1)
        .to(".intro-panel", { clipPath: () => `inset(6vh ${edgePx()}px 6vh ${edgePx()}px round 28px)`, duration: 0.8 }, 1.4)
        .to(".device", { autoAlpha: 1, duration: 0.4 }, 1.8)
        // swap the flat panel for the identical front face of the 3D cube
        .set(".intro-panel", { autoAlpha: 0 }, 2.5)
        .set(".cube-wrap", { autoAlpha: 1 }, 2.5)
        .fromTo(".cube", { rotationX: 0 }, { rotationX: 90, ease: "power2.inOut", duration: 1.1 }, 2.5)
        .to(".device-a", { autoAlpha: 0, duration: 0.3 }, 2.9)
        .to(".device-b", { autoAlpha: 1, duration: 0.3 }, 2.9)
        .to(".device-card", { backgroundColor: "#ffffff", duration: 0.3 }, 2.9)
        .to({}, { duration: 0.4 }, 3.6); // brief hold on "The ground I know"

      // ---- 5. Services: dim → bright word reveal, then the list ----
      gsap.utils.toArray(".reveal").forEach((el) => {
        gsap.fromTo(
          el.querySelectorAll(".w"),
          { opacity: 0.15, y: 14 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.05,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
          }
        );
      });
      gsap.from(".svc-item", {
        y: 36,
        opacity: 0,
        stagger: 0.14,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: { trigger: ".svc-list", start: "top 85%" },
      });
      gsap.from(".svc-cta", {
        y: 24,
        opacity: 0,
        duration: 0.6,
        scrollTrigger: { trigger: ".svc-cta", start: "top 92%" },
      });

      // ---- 7. My work: the scrolling strip of project screens rises into view ----
      gsap.from(".ps-strip", {
        y: 60, opacity: 0, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: ".ps-strip", start: "top 85%", once: true },
      });

      // ---- 8. Key phases: card turns black, then the six boxes light up one by one ----
      gsap.set(".pk-card", { opacity: 0.18 });
      const procTl = gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: ".process", start: "top top", end: "+=360%", pin: ".process-stage", scrub: 0.6, invalidateOnRefresh: true },
        })
        // the card turns black, the text above fades and slides away, "Key phases" rises to the top
        .to(".process-card", { backgroundColor: "#111", color: "#fff", duration: 1.2 }, 0.6)
        .to(".pm-inner", { y: () => -document.querySelector(".pk-head").offsetTop, duration: 1.2 }, 0.6)
        .to(".pm-top", { opacity: 0.2, duration: 1.2 }, 0.6);
      gsap.utils.toArray(".pk-card").forEach((c, i) => {
        procTl
          .to(c, { opacity: 1, duration: 0.5 }, 2 + i * 0.7)
          .fromTo(c.querySelector(".pk-dot"), { scale: 0.2 }, { scale: 1, duration: 0.5, ease: "back.out(2)" }, 2 + i * 0.7);
      });
      procTl.to({}, { duration: 0.8 });

    }, root);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      if (window.__lenis === lenis) window.__lenis = null;
      lenis.destroy();
    };
  }, []);

  const withImg = projects.filter((p) => p.imageUrl);

  return (
    <div ref={root} className={"home" + (reduceMotion ? " reduce" : "")}>
      <Loader />
      <AzNav current="/" />

      {/* 1–3 · angled wipe, shrink to card, cube flip */}
      <section id="top" className="intro">
        <div className="intro-stage">
          {/* 3D corridor behind the hero, like the reference */}
          <div className="corr" aria-hidden="true">
            <i className="corr-ceil" /><i className="corr-floor" /><i className="corr-wall" />
          </div>
          <div className="intro-hero">
            <h1 className="sr-only">Rakesh Parvathneni</h1>
            <PixelTitle lines={["Rakesh", "Parvathneni"]} instant={reduceMotion} />
            <div className="hero-tag">
              <p className="tag-1">UI/UX Designer</p>
              <p className="tag-2">I design websites, dashboards and digital experiences{" "}<br />that make complex tasks simple and intuitive.</p>
            </div>
          </div>

          <div className="intro-panel">
            <PanelCopy />
          </div>

          <div className="cube-wrap">
            <div className="cube-pos">
              <div className="cube">
                <div className="face face-front">
                  <PanelCopy />
                </div>
                <div className="face face-next">
                  <AboutFace />
                </div>
              </div>
            </div>
          </div>

          <div className="device" aria-hidden="true">
            <i className="device-frame f1" />
            <i className="device-frame f2" />
            <div className="device-card">
              <span className="device-a"><DesignArt /></span>
              <span className="device-b"><GroundArt /></span>
            </div>
          </div>
        </div>
      </section>

      {/* 5 · services */}
      <section className="services">
        <span className="side-label"><i /> Areas of focus</span>
        <Words as="p" className="reveal big-p">
          From business websites to SaaS dashboards, these are the kinds of interfaces I design.
        </Words>
        <Words as="p" className="reveal lead-in">My main areas of design are</Words>
        <ul className="svc-list">
          {SERVICES.map(([s, d]) => (
            <li key={s} className="svc-item">
              <span className="circle-arrow">→</span>
              <span className="svc-txt">{s}<small>{d}</small></span>
            </li>
          ))}
        </ul>
        <Link className="lime-btn svc-cta" to="/projects">View my work</Link>
        <CraftOrb projects={projects} />
      </section>

      {/* 7 · my work: collage of project screens */}
      <section className="mywork">
        {/* one card: heading content on top, the project screens fall and pile up underneath */}
        <div className="mw-card">
          <span className="mw-blob a" aria-hidden="true" />
          <span className="mw-blob b" aria-hidden="true" />
          <div className="mw-head">
            <div className="mw-left">
              <span className="mw-pill"><i aria-hidden="true"><b /><b /><b /><b /></i>Selected works</span>
              <h2 className="mw-title">Simple, useful and <em>intuitive experiences.</em></h2>
            </div>
            <div className="mw-right">
              <p className="mw-sub">Designs that help users get things done, whether it’s a website, a product or a dashboard.</p>
              <Link className="mw-all" to="/projects">View all projects <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <p className="mw-hint">Grab a screen and throw it around. Open one to see the project.</p>
          <ProjectStrip projects={withImg} />
        </div>
      </section>

      {/* 8 · key phases (staggered boxes with icons) */}
      <section className="process">
        <div className="process-stage">
          <div className="process-card">
            <div className="pm-inner">
              <div className="pm-top">
                <h2 className="pm-title">From problem to solution</h2>
                <div className="pm-row">
                  <div className="pm-text">
                    <p>
                      Every design starts with a problem to solve. I begin by understanding the requirements, identifying what users need and organising information before moving into interface design.
                    </p>
                    <p>
                      My focus is to create experiences that are practical, intuitive and aligned with the project’s goals.
                    </p>
                  </div>
                  <span className="side-label pm-label"><i /> My methodology</span>
                </div>
              </div>
              <div className="pk-head">
                <h2>Key phases</h2>
                <Link className="pk-more" to="/services">
                  <span>Learn more about my design process</span>
                  <i aria-hidden="true">→</i>
                </Link>
              </div>
              <div className="pk-grid">
                {PHASES.map(([n, t], i) => (
                  <div key={n} className={"pk-card pk-" + (i + 1)}>
                    <PhaseIcon i={i} />
                    <span className="pk-title">{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <HomeStory />
      <AzFooter />
    </div>
  );
}

function PanelCopy() {
  return (
    <div className="panel-copy">
      <span className="panel-kicker">What I do</span>
      <h2>Designing digital experiences with clarity and purpose.</h2>
      <p>
        I focus on understanding problems, organising information and creating intuitive interfaces.
        From websites and landing pages to dashboards and digital products, I aim to make every
        interaction clear, useful and easy to navigate.
      </p>
    </div>
  );
}

function AboutFace() {
  return (
    <div className="about-face">
      <span className="eyebrow">Professional experience</span>
      <h2 className="about-lead">
        UI/UX Designer at KBK Business Solutions Pvt. Ltd., Hyderabad · June 2025 – Present
      </h2>
      <p>
        As the primary UI/UX designer, I handle websites, landing pages, dashboards and product
        interfaces, from wireframes to high-fidelity UI, working with developers to turn business
        requirements into clear, functional designs. 10+ websites and 20+ landing pages so far.
      </p>
    </div>
  );
}

// Right-hand card on the "A UI/UX designer" face: a screen being designed
// (wireframe layout, selected image block, cursor, colour swatches, type).
function DesignArt() {
  return (
    <svg viewBox="0 0 200 230" fill="none" aria-hidden="true">
      <rect x="18" y="26" width="164" height="136" rx="10" fill="#fff" fillOpacity=".1" stroke="#fff" strokeWidth="2" />
      <circle cx="32" cy="40" r="3.5" fill="#fff" /><circle cx="44" cy="40" r="3.5" fill="#fff" fillOpacity=".7" /><circle cx="56" cy="40" r="3.5" fill="#fff" fillOpacity=".45" />
      <path d="M18 52h164" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
      <rect x="30" y="64" width="78" height="10" rx="3" fill="#fff" />
      <rect x="30" y="80" width="58" height="6" rx="3" fill="#fff" fillOpacity=".6" />
      <rect x="30" y="92" width="44" height="6" rx="3" fill="#fff" fillOpacity=".6" />
      <rect x="30" y="106" width="38" height="13" rx="6.5" fill="#ff6620" />
      <rect x="122" y="64" width="48" height="52" rx="5" stroke="#fff" strokeWidth="1.5" />
      <path d="M126 108l12-15 9 10 6-6 13 11" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="157" cy="78" r="4" fill="#fff" />
      <rect x="117" y="59" width="58" height="62" stroke="#bdff00" strokeWidth="1.5" strokeDasharray="4 3" />
      <rect x="114" y="56" width="6" height="6" fill="#fff" /><rect x="172" y="56" width="6" height="6" fill="#fff" />
      <rect x="114" y="118" width="6" height="6" fill="#fff" /><rect x="172" y="118" width="6" height="6" fill="#fff" />
      <rect x="30" y="130" width="40" height="22" rx="4" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
      <rect x="80" y="130" width="40" height="22" rx="4" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
      <rect x="130" y="130" width="40" height="22" rx="4" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
      <path d="M160 104l18 8-8 2.5-3.5 8z" fill="#fff" stroke="#841a3b" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="30" cy="196" r="10" fill="#fff" />
      <circle cx="56" cy="196" r="10" fill="#ff6620" />
      <circle cx="82" cy="196" r="10" fill="#841a3b" stroke="#fff" strokeWidth="1.5" />
      <circle cx="108" cy="196" r="10" fill="#bdff00" />
      <text x="182" y="204" textAnchor="end" fill="#fff" fontSize="26" fontWeight="700" fontFamily="Inter Tight, sans-serif">Aa</text>
    </svg>
  );
}

// Right-hand card on "The ground I know" face: stacked website pages handed
// off to developers (code badge), with the 10+ / 20+ counts from the copy.
function GroundArt() {
  return (
    <svg viewBox="0 0 200 230" fill="none" aria-hidden="true">
      <rect x="50" y="16" width="132" height="100" rx="8" stroke="#3a0e1d" strokeOpacity=".25" strokeWidth="1.5" />
      <rect x="36" y="28" width="136" height="104" rx="8" fill="#fff" stroke="#3a0e1d" strokeOpacity=".45" strokeWidth="1.5" />
      <rect x="20" y="42" width="140" height="110" rx="8" fill="#fff" stroke="#3a0e1d" strokeWidth="2" />
      <circle cx="32" cy="54" r="3" fill="#ff6620" /><circle cx="42" cy="54" r="3" fill="#3a0e1d" fillOpacity=".4" /><circle cx="52" cy="54" r="3" fill="#3a0e1d" fillOpacity=".4" />
      <path d="M20 64h140" stroke="#3a0e1d" strokeOpacity=".3" strokeWidth="1.5" />
      <rect x="32" y="76" width="70" height="9" rx="3" fill="#3a0e1d" />
      <rect x="32" y="90" width="52" height="5" rx="2.5" fill="#3a0e1d" fillOpacity=".4" />
      <rect x="32" y="102" width="34" height="11" rx="5.5" fill="#ff6620" />
      <rect x="110" y="74" width="38" height="40" rx="4" fill="#3a0e1d" fillOpacity=".08" stroke="#3a0e1d" strokeOpacity=".4" strokeWidth="1.5" />
      <rect x="32" y="124" width="34" height="18" rx="3" stroke="#3a0e1d" strokeOpacity=".4" strokeWidth="1.5" />
      <rect x="73" y="124" width="34" height="18" rx="3" stroke="#3a0e1d" strokeOpacity=".4" strokeWidth="1.5" />
      <rect x="114" y="124" width="34" height="18" rx="3" stroke="#3a0e1d" strokeOpacity=".4" strokeWidth="1.5" />
      <circle cx="166" cy="146" r="18" fill="#b91b4c" />
      <path d="M159 140l-6 6 6 6M173 140l6 6-6 6M168 137l-4 18" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="20" y="196" fill="#ff6620" fontSize="28" fontWeight="700" fontFamily="Inter Tight, sans-serif">10+</text>
      <text x="20" y="214" fill="#3a0e1d" fontSize="11" fontFamily="Inter Tight, sans-serif">websites</text>
      <text x="104" y="196" fill="#ff6620" fontSize="28" fontWeight="700" fontFamily="Inter Tight, sans-serif">20+</text>
      <text x="104" y="214" fill="#3a0e1d" fontSize="11" fontFamily="Inter Tight, sans-serif">landing pages</text>
    </svg>
  );
}

// Splits text into per-word spans so ScrollTrigger can reveal them one by one.
function Words({ as: Tag = "p", className, children }) {
  const words = String(children).split(" ");
  return (
    <Tag className={className}>
      {words.map((w, i) => (
        <span key={i} className="w">{w}{i < words.length - 1 ? " " : ""}</span>
      ))}
    </Tag>
  );
}

// Small line icons for the key phases, each with a lime dot.
function PhaseIcon({ i }) {
  const dot = <span className="pk-dot" />;
  if (i === 0) return <div className="pk-ico ico-toggle">{dot}<span className="pk-pill"><b /></span></div>;
  if (i === 1) return <div className="pk-ico ico-pair"><span>{dot}</span><span><b /></span></div>;
  if (i === 2) return <div className="pk-ico ico-frame">{dot}<span /></div>;
  if (i === 3) return <div className="pk-ico ico-dots">{Array.from({ length: 9 }).map((_, k) => (k === 4 ? <span key={k}>{dot}</span> : <span key={k} className="o" />))}</div>;
  if (i === 4) return <div className="pk-ico ico-over"><span className="a" /><span className="b" /><span className="c" />{dot}</div>;
  return <div className="pk-ico ico-globe"><span className="a" /><span className="b" /><span className="c" />{dot}</div>;
}