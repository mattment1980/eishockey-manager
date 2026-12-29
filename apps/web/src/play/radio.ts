/**
 * Szenenkommentar im Stil einer Live-Reportage (I-75, Prototyp). Drei Schichten:
 * 1. was gerade passiert (Aufbau, Eintritt, Szene, Schuss) – ohne Richtungsangaben, damit Satz und Bewegung nie widersprechen;
 * 2. Wissen zum Moment (Saisontore, wiederholte Duelle, Restzeit) – nur Fakten aus Spiel und Saison, füllt ruhige Sekunden;
 * 3. das Nachspiel (Stille oder Jubel in der Halle, was der Treffer bedeutet).
 * Bei der Übernahme gehören die Sätze in den Kommentar-Katalog (`core/media/commentary`).
 */
import type { MatchEvent, MatchResult, Side } from '@ehm/core';
import { rnd } from '../rinkShow.ts';
import type { Act, Attack } from './attack.ts';
import type { Film, Voice } from './film.ts';

/** Teil des Kommentar-Kontexts, den die Reportage braucht */
export interface RadioContext {
  teams: { city: string }[];
  players: Record<string, { last: string; age: number; captain: boolean; homegrown: boolean; gp: number; goals: number } | undefined>;
}

const S: Record<string, string[]> = {
  aufbau: ['{AK} hinter dem eigenen Tor. Kopf hoch, wer läuft?', '{AK} nimmt sich die Scheibe. {GS} kommt schon angerauscht.', '{AK} lässt sich Zeit. Fast zu viel Zeit …', 'Erst mal Ruhe reinbringen: {AK} hinten mit der Scheibe.', '{AK} schaut, täuscht, schaut noch mal …', '{GS} macht Druck, {AK} bleibt eiskalt.'],
  aufbauKlar: ['{AK} lässt {GS} einfach stehen – da ist Platz!', '{GS} läuft ins Leere, {AK} hat freie Fahrt!', 'Ein Haken von {AK}, und {GS} ist raus aus dem Spiel.'],
  neutral: ['Neuer Anlauf von hinten heraus.', 'Sie sammeln sich noch einmal hinter dem eigenen Tor.', 'Von hinten, ganz ruhig. Noch.'],
  tragen: ['{AK} nimmt Fahrt auf … und ist im Drittel!', '{AK} gegen {GS}. {AK} kommt durch!', 'Jetzt mit Tempo! {AK} über die Blaue, {GS} hinterher.', '{GS} will zumachen, {AK} ist schneller.'],
  tragenKlar: ['{AK} tanzt {GS} aus! Was für ein Solo!', 'Vorbei an {GS}, als wäre der gar nicht da!', '{AK} zündet den Turbo – {GS} sieht nur noch die Rückennummer!'],
  pass: ['{AK} zieht zwei auf sich und legt ab. Schön gesehen!', 'Der Pass von {AK} … der kommt an! Drittel gewonnen.', '{AK} spielt genau in den Lauf. Jetzt wird es interessant.'],
  einwurf: ['{AK} spielt die Scheibe tief. Wer ist zuerst dran?', 'Tief gespielt von {AK} – und jetzt rennen sie alle!', '{AK} jagt das Ding in die Ecke. Beine jetzt!'],
  einwurfSieg: ['{AK} ist als Erster da, {GS} kommt zu spät!', '{AK} will ihn mehr als {GS}. Scheibe gewonnen!', 'Es kracht an der Bande … und {AK} kommt mit der Scheibe heraus!'],
  stretch: ['Der lange Pass! {AK} ist durch!', 'Plötzlich ist alles offen – {AK} zieht davon!', 'Ein Pass, und die halbe Mannschaft ist überspielt! {AK} läuft!'],
  forecheck: ['Scheibe verloren! {AK} klaut sie {GS} direkt vom Schläger!', '{GS} zögert einen Moment zu lange – {AK} ist da!', 'Fehler von {GS}! {AK} sagt Danke.'],
  konter: ['Abgefangen! {AK} schaltet sofort um!', 'Fehlpass! {AK} bedankt sich und startet den Konter!', '{AK} hat es geahnt! Abgefangen, und los!', 'Umschalten, sofort! {AK} hat die Scheibe!', '{AK} geht dazwischen – und jetzt geht es ganz schnell!'],
  frei: ['Die Scheibe liegt frei … {AK} schnappt sie sich!', 'Gestocher im Mittelfeld, {AK} behält den Überblick.', 'Keiner hat sie richtig – doch, {AK}!'],
  bully: ['{AK} gewinnt das Bully gegen {GS}.', 'Bully … und {AK} ist schneller am Schläger als {GS}.', 'Sauber gezogen von {AK}. Scheibe erobert.'],
  ecke: ['{AK} und {GS} in der Ecke. Da wird gearbeitet!', 'Schulter an Schulter: {AK} gegen {GS}. {AK} bleibt dran!', 'Die Bande wackelt! {AK} behauptet die Scheibe gegen {GS}.', '{GS} stemmt sich dagegen, aber {AK} gibt das Ding nicht her.'],
  eckeKlar: ['{AK} dreht sich um {GS} herum – weg ist er!', '{GS} greift ins Leere, {AK} hat plötzlich Platz!'],
  kreisen: ['{AK} hält die Scheibe, {GS} klebt an ihm.', '{AK} fährt und fährt, die Abwehr muss mit.', '{AK} schirmt ab, wartet auf die Lücke …', 'Sie schnüren den Gegner ein! {AK} mit der Scheibe.'],
  kreisenKlar: ['{AK} lässt {GS} aussteigen. Jetzt brennt es!', 'Eine Drehung von {AK}, und {GS} ist aus dem Bild!'],
  linie: ['{AK} an der blauen Linie. Schießt er?', 'Zurück auf {AK}. Der hat das Auge …', '{AK} von hinten, {GS} wirft sich in die Bahn.'],
  linieKlar: ['{AK} hat freie Sicht!', '{GS} kommt nicht hin – {AK} hat alle Zeit der Welt!'],
  slotpass: ['{AK} sieht den Mann in der Mitte …', 'Da ist eine Lücke! {AK} spielt ihn hinein!', '{AK} mit dem Pass in die Gefahrenzone!'],
  slotpassKlar: ['Was für ein Pass von {AK}! Die Abwehr schaut nur zu!', '{AK} seziert die Abwehr mit einem einzigen Pass!'],
  quer: ['{AK} spielt quer – der Torhüter muss rüber!', 'Quer durch! {AK} reißt die Abwehr auf!', '{AK} verlagert, alle müssen rennen …'],
  querKlar: ['Quer durch vier Mann! {AK}, das ist Weltklasse!', 'Der Pass von {AK} reißt ein Loch in die Abwehr!', '{AK} spielt sie alle aus – mit einem Pass!'],
  torraum: ['{AK} geht dahin, wo es wehtut.', 'Gewühl vor dem Tor! {AK} mittendrin, {GS} hängt an ihm!', '{AK} drückt zum Tor, {GS} hält dagegen!'],
  torraumKlar: ['{AK} drängt {GS} einfach weg! Freie Bahn zum Tor!', '{AK} steht völlig frei vor dem Tor!'],
  schuss: ['Und jetzt {AK} …!', '{AK} … zieht ab!', 'Schuss {AK}!', '{AK} nimmt Maß …'],
  schussPass: ['Weiter auf {AK} – direkt!', '{PG} auf {AK} … und der fackelt nicht!', 'Zu {AK} … Schuss!', '{PG} sieht {AK} – der zieht sofort ab!', 'Pass auf {AK} … Abschluss!', '{AK} bekommt ihn von {PG} … und schießt!'],
  nachschuss: ['Der ist noch frei! {AK}!', 'Abpraller! {AK} ist da!', 'Nachschuss {AK}!'],
  tor: ['TOOOR! {AK} macht ihn rein! {SC}!', 'DRIN! DRIN ist das Ding! {AK} zum {SC}!', '{AK}! TOR! {SC}!', 'Er macht ihn! {AK} trifft zum {SC}!', 'Da zappelt das Netz! {AK}, {SC}!', 'JAAA! {AK} trifft! {SC}!'],
  torHoch: ['Genau in den Winkel! {AK} zum {SC}!', 'Unhaltbar nach oben! TOR durch {AK}, {SC}!'],
  torLeer: ['Ins leere Tor! {AK} macht den Deckel drauf, {SC}!'],
  gehalten: ['GEHALTEN! {TW} ist da!', '{TW}! Wie macht er das?', 'Nein! {TW} fischt ihn weg!', '{TW} sagt: heute nicht!'],
  gehaltenFrei: ['{TW} wehrt ab – aber die Scheibe ist noch frei!', 'Abpraller! Da ist noch nichts vorbei!'],
  geblockt: ['Geblockt! {BL} wirft sich dazwischen!', '{BL} mit vollem Körpereinsatz! Das tut weh.'],
  vorbei: ['Vorbei! Das war knapp!', 'Daneben! {AK} schlägt die Hände über dem Kopf zusammen.', 'Um Zentimeter! Die Scheibe knallt an die Bande.'],
};

interface Fact { w: number; text: string }

export interface Radio { voice: (a: Attack) => Voice; finish: (film: Film) => Film }

export function radio(result: MatchResult, ctx: RadioContext, e: MatchEvent, seed: number, used: Map<string, number> = new Map()): Radio {
  const L = (id?: string) => (id && ctx.players[id]?.last) || '';
  let k = 0;
  const say = (key: string, v: Record<string, string>): string => {
    // Sätze, deren Namen fehlen, kommen nicht in Frage
    const xs = (S[key] ?? []).filter((t) => [...t.matchAll(/\{(\w+)\}/g)].every((m) => v[m[1]]));
    if (!xs.length) return '';
    // am seltensten gesagte zuerst: über das ganze Spiel wiederholt sich so wenig wie möglich
    const low = Math.min(...xs.map((t) => used.get(t) ?? 0)), pool = xs.filter((t) => (used.get(t) ?? 0) === low);
    const t = pool[Math.floor(rnd(seed, 700 + ++k) * pool.length)];
    used.set(t, low + 1);
    return t.replace(/\{(\w+)\}/g, (_, x) => v[x]);
  };
  const side = e.team, opp = (1 - side) as Side, before = result.events.filter((x) => x.t < e.t);
  const goals = before.filter((x) => x.type === 'goal'), score = [0, 1].map((s) => goals.filter((x) => x.team === s).length);
  const after = [...score]; if (e.type === 'goal') after[side]++;
  const SC = after.join(':'), shooter = e.players?.shooter ?? e.players?.scorer ?? '';
  const goalie = e.players?.goalie ?? [...before].reverse().find((x) => x.type === 'shot' && x.team === side && x.players?.goalie)?.players?.goalie ?? '';

  const voice = (a: Attack): Voice => {
    const shots = a.acts.filter((x) => x.k === 'schuss');
    const v = (x: { actor?: string; opp?: string }) => ({ AK: L(x.actor), GS: L(x.opp), PG: '', SC, TW: L(goalie), BL: '' });
    const either = (key: string, x: Act) => (x.clear && say(`${key}Klar`, v(x))) || say(key, v(x));
    return {
      name: L,
      start: () => (a.start === 'forecheck' || a.start === 'konter' || a.start === 'frei' || a.start === 'bully' ? say(a.start, { ...v({}), AK: L(a.starter), GS: L(a.loser) }) : ''),
      scene: (x) => {
        if (x.k === 'aufbau') return either('aufbau', x);
        if (x.k === 'eintritt') return x.art === 'pass' ? say('pass', v(x)) : either('tragen', x);
        if (x.k === 'einwurf') return say('einwurfSieg', v(x));
        if (x.k === 'stretch') return say('stretch', v(x));
        return either(x.art!, x);
      },
      build: () => say('neutral', {}),
      dump: (id) => say('einwurf', v({ actor: id })),
      shot: (n) => { const x = shots[n]; return x ? say(x.rebound ? 'nachschuss' : x.passer && x.passer !== x.actor ? 'schussPass' : 'schuss', { ...v(x), PG: L(x.passer) }) : ''; },
      end: (n) => {
        const x = shots[n];
        if (!x) return '';
        const z = { ...v(x), BL: L(x.blocker) };
        if (x.result === 'tor') return e.strength.endsWith('6') ? say('torLeer', z) : x.high && rnd(seed, 777) < 0.45 ? say('torHoch', z) : say('tor', z);
        if (x.result === 'gehalten') return say(shots[n + 1]?.rebound ? 'gehaltenFrei' : 'gehalten', z);
        return say(x.result === 'geblockt' ? 'geblockt' : 'vorbei', z);
      },
    };
  };

  /** Wissen vor dem Abschluss, wichtigstes zuerst */
  const facts = (): Fact[] => {
    const out: Fact[] = [], p = ctx.players[shooter], left = 3600 - e.t, diff = score[side] - score[opp], team = ctx.teams[side].city;
    const mine = before.filter((x) => x.players?.shooter === shooter && x.type === 'shot' && x.result === 'saved' && x.players?.goalie === goalie).length;
    const tonight = goals.filter((x) => x.players?.scorer === shooter).length;
    const mins = left >= 120 ? `Noch ${Math.round(left / 60)} Minuten` : `Noch ${Math.round(left / 10) * 10} Sekunden`;
    if (left < 300 && left > 0 && diff === 0) out.push({ w: 9, text: `${mins}, ${score.join(':')}. Der nächste Treffer könnte alles entscheiden.` });
    if (left < 420 && left > 0 && (diff === -1 || diff === -2)) out.push({ w: 9, text: `${mins}. ${team} braucht ${diff === -1 ? 'ein Tor' : 'zwei Tore'}!` });
    if (left <= 0) out.push({ w: 9, text: 'Verlängerung! Wer trifft, gewinnt.' });
    if (e.type !== 'goal' && mine >= 2) out.push({ w: 8, text: `${L(shooter)} ist heute schon ${mine}-mal an ${L(goalie)} gescheitert …` });
    if (e.strength === '5v4' || e.strength === '5v3') out.push({ w: 6, text: `${team} in Überzahl${e.strength === '5v3' ? ', zwei Mann mehr' : ''}.` });
    else if (e.strength === '4v5') out.push({ w: 8, text: `Und das in Unterzahl!` });
    if (tonight >= 1) out.push({ w: 7, text: `${L(shooter)} hat heute schon ${tonight === 1 ? 'einmal' : `${tonight}-mal`} getroffen.` });
    if (p && p.goals >= 5 && p.goals / Math.max(1, p.gp) >= 0.4) out.push({ w: 6, text: `Vorsicht vor ${p.last}: ${p.goals} Tore in ${p.gp} Spielen!` });
    else if (p && p.age <= 20) out.push({ w: 5, text: `${p.last}, gerade mal ${p.age} Jahre alt.` });
    else if (p?.homegrown) out.push({ w: 4, text: `${p.last} kommt aus dem eigenen Nachwuchs.` });
    const run = before.filter((x) => (x.type === 'shot' && x.result === 'saved' || x.type === 'goal') && x.t > e.t - 300), us = run.filter((x) => x.team === side).length;
    if (us >= 4 && us >= run.length * 0.75) out.push({ w: 5, text: `${team} drückt! ${us} Schüsse in den letzten fünf Minuten.` });
    return out.sort((a, b) => b.w - a.w);
  };
  /** Nachspiel: was der Augenblick bedeutet */
  const tail = (): string => {
    const home = side === 0, p = ctx.players[shooter], left = 3600 - e.t;
    if (e.type === 'goal') {
      const d = after[side] - after[opp], season = (p?.goals ?? 0) + goals.filter((x) => x.players?.scorer === shooter).length + 1;
      if (left <= 0) return home ? `Die Halle explodiert! Vorbei! Gewonnen!` : `Aus und vorbei. Totenstille in der Halle.`;
      if (d === 0) return home ? `Ausgleich! Die Halle bebt!` : `Ausgleich! In der Halle wird es still.`;
      if (d === 1 && left < 300) return `${left >= 120 ? `${Math.round(left / 60)} Minuten` : `${Math.round(left / 10) * 10} Sekunden`} vor Schluss! Ist das der Sieg?`;
      if (season === 1) return `Sein erstes Saisontor. Das wird er nicht vergessen.`;
      if (season >= 8) return `Schon sein ${season}. Saisontor. Der Mann ist nicht zu stoppen.`;
      if (d === 1) return home ? `Führung! Die Halle steht!` : `Führung für ${ctx.teams[side].city}. Die Heimfans schauen sich ratlos an.`;
      return d > 1 ? `${d} Tore Vorsprung. Das sieht gut aus für ${ctx.teams[side].city}.` : `${ctx.teams[side].city} lebt noch!`;
    }
    if (e.result === 'saved') {
      const n = before.filter((x) => x.type === 'shot' && x.result === 'saved' && x.players?.goalie === goalie).length + 1;
      const duel = before.filter((x) => x.type === 'shot' && x.result === 'saved' && x.players?.goalie === goalie && x.players?.shooter === shooter).length + 1;
      if (duel >= 3) return `${duel} Versuche von ${L(shooter)}, ${duel}-mal ${L(goalie)}. Der verzweifelt gleich!`;
      if (n >= 20) return `Schon seine ${n}. Parade heute!`;
      return `${L(shooter)} kann es nicht glauben.`;
    }
    return '';
  };
  const finish = (film: Film): Film => {
    // Wissen dorthin, wo mindestens 2,4 Sekunden nichts gesagt wird; höchstens zwei Sätze, nicht in den Abschluss hinein
    const lines = [...film.lines], stop = (film.shooter?.t ?? film.seconds) - 0.4, F = facts().slice(0, 2);
    for (const f of F) {
      const gaps = lines.map((l, i) => ({ a: l.t, b: Math.min(stop, lines[i + 1]?.t ?? stop) })).filter((g) => g.b - g.a >= 2.4).sort((x, y) => (y.b - y.a) - (x.b - x.a));
      if (gaps[0]) lines.push({ t: gaps[0].a + Math.max(1.2, (gaps[0].b - gaps[0].a) / 2), text: f.text });
      lines.sort((x, y) => x.t - y.t);
    }
    const last = lines[lines.length - 1], end = tail();
    if (end && last) lines.push({ t: Math.min(film.seconds - 0.1, last.t + 1.2), text: end });
    return { ...film, lines };
  };
  return { voice, finish };
}
