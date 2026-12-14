import { useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Services from "./pages/Services.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Project from "./pages/Project.jsx";
import Projects from "./pages/Projects.jsx";
import BackToTop from "./components/BackToTop.jsx";

// Every link click starts at the top of the page, including a link to the page you are already on
// (e.g. "About" in the footer while on About): each click gets a new location key.
function ScrollToTop() {
  const { pathname, key } = useLocation();
  useEffect(() => {
    if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [pathname, key]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/project/:id" element={<Project />} />
        <Route
          path="*"
          element={
            <div className="center">
              <p className="muted">Page not found.</p>
              <Link className="btn" to="/">Back home</Link>
            </div>
          }
        />
      </Routes>
      <BackToTop />
    </>
  );
}
