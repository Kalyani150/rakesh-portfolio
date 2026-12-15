// Single place to edit portfolio details.
// Add or adjust entries freely.
export const PROFILE = {
  name: "Rakesh Parvathneni",
  role: "UI/UX Designer",
  location: "Hyderabad, Telangana, India",
  email: "rakeshparvathneni26@gmail.com",
  phone: "+91 96406 57114",
  // Put the resume PDF in website/public as resume.pdf and set this to "/resume.pdf": the nav and Projects
  // "Contact me" buttons then become "Download resume" (and Home shows its Download Resume button).
  resume: "",
  socials: [
    // The footer icons link to these; an icon with no entry here is not shown. The label must match the icon name.
    { label: "Instagram", href: "https://www.instagram.com/hello.imrakesh/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/rakeshparvathneni" },
    { label: "Behance", href: "https://www.behance.net/rakeshparvath26" },
  ],
};

// Experience & education, newest first.
export const EXPERIENCE = [
  {
    period: "June 2025 – Present",
    role: "UI/UX Designer",
    company: "KBK Business Solutions",
    place: "Hyderabad",
    text: "Designing web interfaces, SaaS dashboards and landing pages. Turning requirements into user flows and wireframes, then into polished, production-ready UI — working closely with developers through handoff.",
  },
  {
    period: "2024",
    role: "Diploma in UI/UX Design",
    company: "Creative Multimedia Academy",
    place: "Hyderabad",
    text: "Trained in the UI/UX process; designed the EduGuide and Caretaker app concepts.",
  },
  {
    period: "2020 – 2021",
    role: "Junior HR Assistant",
    company: "Lalitha Jewellery Mart",
    place: "Hyderabad",
    text: "HR role before moving into design.",
  },
  {
    period: "2019 – 2020",
    role: "Junior Relationship Officer",
    company: "Muthoot Finance",
    place: "Hyderabad",
    text: "Customer-facing role before moving into design.",
  },
];

export const SKILLS = [
  "Information architecture",
  "User flows",
  "Wireframing",
  "High-fidelity UI",
  "Dashboards & SaaS",
  "Landing pages",
  "Booking & e-commerce flows",
  "Design systems",
  "Competitor analysis",
  "Developer handoff",
];

// Tools shown on the About page: name, what it is used for, tile colour (only used when ToolIcon.jsx has no logo for the tool).
export const TOOLS = [
  ["Figma", "UI design, components, handoff", "#a259ff"],
  ["Photoshop", "Image editing, banners", "#31a8ff"],
  ["Illustrator", "Icons and vector graphics", "#ff9a00"],
  ["Canva", "Quick marketing creatives", "#00c4cc"],
  ["Claude", "Writing, research, design workflows", "#d97757"],
  ["ChatGPT", "Ideas and content drafts", "#10a37f"],
  ["Google Stitch", "AI-assisted UI exploration", "#4285f4"],
];

// "Currently learning" chips on the About page.
export const LEARNING = ["Prototyping in Figma", "UX research basics"];

// About › My story. Fill in "reason" with your own words (one or two sentences) and it appears
// between the two paragraphs. Put a photo in website/public and set photo to e.g. "/rakesh.jpg".
export const STORY = {
  reason: "",
  photo: "/rakesh-illustration-color.jpg",
};

export const PRINCIPLES = [
  ["Useful", "Every screen earns its place by helping someone finish what they came to do."],
  ["Simple", "Complex tools made calm — clear hierarchy, honest feedback, fewer decisions."],
  ["Consistent", "The same buttons, forms and patterns on every page, so people always know what to expect."],
];

export const FALLBACK_PROJECTS = [
  {
    id: "kbk",
    title: "KBK Business Solutions",
    group: "more",
    category: "Corporate Website · UI/UX",
    description: "Corporate website design — structure, visual language and responsive UI.",
    imageUrl: "",
    link: "",
  },
];


// Corrections laid over the project records from Firestore, keyed by document id.
// Anything set here wins over what the admin panel saved, so once a fix has been made
// in the admin panel too, its line can be deleted.
//   dropHighlights: /…/ → leaves out "Highlights" lines that match (e.g. a result that is not confirmed yet)
//   hidden: true      → not shown anywhere on the site
//   hideCover: true   → the cover image is not shown (it is not a screen of the work)
//   group             → "case" (Case studies) or "more" (More work) on the Projects page
// Projects page card details (used only on the Projects page):
//   tag    → small label (e.g. "Booking platform")      kind   → "Client project" / "Personal project"
//   blurb  → one-line card description                    tone   → colour behind / instead of the image
//   accent → colour of the tag outline and "Read case study" link (case studies)
export const PROJECT_FIXES = {
  Snfk6vU72iTKOe9xMrza: {
    title: "Siddha Theertham", group: "case", tag: "Booking platform", kind: "Personal project", tone: "#3d0f0a", accent: "#bdff00",
    blurb: "Pandit booking, a pooja-items shop and an admin dashboard in one platform.",
  },
  bo8HRf0YRws9YTaMqLOL: {
    title: "WCC Cricket Platform", group: "case", hideCover: true, tag: "Sports platform", kind: "Client project", tone: "#13205a", accent: "#ff6620",
    blurb: "A 14+ page cricket website with Admin and Super Admin dashboards.",
  },
  APJg3obKGti2szzTpYCs: {
    title: "Manse", category: "NGO Website · UI/UX Design", group: "case", tag: "Nonprofit website", kind: "Client project", tone: "#5b2a8a", accent: "#ff4d8d",
    blurb: "A 20+ page mental health nonprofit site with clear paths to support and donations.",
  },
  otj72XhpLbEqyaKNybyZ: {
    title: "Beauty Bay", category: "Salon, Academy & Franchise · UI/UX Design", group: "case", tag: "Salon, academy & franchise", kind: "Client project", tone: "#1c1814", accent: "#bdff00",
    blurb: "One luxury brand across salon, academy, franchise and shop websites.",
  },
  Jy7QXi1Ru8XNlt50eyvZ: {
    title: "Online DB Extractor",
    description: "SaaS website, user dashboard and admin panel for an email extraction tool.",
    group: "more", tag: "SaaS product", tone: "#131040",
    dropHighlights: /45%/, // unconfirmed result; delete this line once the number can be backed up
    blurb: "Marketing site, user dashboard and admin panel for an email extraction tool.",
  },
  dLOY7rIQEzhez30wDLg9: { title: "SNL (Sudelettra Nigeria)", group: "more", tag: "Corporate website", tone: "#b0161c", blurb: "A 20+ page website for an oil and gas engineering company." },
  "5POThKFbC7SrfhaV28du": { title: "RainirSoft Consulting", group: "more", hideCover: true, tag: "Business website", tone: "#1e3a8a", blurb: "A staffing and consulting website, refined through client feedback rounds." },
  JGeVbaO8oBZHfgcSzW2z: { title: "InNout", group: "more", tag: "Website + dashboard", tone: "#8c1a1a", blurb: "A product website and an enquiries dashboard for an ingredients supplier." },
  HvkBR0UQXKlzbjEFM3Qa: { title: "KBK Business Solutions", group: "more", tag: "Corporate website", tone: "#10285e", blurb: "The company portfolio website, live at kbkportfolio.com." },
  hWut7DDSVYcTbZ7xuEhW: { hidden: true }, // Bhavy's Kitchen: not ready yet
  xdHMWEBjsTh42WZmrRbA: { hidden: true, hideCover: true }, // Harihara Kshethram: not reviewed yet
  SBQaieX6KCqIcFCN5IYB: { hidden: true }, // test entry
};

// A project has a case study once its write-up has been filled in from the admin panel.
export const hasCaseStudy = (p) => Boolean(p.longDescription || p.details);

// Asks Cloudinary for a lighter copy of an image (modern format, no wider than needed).
export const sized = (url, w) => String(url || "").replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?=v\d)/, `$1f_auto,q_auto,c_limit,w_${w}/`);

export function applyProjectFixes(rows) {
  const seen = new Set();
  return rows
    .map((p) => {
      const fix = PROJECT_FIXES[p.id] || {};
      const out = { ...p, ...fix };
      if (fix.hideCover) out.imageUrl = "";
      if (fix.dropHighlights && Array.isArray(p.achievements)) out.achievements = p.achievements.filter((a) => !fix.dropHighlights.test(a));
      delete out.dropHighlights; // project records are passed between pages, which only allows plain data
      return out;
    })
    .filter((p) => {
      const key = String(p.title || "").trim().toLowerCase();
      if (p.hidden || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}