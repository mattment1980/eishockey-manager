import { generateWorld, ensureAcademy, advanceOffseason, offseasonPhase } from '@ehm/data';
import { playDays, youthPlayers, youthLeagueOf, sortRows, strengthValue, youthTeamStrength, levelOfClub, overall, academyCost, talentStars } from '@ehm/core';
const t0 = Date.now();
let w = generateWorld(7);
const me = w.clubs.find((c) => c.matchplan && levelOfClub(w, c.id) === 2)!.id;
w = ensureAcademy({ ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) });
const club = () => w.clubs.find((c) => c.id === me)!;
const sv = (id: string, t: 'u17' | 'u20') => strengthValue(youthTeamStrength(w, w.clubs.find((c) => c.id === id)!, t)) / 10;
const ai = w.clubs.filter((c) => c.matchplan && c.id !== me).map((c) => sv(c.id, 'u20')).sort((a, b) => a - b);
console.log('U20 Stärke Manager', sv(me, 'u20').toFixed(2), 'KI min/med/max', ai[0].toFixed(2), ai[ai.length >> 1].toFixed(2), ai[ai.length - 1].toFixed(2));
const ai17 = w.clubs.filter((c) => c.matchplan && c.id !== me).map((c) => sv(c.id, 'u17')).sort((a, b) => a - b); console.log('U17 Stärke Manager', sv(me, 'u17').toFixed(2), 'KI', ai17[0].toFixed(2), ai17[ai17.length>>1].toFixed(2), ai17[ai17.length-1].toFixed(2));
for (let s = 0; s < 2; s++) {
  w = playDays(w, 1000, undefined, { coverLineupOf: me });
  for (const t of ['u17', 'u20'] as const) {
    const lg = youthLeagueOf(w, me, t)!;
    const tab = sortRows(lg.rows); const pos = tab.findIndex((r) => r.clubId === me) + 1;
    console.log(`Saison ${w.season} ${t} Stufe ${lg.tier}${lg.group}: Platz ${pos}/${tab.length}, gespielt ${lg.played}/${lg.rounds}`);
  }
  const top = youthPlayers(w, me, 'u20').sort((a, b) => b.youth!.g + b.youth!.a - a.youth!.g - a.youth!.a)[0];
  console.log('Topscorer U20', top?.firstName, top?.lastName, top?.youth);
  let guard = 0;
  while (offseasonPhase(w) !== null && guard++ < 20) {
    const ph = w.offseason?.phase;
    w = advanceOffseason(w);
    if (w.offseason?.phase !== ph && youthPlayers(w, me, 'cand').length && guard < 20) {
      const c = youthPlayers(w, me, 'cand');
      if (c.length && !(globalThis as any).shown) { (globalThis as any).shown = 1; console.log('Kandidaten', c.length, 'empfohlen', c.filter((p) => p.youth!.keep).length, 'Sterne', c.map((p) => talentStars(p.hidden.potential)).sort((a,b)=>b-a).join(',')); }
    }
  }
  (globalThis as any).shown = 0;
  console.log('neue Saison', w.season, 'U17', youthPlayers(w, me, 'u17').length, 'U20', youthPlayers(w, me, 'u20').length, 'cand', youthPlayers(w, me, 'cand').length, 'Stufen', JSON.stringify(club().academy.tiers), 'Kosten', academyCost(club(), w.season).total, 'Ligen', w.youth?.season);
  console.log('Eigengewächse im Profikader', w.players.filter((p) => p.contract?.clubId === me && p.youthClub === me).length);
  console.log('News', w.market.news.filter((n) => n.topic?.startsWith('youth')).slice(0, 6).map((n) => n.text.slice(0, 110)).join('\n  '));
}
console.log('Spieler gesamt', w.players.length, 'Zeit', ((Date.now() - t0) / 1000).toFixed(0), 's', 'Größe', JSON.stringify(w).length);
