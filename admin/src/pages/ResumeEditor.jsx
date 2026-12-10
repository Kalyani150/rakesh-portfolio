import { useRef, useState } from "react";
import useContentDoc from "../hooks/useContentDoc";
import { Field, SaveBar } from "../components/Fields.jsx";
import { useToast } from "../components/Toast.jsx";

// Resume shown by every "Download resume" button on the site.
// The PDF is stored inside the Firestore doc content/resume (no Storage bucket needed), so it must
// stay under Firestore's 1 MB document limit: base64 adds a third, which leaves room for ~700 KB.
// Bigger files can be hosted elsewhere (e.g. Google Drive) and pasted as a link instead.
const MAX_BYTES = 700 * 1024;

const DEFAULTS = { fileName: "", dataUrl: "", size: 0, url: "" };

const kb = (n) => `${Math.round(n / 1024)} KB`;

export default function ResumeEditor() {
  const { data, setData, loading, saving, dirty, save } = useContentDoc("resume", DEFAULTS);
  const { toast } = useToast();
  const input = useRef(null);
  const [reading, setReading] = useState(false);

  if (loading) return <p className="muted">Loading…</p>;

  const pick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
      toast("Please choose a PDF file.", "error");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast(`That PDF is ${kb(file.size)}. The limit is ${kb(MAX_BYTES)}: compress it, or paste a link below instead.`, "error");
      return;
    }
    setReading(true);
    const reader = new FileReader();
    reader.onload = () => {
      setData((d) => ({ ...d, fileName: file.name, dataUrl: String(reader.result), size: file.size }));
      setReading(false);
      toast("PDF ready. Press Save to publish it.", "info");
    };
    reader.onerror = () => {
      setReading(false);
      toast("Couldn't read that file.", "error");
    };
    reader.readAsDataURL(file);
  };

  const removeFile = () => setData((d) => ({ ...d, fileName: "", dataUrl: "", size: 0 }));
  const link = (data.url || "").trim();
  const badLink = link && !/^https?:\/\//i.test(link);

  return (
    <form className="editor" onSubmit={save}>
      <h1>Resume</h1>

      <section className="panel stack">
        <h2>Resume PDF</h2>
        <p className="hint">
          This file is downloaded by the “Download resume” buttons on the website (navbar, Projects page and Home).
          PDF only, up to {kb(MAX_BYTES)}.
        </p>
        {data.dataUrl ? (
          <div className="resume-file">
            <span className="resume-icon" aria-hidden="true">PDF</span>
            <div className="resume-meta">
              <b>{data.fileName || "resume.pdf"}</b>
              {data.size ? <span className="hint">{kb(data.size)}</span> : null}
            </div>
            <a className="ghost-btn" href={data.dataUrl} download={data.fileName || "resume.pdf"}>Download</a>
            <button type="button" className="ghost-btn" onClick={() => input.current?.click()}>Replace</button>
            <button type="button" className="ghost-btn" onClick={removeFile}>Remove</button>
          </div>
        ) : (
          <div>
            <button type="button" className="btn" onClick={() => input.current?.click()} disabled={reading}>
              {reading ? "Reading…" : "Upload resume PDF"}
            </button>
          </div>
        )}
        <input ref={input} type="file" accept="application/pdf,.pdf" hidden onChange={pick} />
      </section>

      <section className="panel stack">
        <h2>Or use a link</h2>
        <Field
          label="Resume link (used only when no PDF is uploaded above)"
          value={data.url}
          onChange={(v) => setData((d) => ({ ...d, url: v }))}
          placeholder="https://drive.google.com/…"
          hint={badLink ? "Must start with http:// or https://" : "For a PDF bigger than the upload limit, e.g. a Google Drive share link."}
        />
      </section>

      <SaveBar dirty={dirty} saving={saving} onSave={save} disabled={reading || Boolean(badLink)} />
    </form>
  );
}
