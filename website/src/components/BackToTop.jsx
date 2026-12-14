// Round button at the bottom right of every page: appears once you have scrolled down,
// and takes you back to the top quickly (through the page's smooth scroll when it has one).
import { useEffect, useState } from "react";

// Smoothly scrolls the page up (longer pages take a little longer), then calls done().
export function scrollUp(done) {
  const lenis = window.__lenis;
  const duration = Math.min(1.6, Math.max(0.7, window.scrollY / 5000));
  if (window.scrollY < 2) { done && done(); return; }
  if (lenis) {
    lenis.scrollTo(0, { duration, easing: (t) => 1 - Math.pow(1 - t, 3), force: true, onComplete: () => done && done() });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (done) setTimeout(done, duration * 1000);
  }
}

export default function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toTop = () => scrollUp();

  return (
    <button type="button" className={"to-top" + (show ? " show" : "")} onClick={toTop} aria-label="Back to top" title="Back to top" tabIndex={show ? 0 : -1}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
