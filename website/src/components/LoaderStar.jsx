// The star logo as vector paths, so the loader can draw it line by line.
const PATHS = [
  // body and left leg
  "M194 355 L650 435 L1043 524 L607 619 L323 947 L535 540 L782 540 A21.5 21.5 0 0 0 782 497 L427 434 L194 355",
  // left wing
  "M194 355 L486 533 L427 434",
  "M486 533 L527 455",
  // right leg
  "M651 662 L896 596 L781 690 L915 935 L651 662 L781 690",
  // head
  "M566 269 L640 398 L508 375 Z",
];

export function LoaderStar() {
  return (
    <svg className="az-star" viewBox="180 250 880 750" aria-hidden="true">
      <defs>
        <radialGradient id="az-flare">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {PATHS.map((d) => (
        <path key={d} className="az-star-line" d={d} pathLength="1000" />
      ))}
      <g className="az-star-flare" fill="url(#az-flare)">
        <ellipse cx="623" cy="973" rx="250" ry="4" />
        <ellipse cx="623" cy="973" rx="55" ry="13" />
      </g>
    </svg>
  );
}

// Adds the intro to a GSAP timeline: draw the lines, light the flare, then fly through the star.
// Finishes by 3s, when the loader panel is lifting away.
export function playLoaderStar(tl) {
  return tl
    .fromTo(
      ".az-star-line",
      { strokeDasharray: 1000, strokeDashoffset: 1000 },
      { strokeDashoffset: 0, duration: 1.1, stagger: 0.14, ease: "power2.inOut" },
      0
    )
    .fromTo(
      ".az-star-flare",
      { scaleX: 0, opacity: 0, transformOrigin: "50% 50%" },
      { scaleX: 1, opacity: 1, duration: 0.6, ease: "power3.out" },
      1.35
    )
    .fromTo(".az-star-line", { fill: "rgba(255,255,255,0)" }, { fill: "rgba(255,255,255,0.18)", duration: 0.4, immediateRender: false }, 1.6)
    .to(".az-star", { scale: 0.85, duration: 0.3, ease: "power2.out" }, 2.1)
    .to(".az-star", { scale: 9, opacity: 0, duration: 0.7, ease: "power3.in" }, 2.4);
}
