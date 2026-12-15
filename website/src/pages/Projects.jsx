import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import AzFooter from "../components/AzFooter.jsx";
import { AzNav } from "../components/AzChrome.jsx";
import { listProjects } from "../services/projects";
import { firebaseReady } from "../firebase";
import { FALLBACK_PROJECTS, hasCaseStudy, sized } from "../content";
import { useResume, ResumeLink } from "../services/resume.jsx";

gsap.registerPlugin(ScrollTrigger);

const reduceMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const pad = (n) => String(n).padStart(2, "0");

export default function Projects() {
  const root = useRef(null);
  const resume = useResume();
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
        .from(".pjs-hero h1 .line > span", { yPercent: 110, duration: 1.2, stagger: 0.12 }, 0.1)
        .from(".pjs-hero .lede", { y: 20, opacity: 0, duration: 0.9 }, 0.6);
    }, root);
    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      if (window.__lenis === lenis) window.__lenis = null;
      lenis.destroy();
    };
  }, []);

  // Cards arrive after the data does, so animate them once the list is on screen.
  useEffect(() => {
    if (reduceMotion || status === "loading") return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".pjs-rise").forEach((el) => {
        gsap.from(el, {
          y: 50, opacity: 0, duration: 0.7, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });
    }, root);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [status]);

  const list = status === "ready" ? projects : FALLBACK_PROJECTS;
  const cases = list.filter((p) => p.group === "case");
  const more = list.filter((p) => p.group !== "case");
  const lede = cases.length
    ? `${WORDS[cases.length] || cases.length} in-depth case stud${cases.length === 1 ? "y" : "ies"}, plus more client work from my time at KBK Business Solutions.`
    : "Client work from my time at KBK Business Solutions.";

  return (
    <div ref={root} className="home pj-page pjs">
      <AzNav current="/projects" />
      <section className="pjs-hero">
        <h1>
          <span className="line"><span>Selected work</span></span>
        </h1>
        <p className="lede">{lede}</p>
      </section>

      {status === "loading" && <p className="pjs-loading">Loading projects…</p>}

      {status !== "loading" && cases.length > 0 && (
        <section className="pjs-cases">
          <div className="pjs-head">
            <h2>Case studies</h2>
            <span>{pad(cases.length)}</span>
          </div>
          <div className="pjs-case-grid">
            {cases.map((p) => <CaseCard key={p.id} p={p} />)}
          </div>
        </section>
      )}

      {status !== "loading" && more.length > 0 && (
        <section className="pjs-more">
          <div className="pjs-head">
            <h2>More client work</h2>
            <span>{pad(more.length)}</span>
          </div>
          <div className="pjs-more-grid">
            {more.map((p) => <MoreCard key={p.id} p={p} />)}
          </div>
        </section>
      )}

      <section className="pjs-cta">
        <div className="pjs-cta-card pjs-rise">
          <h2>Like what you see?</h2>
          <p>I’m open to full-time UI/UX roles in Hyderabad or remote.</p>
          <div className="pjs-cta-btns">
            {resume
              ? <ResumeLink resume={resume} className="pjs-btn lime">Download resume</ResumeLink>
              : <Link className="pjs-btn dark" to="/contact">Contact me</Link>}
          </div>
        </div>
      </section>

      <AzFooter />
    </div>
  );
}

// Thumbnail: the project screen on its colour, or just the colour when there is no usable screen.
function Thumb({ p, className }) {
  return (
    <span className={className} style={{ background: p.tone || "#1c1c20" }}>
      {p.imageUrl && <img src={sized(p.imageUrl, 1200)} alt="" loading="lazy" />}
    </span>
  );
}

// Big two-column card for a case study: image, tag + kind chips, title, blurb, link.
function CaseCard({ p }) {
  const accent = p.accent || "#bdff00";
  return (
    <Link className="pjs-case pjs-rise" to={`/project/${p.id}`} state={{ project: p }} style={{ "--accent": accent }}>
      <Thumb p={p} className="pjs-case-img" />
      <span className="pjs-case-body">
        <span className="pjs-chips">
          {(p.tag || p.category) && <span className="pjs-tag">{p.tag || p.category}</span>}
          {p.kind && <span className="pjs-kind">{p.kind}</span>}
        </span>
        <span className="pjs-case-title">{p.title}</span>
        {(p.blurb || p.description) && <span className="pjs-case-text">{p.blurb || p.description}</span>}
        <span className="pjs-read">{hasCaseStudy(p) ? "Read case study" : "View project"} <i aria-hidden="true">→</i></span>
      </span>
    </Link>
  );
}

// Smaller three-column card for the rest of the client work.
function MoreCard({ p }) {
  return (
    <Link className="pjs-mcard pjs-rise" to={`/project/${p.id}`} state={{ project: p }}>
      <Thumb p={p} className="pjs-mcard-img" />
      {(p.tag || p.category) && <span className="pjs-mtag">{p.tag || p.category}</span>}
      <span className="pjs-mtitle">{p.title}</span>
      {(p.blurb || p.description) && <span className="pjs-mtext">{p.blurb || p.description}</span>}
      <span className="pjs-view">View project <i aria-hidden="true">→</i></span>
    </Link>
  );
}
