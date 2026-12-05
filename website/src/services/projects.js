import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../firebase";
import { applyProjectFixes } from "../content";

const projectsCol = collection(db, "projects");

// Public read — ordered by the numeric "order" field (lower = shown first).
// Writes live in the separate admin app. Corrections from content.js are applied on top.
export async function listProjects() {
  const q = query(projectsCol, orderBy("order", "asc"));
  const snap = await getDocs(q);
  return applyProjectFixes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
}
