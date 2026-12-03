// Builds src/content.json from the curriculum sources in ../curriculum.
// Run: node shared/scripts/build-content.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const cur = (f) => JSON.parse(readFileSync(join(here, '..', 'curriculum', f), 'utf8'));

const oldDsa = cur('dsa-sessions.json'); // the original 72 sessions, in their original order
const career = cur('career.json');
const vidya = cur('vidya-bodha.json');
const dsa = cur('dsa.json');
const java = cur('java.json');
const ai = cur('ai.json');

// ---- DSA: same sessions and ids, new topic order, brute force added ----

const byId = new Map(oldDsa.map((s) => [s.id, s]));
const ordered = dsa.units.flatMap((u) => u.ids.map((id) => {
  const s = byId.get(id);
  if (!s) throw new Error(`Unknown DSA id ${id}`);
  const i = oldDsa.indexOf(s);
  const problems = s.problems.map((p) => {
    const brute = dsa.brute[p.slug];
    if (!brute) throw new Error(`No brute force for ${p.slug}`);
    return { ...p, brute };
  });
  const out = { ...s, unit: u.title, problems };
  if (s.kind === 'lesson') {
    out.quizLabel = 'Quick recall';
    if (i > 0) out.recallOf = oldDsa[i - 1].id;
  }
  return out;
}));
if (ordered.length !== oldDsa.length) throw new Error('DSA units must cover every session exactly once');

const topic = (track) => (t) => ({ ...t, track, kind: 'topic' });
const units = (list) => {
  const out = [];
  for (const s of list) {
    const last = out[out.length - 1];
    if (last && last.title === s.unit) last.ids.push(s.id); else out.push({ title: s.unit, ids: [s.id] });
  }
  return out;
};

const tracks = [
  { id: 'sd', name: 'System design', full: 'System Design · Vidya Bodha', icon: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11', days: 'One article every day' },
  { id: 'java', name: 'Java + Backend', full: 'Java + Backend Engineering', icon: 'M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-1 9z', days: 'Tue · Fri' },
  { id: 'dsa', name: 'DSA', full: 'DSA in Java', icon: 'M8 4l-5 8 5 8M16 4l5 8-5 8', days: 'Mon · Thu' },
  { id: 'ai', name: 'Python + AI', full: 'Python + AI/ML', icon: 'M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z', days: 'Wed · Sat · Sun' },
];

const content = {
  version: 2,
  tracks,
  // weekday (0 = Sunday) -> the one track session for that day, after the daily article
  schedule: ['ai', 'dsa', 'java', 'ai', 'dsa', 'java', 'ai'],
  vidya,
  sessions: { dsa: ordered, java: java.map(topic('java')), ai: ai.map(topic('ai')) },
  units: { dsa: dsa.units.map(({ title, ids }) => ({ title, ids })), java: units(java), ai: units(ai) },
  whereToLook: career.whereToLook,
  templates: career.templates,
};

const ids = Object.values(content.sessions).flat().map((s) => s.id);
if (new Set(ids).size !== ids.length) throw new Error('Duplicate session ids');
writeFileSync(join(here, '..', 'src', 'content.json'), JSON.stringify(content));
console.log(`content.json: ${vidya.articles.length} articles, ${Object.entries(content.sessions).map(([k, v]) => `${k} ${v.length}`).join(', ')}`);
