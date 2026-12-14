import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import AzFooter from "../components/AzFooter.jsx";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Logo, ResumeButton } from "../components/AzChrome.jsx";
import { ServicesBottom, ServicesTop } from "../components/ServiceSections.jsx";

gsap.registerPlugin(ScrollTrigger);

const NAV = [
  ["Home", "/"],
  ["About", "/about"],
  ["How I work", "/services"],
  ["Projects", "/projects"],
  ["Contact", "/contact"],
];

const reduceMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Services() {
  const root = useRef(null);
  const [menu, setMenu] = useState(false);

  useLayoutEffect(() => {
    if (reduceMotion) {
      root.current?.classList.add("az-static");
      return;
    }

    const lenis = new Lenis({ lerp: 0.1 });
    window.__lenis = lenis; // used by the back-to-top button
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // no loader: the page opens straight away, the heading just rises in
      gsap.timeline()
        .from(".sx-hero h1 .line > span", { yPercent: 115, duration: 1, stagger: 0.1, ease: "power4.out" }, 0)
        .from(".sx-hero .az-hero-sub > *", { opacity: 0, y: 24, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 0.3);

      // the box grows to full screen as you scroll
      const grow = { trigger: ".sx-hero", start: "top top", end: "bottom 30%", scrub: true };
      gsap.to(".sx-hero", { paddingTop: 0, paddingLeft: 0, paddingRight: 0, paddingBottom: 0, ease: "none", scrollTrigger: { ...grow } });
      gsap.to(".sx-hero .az-hero-card", { borderRadius: 0, ease: "none", scrollTrigger: { ...grow } });
      gsap.to(".sx-hero .az-hero-card-in", { yPercent: -10, opacity: 0.35, ease: "none", scrollTrigger: { ...grow, end: "bottom top" } });

      // nav: the links stay in place while scrolling (no floating round menu button on desktop;
      // on phones, where the links are hidden, the menu button is always shown instead)

      // ---------------- cards and headings rise in as they reach the screen ----------------
      gsap.utils.toArray(".sx-rise").forEach((el) => {
        gsap.from(el, {
          y: 60, opacity: 0, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
      ScrollTrigger.sort(); // keep the triggers in page order
      ScrollTrigger.refresh();
    }, root);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      if (window.__lenis === lenis) window.__lenis = null;
      lenis.destroy();
    };
  }, []);

  return (
    <div ref={root} className="az sx-page">

      {/* nav */}
      <header className="az-nav">
        <Logo />
        <div className="az-nav-right">
          <nav className="az-links">
            {NAV.slice(0, 4).map(([t, to]) => (
              <Link key={to} to={to} className={to === "/services" ? "on" : ""}>{t}</Link>
            ))}
          </nav>
          <Link className="az-pill" to="/contact">Contact me</Link>
          <ResumeButton />
          <button className="az-burger" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            <i /><i /><i />
          </button>
        </div>
      </header>

      <div className={"az-menu" + (menu ? " open" : "")} onClick={() => setMenu(false)}>
        {NAV.map(([t, to]) => (
          <Link key={to} to={to}>{t}</Link>
        ))}
      </div>

      <ServicesTop />

      <ServicesBottom />

      <AzFooter />
    </div>
  );
}
