// The resume behind every "Download resume" button comes from the admin dashboard (Resume page),
// saved in Firestore as content/resume: an uploaded PDF (dataUrl) or, failing that, a link (url).
// Without either, content.js PROFILE.resume is used; with nothing at all the buttons stay hidden
// (the navbar then shows "Contact me").
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db, firebaseReady } from "../firebase";
import { PROFILE } from "../content";

const DEFAULT_NAME = "Rakesh-Parvathneni-Resume.pdf";
let pending = null; // fetched once per visit and shared by every button

async function fetchResume() {
  const d = firebaseReady ? (await getDoc(doc(db, "content", "resume"))).data() : null;
  if (d?.dataUrl) {
    // turn the stored PDF into a local file URL, so the download keeps its name and type
    const blob = await (await fetch(d.dataUrl)).blob();
    return { href: URL.createObjectURL(blob), fileName: d.fileName || DEFAULT_NAME, external: false };
  }
  if (d?.url && /^https?:\/\//i.test(d.url)) return { href: d.url, fileName: d.fileName || DEFAULT_NAME, external: true };
  return null;
}

function loadResume() {
  if (!pending) {
    const fallback = PROFILE.resume ? { href: PROFILE.resume, fileName: DEFAULT_NAME, external: false } : null;
    pending = fetchResume()
      .then((r) => r || fallback)
      .catch((err) => {
        console.error(err);
        return fallback;
      });
  }
  return pending;
}

// null until loaded (or when no resume is set), then { href, fileName, external }
export function useResume() {
  const [resume, setResume] = useState(null);
  useEffect(() => {
    let alive = true;
    loadResume().then((r) => alive && setResume(r));
    return () => { alive = false; };
  }, []);
  return resume;
}

// <a> that downloads the resume (a hosted link opens in a new tab instead, since browsers
// won't force-download files from other sites).
export function ResumeLink({ resume, className, children, ...rest }) {
  if (!resume) return null;
  const extra = resume.external ? { target: "_blank", rel: "noreferrer" } : { download: resume.fileName };
  return (
    <a className={className} href={resume.href} {...extra} {...rest}>
      {children}
    </a>
  );
}
