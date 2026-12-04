import { writeFileSync, readFileSync } from 'node:fs';
import { advanceSummerToNext, offseasonPhase, exportWorldJson, summerTermine, dueTermine, advanceOffseason } from '@ehm/data';
import { markTerminSeen, humanClub } from '@ehm/core';
import type { World } from '@ehm/schema';
let w: World = JSON.parse(readFileSync('tests/.fixtures/human-season.json', 'utf8'));
const id = humanClub(w)!.id;
if (offseasonPhase(w) === null) { console.log('not offseason', w.date); }
for (let i = 0; i < 80 && offseasonPhase(w) !== null; i++) {
  const due = dueTermine(w, id);
  for (const t of due) { writeFileSync(`/home/claude/shots/t-${t.id}.json`, exportWorldJson(w)); console.log(t.id, w.date); w = markTerminSeen(w, id, t.key); break; }
  if (due.length > 1) continue;
  w = advanceSummerToNext(w, id);
}
console.log('end', w.date);
