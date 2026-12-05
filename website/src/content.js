// Single place to edit portfolio details.
// Add or adjust entries freely.
export const PROFILE = {
  name: "Rakesh Parvathneni",
  role: "UI/UX Designer",
  location: "Hyderabad, Telangana, India",
  email: "rakeshparvathneni26@gmail.com",
  phone: "+91 96406 57114",
  // Put the resume PDF in website/public (e.g. resume.pdf) and set this to "/resume.pdf" to show the Download Resume button.
  resume: "",
  socials: [
    // The footer icons link to these; an icon with no entry here is not shown. The label must match the icon name.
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

// Tools shown on the About page: name, what it is used for, badge colour.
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
export const LEARNING = ["Prototyping in Figma", "UX research basics", "Motion & video editing"];

// About › My story. Fill in "reason" with your own words (one or two sentences) and it appears
// between the two paragraphs. Put a photo in website/public and set photo to e.g. "/rakesh.jpg".
export const STORY = {
  reason: "",
  photo: "",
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
//   hidden: true      → not shown anywhere on the site
//   hideCover: true   → the cover image is not shown (it is not a screen of the work)
//   group             → "case" (Case studies) or "more" (More work) on the Projects page
export const PROJECT_FIXES = {
  Snfk6vU72iTKOe9xMrza: { title: "Siddha Theertham", group: "case" },
  bo8HRf0YRws9YTaMqLOL: { title: "WCC Cricket Platform", group: "case", hideCover: true },
  APJg3obKGti2szzTpYCs: { title: "Manse", category: "NGO Website · UI/UX Design", group: "case" },
  otj72XhpLbEqyaKNybyZ: { title: "Beauty Bay", category: "Salon, Academy & Franchise · UI/UX Design", group: "case" },
  Jy7QXi1Ru8XNlt50eyvZ: {
    title: "Online DB Extractor",
    description: "SaaS website, user dashboard and admin panel for an email extraction tool.",
    group: "more",
  },
  dLOY7rIQEzhez30wDLg9: { title: "SNL (Sudelettra Nigeria)", group: "more" },
  "5POThKFbC7SrfhaV28du": { title: "RainirSoft Consulting", group: "more", hideCover: true },
  JGeVbaO8oBZHfgcSzW2z: { title: "InNout", group: "more" },
  HvkBR0UQXKlzbjEFM3Qa: { title: "KBK Business Solutions", group: "more" },
  hWut7DDSVYcTbZ7xuEhW: { hidden: true }, // Bhavy's Kitchen: not ready yet
  xdHMWEBjsTh42WZmrRbA: { hidden: true, hideCover: true }, // Harihara Kshethram: not reviewed yet
  SBQaieX6KCqIcFCN5IYB: { hidden: true }, // test entry
};

export function applyProjectFixes(rows) {
  const seen = new Set();
  return rows
    .map((p) => {
      const fix = PROJECT_FIXES[p.id] || {};
      const out = { ...p, ...fix };
      if (fix.hideCover) out.imageUrl = "";
      return out;
    })
    .filter((p) => {
      const key = String(p.title || "").trim().toLowerCase();
      if (p.hidden || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}