// The last four Home sections: design approach, behind the pixels, my journey and the closing call to action.
import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE } from "../content";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  ["search", "Understand", "Clarify the goal and requirements"],
  ["layers", "Structure", "Organise content and user flow"],
  ["pen", "Design", "Create clean, usable interfaces"],
  ["sliders", "Refine", "Review, improve and finalise"],
];

const JOURNEY = [
  ["2023", "Explored UI/UX design and built a strong foundation."],
  ["2024", "Worked on real-world projects across web and product."],
  ["2025", "Joined KBK Business Solutions and designed multiple digital experiences."],
];

const ICONS = {
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  layers: <><path d="M12 3 3 8l9 5 9-5-9-5Z" /><path d="m3 12.5 9 5 9-5M3 17l9 5 9-5" /></>,
  pen: <><path d="M4 20c4-1 6-3 8-6l5-8a2 2 0 0 0-3-2l-6 7c-2 3-3.5 5-4 9Z" /><path d="M4 20 9.5 14.5" /></>,
  sliders: <path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12M20 17h0M14 5v4M8 10v4M16 15v4" />,
};
const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>
);

export default function HomeStory({ projects = [] }) {
  const root = useRef(null);
  const shot = projects.find((p) => p.imageUrl);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".hs-rise").forEach((el) => {
        gsap.from(el, {
          y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      gsap.from(".hs-step", {
        y: 40, opacity: 0, stagger: 0.12, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: ".hs-steps", start: "top 85%", once: true },
      });
      gsap.from(".hs-panel", {
        y: 80, opacity: 0, rotation: 0, stagger: 0.15, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: ".hs-panels", start: "top 80%", once: true },
      });
      gsap.from(".hs-year", {
        y: 30, opacity: 0, stagger: 0.15, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: ".hs-years", start: "top 85%", once: true },
      });
      gsap.fromTo(".hs-years-line i", { scaleX: 0 }, {
        scaleX: 1, ease: "none",
        scrollTrigger: { trigger: ".hs-years", start: "top 85%", end: "top 40%", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className="hs">
      {/* design approach */}
      <section className="hs-approach">
        <span className="hs-glow" aria-hidden="true" />
        <div className="hs-head hs-rise">
          <div>
            <span className="hs-eyebrow">My design approach</span>
            <h2>From problem<br />to a <em>meaningful</em><br />solution.</h2>
          </div>
          <p>A simple, practical process I follow for most of my projects — from understanding the goal to delivering a polished experience.</p>
        </div>
        <ol className="hs-steps">
          {STEPS.map(([icon, title, text]) => (
            <li key={title} className="hs-step">
              <span className="hs-step-ico"><Icon name={icon} /></span>
              <b>{title}</b>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* behind the pixels */}
      <section className="hs-pixels">
        <div className="hs-pixels-copy hs-rise">
          <span className="hs-eyebrow">Behind the pixels</span>
          <h2>A peek into how the designs come to life.</h2>
          <p>From early structure to final UI, here’s a glimpse of the design process and explorations.</p>
        </div>
        <div className="hs-panels" aria-hidden="true">
          <div className="hs-panel hs-wire">
            <i className="w-bar" />
            <div className="w-grid"><i /><i /><i /><i /><i /><i /></div>
            <i className="w-line" /><i className="w-line short" />
            <div className="w-grid two"><i /><i /></div>
          </div>
          <div className="hs-panel hs-ui">
            {shot ? <img src={shot.imageUrl} alt="" loading="lazy" /> : <div className="hs-ui-fake"><i /><i /><i /><i /></div>}
          </div>
          <div className="hs-panel hs-style">
            <span className="hs-aa">Aa</span>
            <div className="hs-swatches"><i /><i /><i /><i /></div>
            <div className="hs-type"><i /><i /><i /></div>
            <div className="hs-chips"><i /><i /></div>
          </div>
        </div>
      </section>

      {/* journey */}
      <section className="hs-journey">
        <div className="hs-rise">
          <span className="hs-eyebrow">My journey</span>
          <h2>A short story<br />of my design<br />journey.</h2>
        </div>
        <div className="hs-years">
          <div className="hs-years-line" aria-hidden="true"><i /></div>
          {JOURNEY.map(([year, text], i) => (
            <div key={year} className={"hs-year" + (i === JOURNEY.length - 1 ? " now" : "")}>
              <span className="hs-year-pill">{year}</span>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* closing call to action */}
      <section className="hs-cta">
        <span className="hs-arc" aria-hidden="true" />
        <div className="hs-cta-copy hs-rise">
          <span className="hs-eyebrow">Let’s work together</span>
          <h2>Have a project in mind?<br />Let’s make it happen.</h2>
          <p>I’m always open to new opportunities, freelance projects and meaningful collaborations.</p>
          <div className="hs-cta-btns">
            <Link className="lime-btn" to="/contact">Let’s Talk ↗</Link>
            {PROFILE.resume && (
              <a className="hs-ghost" href={PROFILE.resume} download>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
                Download Resume
              </a>
            )}
          </div>
        </div>
        <div className="hs-laptop hs-rise" aria-hidden="true">
          <div className="hs-screen">
            <b>Rakesh<br />Parvathneni</b>
            <small>UI/UX Designer</small>
          </div>
          <div className="hs-base" />
        </div>
      </section>
    </div>
  );
}
