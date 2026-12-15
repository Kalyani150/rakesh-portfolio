// The last three Home sections: behind the pixels, my journey and the closing call to action.
import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useResume, ResumeLink } from "../services/resume.jsx";
import { PROFILE } from "../content";

gsap.registerPlugin(ScrollTrigger);

const JOURNEY = [
  ["2023", "The beginning", "Started learning UI/UX design and building a foundation in user interfaces, visual design and user experience principles."],
  ["2024", "Learning through practice", "Improved my design skills through practice, design explorations and working on different website and interface concepts."],
  ["2025", "Professional experience", "Joined KBK Business Solutions Pvt. Ltd. in June 2025 as a UI/UX Designer and began working on real-world website, landing page and dashboard projects."],
];


export default function HomeStory() {
  const root = useRef(null);
  const resume = useResume();

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".hs-rise").forEach((el) => {
        gsap.from(el, {
          y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      gsap.from(".hs-panel", {
        y: 80, opacity: 0, rotation: 0, stagger: 0.15, duration: 1, ease: "power3.out", clearProps: "transform,opacity",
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
      {/* behind the pixels */}
      <section className="hs-pixels">
        <div className="hs-pixels-copy hs-rise">
          <span className="hs-eyebrow">Behind the pixels</span>
          <h2>A closer look at the details behind the designs.</h2>
          <p>Explore selected screens, layout explorations and interface details from the digital experiences I’ve worked on.</p>
        </div>
        {/* overlapping collage: dashboard screen, wireframe card and style card */}
        <div className="hs-panels hs-collage" aria-hidden="true">
          <div className="hs-panel hs-dash">
            <div className="d-side"><b /><i /><i /><i /><i /><i /></div>
            <div className="d-main">
              <span className="d-title">Online DB extractor</span>
              <div className="d-stats">
                <span><small>Records</small><b>12.4K</b></span>
                <span className="hot"><small>Accuracy</small><b>98%</b></span>
                <span><small>Avg. time</small><b>3.2s</b></span>
              </div>
              <div className="d-chartbox">
                <svg className="d-chart" viewBox="0 0 200 60" preserveAspectRatio="none">
                  <path d="M0 46 L28 38 L50 42 L76 26 L100 32 L126 16 L150 24 L176 12 L200 20" fill="none" stroke="#bdff00" strokeWidth="2.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
              <i className="d-rule" /><i className="d-rule" />
            </div>
          </div>
          <div className="hs-panel hs-wire">
            <i className="w-hero" />
            <div className="w-grid two"><i /><i /></div>
            <i className="w-line" />
          </div>
          <div className="hs-panel hs-style">
            <span className="hs-aa">Aa</span>
            <div className="hs-swatches"><i /><i /><i /><i /></div>
            <i className="hs-pill" />
            <i className="hs-pill ghost" />
          </div>
        </div>
      </section>

      {/* journey */}
      <section className="hs-journey">
        <div className="hs-rise">
          <span className="hs-eyebrow">My design journey</span>
          <h2>A short story<br />of my design<br />journey.</h2>
        </div>
        <div className="hs-years">
          <div className="hs-years-line" aria-hidden="true"><i /></div>
          {JOURNEY.map(([year, title, text], i) => (
            <div key={year} className={"hs-year" + (i === JOURNEY.length - 1 ? " now" : "")}>
              <span className="hs-year-pill">{year}{i === JOURNEY.length - 1 && " – Present"}</span>
              <p><b className="hs-year-title">{title}</b>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* closing call to action */}
      <section className="hs-cta">
        <span className="hs-arc" aria-hidden="true" />
        <div className="hs-cta-copy hs-rise">
          <span className="hs-eyebrow">Let’s work together</span>
          <h2>Have a project or<br />opportunity in mind?</h2>
          <p>I’m open to connecting with teams, exploring new opportunities and working on meaningful digital experiences.</p>
          <div className="hs-cta-btns">
            <Link className="lime-btn" to="/contact">Let’s talk</Link>
            {resume && (
              <ResumeLink resume={resume} className="hs-ghost">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
                Download resume
              </ResumeLink>
            )}
          </div>
          <a className="hs-mail" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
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
