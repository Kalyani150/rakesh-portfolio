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

gsap.registerPlugin(ScrollTrigger);

const PAPER = "#ffffff";

const SERVICES = [
  "UI/UX design",
  "Web & landing page design",
  "SaaS & dashboard design",
  "Wireframes & user flows",
  "Booking & e-commerce flows",
];

const PHASES = [
  ["01", "Brief & requirements"],
  ["02", "Competitor review"],
  ["03", "Information architecture"],
  ["04", "User flows"],
  ["05", "High-fidelity UI"],
  ["06", "Developer handoff"],
];

// "My work" collage: where each project screen sits (left/top/width in % of the box) and its tilt.
const WORK_SLOTS = [
  { left: 3, top: 5, w: 23, rot: -7 },
  { left: 38, top: 0, w: 21, rot: 5 },
  { left: 70, top: 3, w: 25, rot: 7 },
  { left: 1, top: 38, w: 23, rot: 4 },
  { left: 31, top: 25, w: 33, rot: -3, big: true },
  { left: 72, top: 39, w: 19, rot: -6 },
  { left: 5, top: 70, w: 22, rot: 6 },
  { left: 36, top: 71, w: 23, rot: 2 },
  { left: 68, top: 67, w: 25, rot: -5 },
];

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
    lenis.stop(); // locked while the loader plays, like the reference
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // ---- loader: star draws itself, colour shifts, panel lifts away; then the name assembles ----
      gsap.set(".hero-tag p", { opacity: 0, y: 24 });
      gsap.set(".az-nav", { opacity: 0, y: -20 });
      gsap.set(".az-burger", { scale: 0 });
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

      // ---- nav: links fade out and the round menu button appears after the hero ----
      ScrollTrigger.create({
        start: () => window.innerHeight * 0.6,
        end: "max",
        onToggle: (self) => {
          gsap.to(".az-links", { opacity: self.isActive ? 0 : 1, y: self.isActive ? -10 : 0, duration: 0.35, pointerEvents: self.isActive ? "none" : "auto" });
          gsap.to(".az-burger", { scale: self.isActive ? 1 : 0, duration: 0.4, ease: "back.out(1.8)" });
        },
      });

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
          end: "+=520%",
          pin: ".intro-stage",
          scrub: 0.6,
        },
      });
      intro
        .to(".intro-panel", { xPercent: 0, rotationY: 0, duration: 1 }, 0)
        .to(".intro-hero", { opacity: 0.12, duration: 1 }, 0)
        .to(".intro-stage", { backgroundColor: PAPER, duration: 0.001 }, 1)
        .to(".corr", { autoAlpha: 0, duration: 0.5 }, 1)
        .fromTo(".panel-copy", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 1)
        .to(".intro-panel", { clipPath: "inset(6vh 5vw 6vh 5vw round 28px)", duration: 1 }, 1.7)
        .to(".device", { autoAlpha: 1, duration: 0.4 }, 2.4)
        // swap the flat panel for the identical front face of the 3D cube
        .set(".intro-panel", { autoAlpha: 0 }, 3.2)
        .set(".cube-wrap", { autoAlpha: 1 }, 3.2)
        .fromTo(".cube", { rotationX: 0 }, { rotationX: 90, ease: "power2.inOut", duration: 1.3 }, 3.2)
        .to(".device-a", { autoAlpha: 0, duration: 0.3 }, 3.7)
        .to(".device-b", { autoAlpha: 1, duration: 0.3 }, 3.7)
        .to(".device-card", { backgroundColor: "#ffffff", duration: 0.3 }, 3.7)
        .to({}, { duration: 1.2 }, 4.5); // hold on the grey card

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

      // ---- 6. Angled paper panel rises from the bottom-right ----
      // it straightens while the section scrolls into view, and the heading fades in with it
      gsap.fromTo(
        ".rise-panel",
        { xPercent: 22, yPercent: 4, rotation: 5, transformOrigin: "100% 100%" },
        {
          xPercent: 0, yPercent: 0, rotation: 0, ease: "none",
          scrollTrigger: { trigger: ".rise", start: "top bottom", end: "top 35%", scrub: 0.6 },
        }
      );
      gsap.fromTo(".rise-copy", { opacity: 0, y: 30 }, {
        opacity: 1, y: 0, ease: "none",
        scrollTrigger: { trigger: ".rise", start: "top 75%", end: "top 25%", scrub: 0.6 },
      });

      // ---- 7. My work: screens rise in one after another, then drift at slightly different speeds ----
      gsap.from(".mw-card", {
        y: 70, opacity: 0, stagger: 0.08, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: ".mw-grid", start: "top 80%", once: true },
      });
      gsap.utils.toArray(".mw-card").forEach((el, i) => {
        gsap.to(el, {
          yPercent: [-10, 6, -14, 8, -6, 12, -8, 4, -12][i % 9],
          ease: "none",
          scrollTrigger: { trigger: ".mw-grid", start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      // ---- 8. Key phases: card slides up and turns black, then the six boxes light up one by one ----
      gsap.set(".process-card", { yPercent: 60 });
      gsap.set(".pk-card", { opacity: 0.18 });
      const procTl = gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: ".process", start: "top top", end: "+=420%", pin: ".process-stage", scrub: 0.6, invalidateOnRefresh: true },
        })
        // beige card rises with the methodology text, "Key phases" waiting at the bottom
        .to(".process-card", { yPercent: 0, duration: 1 }, 0)
        // then it turns black, the text above fades and slides away, "Key phases" rises to the top
        .to(".process-card", { backgroundColor: "#111", color: "#fff", duration: 1.2 }, 1.8)
        .to(".pm-inner", { y: () => -document.querySelector(".pk-head").offsetTop, duration: 1.2 }, 1.8)
        .to(".pm-top", { opacity: 0.2, duration: 1.2 }, 1.8);
      gsap.utils.toArray(".pk-card").forEach((c, i) => {
        procTl
          .to(c, { opacity: 1, duration: 0.5 }, 3.2 + i * 0.7)
          .fromTo(c.querySelector(".pk-dot"), { scale: 0.2 }, { scale: 1, duration: 0.5, ease: "back.out(2)" }, 3.2 + i * 0.7);
      });
      procTl.to({}, { duration: 0.8 });
      // ---- round lime badge that follows the page (Airbag): appears after the hero, gone at the methodology ----
      gsap.set(".home-eye", { autoAlpha: 0, scale: 0.4 });
      ScrollTrigger.create({
        trigger: ".rise", start: "top 70%", endTrigger: ".process", end: "top 70%",
        onToggle: (self) => gsap.to(".home-eye", { autoAlpha: self.isActive ? 1 : 0, scale: self.isActive ? 1 : 0.4, duration: 0.5, ease: "back.out(1.7)" }),
      });
      gsap.to(".home-eye i", { scaleY: 0.45, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.18, transformOrigin: "50% 50%" });

    }, root);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  const withImg = projects.filter((p) => p.imageUrl);
  const workProject = (i) => (withImg.length ? withImg[i % withImg.length] : null);

  return (
    <div ref={root} className={"home" + (reduceMotion ? " reduce" : "")}>
      <Loader />
      <AzNav current="/" />
      <span className="az-card-eye home-eye" aria-hidden="true"><i /><i /><i /></span>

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
              <p className="tag-1">UI/UX Designer · Websites, Dashboards &amp; Booking Flows</p>
              <p className="tag-2">Open to full-time UI/UX roles in Hyderabad.</p>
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
              <span className="device-a"><b /><b /></span>
              <span className="device-b"><em><i /><i /><i /></em></span>
            </div>
          </div>
        </div>
      </section>

      {/* 5 · services */}
      <section className="services">
        <span className="side-label"><i /> My areas of focus</span>
        <Words as="p" className="reveal big-p">
          I work across different digital experiences, bringing ideas to life through thoughtful design. From websites to dashboards, I focus on making every interaction simple, clear and useful.
        </Words>
        <Words as="p" className="reveal lead-in">My main areas of design are</Words>
        <ul className="svc-list">
          {SERVICES.map((s) => (
            <li key={s} className="svc-item">
              <span className="circle-arrow">→</span>
              {s}
            </li>
          ))}
        </ul>
        <Link className="lime-btn svc-cta" to="/projects">See my work</Link>
        <CraftOrb projects={projects} />
      </section>

      {/* 6 · angled panel reveal */}
      <section className="rise">
        <div className="rise-stage">
          <div className="rise-panel">
            <h2 className="rise-copy">A product is beautiful<br />when it works well.</h2>
          </div>
        </div>
      </section>

      {/* 7 · my work: collage of project screens */}
      <section className="mywork">
        <div className="mw-head">
          <div>
            <span className="mw-eyebrow">My work</span>
            <Words as="h2" className="reveal mw-title">Simple, useful and intuitive experiences.</Words>
          </div>
          <p className="mw-sub">Designs that help users get things done, whether it’s a website, a product or a dashboard.</p>
        </div>
        <div className="mw-grid">
          <svg className="mw-spark l" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 10l10 6M4 22h12M8 34l10-6" /></svg>
          <svg className="mw-spark r" viewBox="0 0 40 40" aria-hidden="true"><path d="M32 10l-10 6M36 22H24M32 34l-10-6" /></svg>
          {WORK_SLOTS.map((slot, i) => {
            const proj = workProject(i);
            const style = { left: `${slot.left}%`, top: `${slot.top}%`, width: `${slot.w}%`, "--rot": `${slot.rot}deg` };
            const cls = "mw-card" + (slot.big ? " big" : "");
            return proj ? (
              <Link key={i} className={cls} style={style} to={`/project/${proj.id}`} state={{ project: proj }} aria-label={proj.title}>
                <img src={proj.imageUrl} alt={proj.title} loading="lazy" />
                <span className="mw-name">{proj.title}</span>
              </Link>
            ) : (
              <div key={i} className={cls + " empty"} style={style} aria-hidden="true" />
            );
          })}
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
                      Every project starts with the brief: who it is for, what the business needs and what similar sites already do.
                    </p>
                    <p>
                      I organise the pages and user flows first, then design high-fidelity screens and work closely with developers until it is built.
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
      <HomeStory projects={projects} />
      <AzFooter />
    </div>
  );
}

function PanelCopy() {
  return (
    <div className="panel-copy">
      <span className="panel-kicker">A UI/UX designer</span>
      <h2>I design websites, dashboards and booking flows that are clear and easy to use.</h2>
      <p>
        From the first idea, to the final interface, I focus on creating meaningful
        websites, products and experiences.
      </p>
    </div>
  );
}

function AboutFace() {
  return (
    <div className="about-face">
      <span className="eyebrow">The ground I know</span>
      <h2 className="about-lead">
        Since June 2025 I’ve been the only designer at KBK Business Solutions, taking 10+ websites
        and 20+ landing pages from brief to developer handoff.
      </h2>
    </div>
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