import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import AzFooter from "../components/AzFooter.jsx";
import { AzNav } from "../components/AzChrome.jsx";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { listProjects } from "../services/projects";
import { firebaseReady } from "../firebase";
import { PROFILE, EXPERIENCE, SKILLS, PRINCIPLES, TOOLS, LEARNING, STORY } from "../content";

gsap.registerPlugin(ScrollTrigger);

const STATS = [
  [1.5, "", "Years of experience"],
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

const CHIP_COLORS = ["crimson", "orange", "sky", "lime", "dark", "violet", "blue", "coral", "mint", "black", "pink"];

// Whole numbers show as 10, 20; a number like 1.5 keeps its decimal.
const statText = (v, target) => (Number.isInteger(target) ? String(Math.round(v)) : v.toFixed(1));

const reduceMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function About() {
  const root = useRef(null);
  const [cases, setCases] = useState([]);

  useEffect(() => {
    if (!firebaseReady) return;
    listProjects()
      .then((rows) => setCases(rows.filter((p) => p.group === "case").slice(0, 3)))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    if (cases.length) ScrollTrigger.refresh();
  }, [cases]);

  useLayoutEffect(() => {
    if (reduceMotion) return;
    const lenis = new Lenis({ lerp: 0.1 });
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
          onUpdate: () => (el.textContent = statText(obj.v, to)),
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });
    }, root);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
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
          <div className="ab2-open" aria-hidden="true">
            <span className="ab2-dot" />
            <small>Open to work</small>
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
              <span className="ab2-sq" aria-hidden="true" />
              <b><span className="ab2-num" data-to={n}>{statText(n, n)}</span>{suffix}</b>
              <small>{label}</small>
            </div>
          ))}
        </div>

        <div className="ab2-principles ab2-stagger">
          {PRINCIPLES.map(([title, text], i) => (
            <div key={title} className={"ab2-pr p" + i}>
              <span className="ab2-pr-n">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>

        <div className="ab2-loc ab2-rise">
          <div>
            <small>Based in</small>
            <h3>Hyderabad,<br />India</h3>
          </div>
          <p>Open to roles in Hyderabad or remote.</p>
        </div>
      </section>

      {/* my story */}
      <section className="ab2-story">
        <span className="ab2-label">My story</span>
        <div className="ab2-story-grid">
          <div className="ab2-photo ab2-rise">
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
        <div className="ab2-chips ab2-stagger">
          {SKILLS.map((s, i) => (
            <span key={s} className={"ab2-chip c-" + CHIP_COLORS[i % CHIP_COLORS.length]}>{s}</span>
          ))}
        </div>
      </section>

      {/* tools */}
      <section className="ab2-tools">
        <span className="ab2-label">Tools I use</span>
        <h2 className="ab2-h2 ab2-rise">The tools behind my work</h2>
        <div className="ab2-tool-grid ab2-stagger">
          {TOOLS.map(([name, use, color]) => (
            <div key={name} className="ab2-tool">
              <span className="ab2-tool-badge" style={{ background: color }}>{name.charAt(0)}</span>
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

      {/* recent case studies */}
      {cases.length > 0 && (
        <section className="ab2-work">
          <span className="ab2-label">Selected work</span>
          <div className="ab2-work-head ab2-rise">
            <h2 className="ab2-h2">Recent case studies</h2>
            <Link to="/projects" className="ab2-more">All projects →</Link>
          </div>
          <div className="ab2-work-grid ab2-stagger">
            {cases.map((p) => (
              <Link key={p.id} to={`/project/${p.id}`} state={{ project: p }} className="ab2-case">
                <span className="ab2-case-img">
                  {p.imageUrl ? <img src={p.imageUrl} alt={p.title} loading="lazy" /> : <i>{p.title.charAt(0)}</i>}
                </span>
                <b>{p.title}</b>
                {p.category && <small>{p.category}</small>}
                <em>View case study →</em>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* call to action */}
      <section className="ab2-cta">
        <div className="ab2-cta-card ab2-rise">
          <h2>Open to full-time UI/UX roles.</h2>
          <p>Hyderabad or remote. Let’s talk about how I can help your team.</p>
          <div className="ab2-cta-btns">
            {PROFILE.resume && <a className="lime-btn" href={PROFILE.resume} download>Download resume</a>}
            <Link className="ab2-dark-btn" to="/contact">Contact me</Link>
          </div>
        </div>
      </section>

      <AzFooter />
    </div>
  );
}
