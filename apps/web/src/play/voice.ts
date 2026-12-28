/** Sätze zum durchgehenden Spielzug (I-75, Prototyp): Szenen, Schuss und Ausgang aus dem Kommentar-Katalog; Aufbau und Eintritt neu */
import type { MatchEvent, Narrator, SlowBeat } from '@ehm/core';
import { rnd } from '../rinkShow.ts';
import type { Act, Attack } from './attack.ts';
import type { Voice } from './film.ts';

/** Prototyp: gehören bei der Übernahme in den Kommentar-Katalog (`zl.aufbau.*`, `zl.eintritt.*`) */
const NEW: Record<string, string[]> = {
  aufbau: ['{AK} holt sich die Scheibe hinter dem eigenen Tor …', '{AK} baut in aller Ruhe auf …', '{AK} schaut sich um, {GS} läuft ihn an …', 'Neuer Anlauf: {AK} trägt die Scheibe aus der eigenen Zone …', '{AK} sucht hinten die Lücke im Forecheck …'],
  aufbauFlügel: ['{AK} kommt an der Bande heraus …', '{AK} nimmt an der Bande Tempo auf, {GS} ist dran …', 'Über die Bande heraus – {AK} hat die Scheibe …'],
  tragen: ['{AK} geht mit Tempo über die blaue Linie …', '{AK} nimmt es mit {GS} auf und ist im Drittel …', '{AK} zieht an {GS} vorbei ins Angriffsdrittel …', 'Jetzt {AK} mit Schwung – {GS} muss zurück …'],
  einwurf: ['{AK} spielt die Scheibe tief …', '{AK} gibt sie an der Mittellinie tief und alle laufen nach …', 'Einwurf von {AK}, jetzt beginnt das Rennen …'],
  neutral: ['Neuer Aufbau von hinten …', 'In Ruhe von hinten heraus …', 'Sie bauen den nächsten Angriff auf …'],
  pass: ['{AK} legt an der blauen Linie quer …', '{AK} spielt den Pass in den Lauf …', 'Schnell gespielt von {AK} – und sie sind im Drittel …'],
};

export function voiceOf(nar: Narrator, e: MatchEvent, slow: SlowBeat[], seed: number): (a: Attack) => Voice {
  let k = 0;
  const own = (key: string, act: Pick<Act, 'actor' | 'opp'>) => {
    const xs = NEW[key];
    return xs[Math.floor(rnd(seed, 900 + ++k) * xs.length)].replace('{AK}', nar.lastName(act.actor)).replace('{GS}', nar.lastName(act.opp) || 'der Gegner');
  };
  // Schuss-Sätze in Reihenfolge der Schüsse, dazu der Abpraller-Satz
  const shots = slow.filter((x) => x.kind === 'schuss'), ends = slow.filter((x) => x.kind === 'ausgang');
  return (a) => ({
    name: (id) => nar.lastName(id),
    start: () => {
      const v = { AK: nar.lastName(a.starter), GS: nar.lastName(a.loser), ST: nar.lastName(a.starter) };
      if (a.start === 'konter') return nar.say(`zl.konter.${a.where}`, e, v);
      if (a.start === 'forecheck') return nar.say('zl.gewinn.aufbau', e, v);
      if (a.start === 'frei' || a.start === 'bully') return nar.say(`zl.gewinn.${a.start}`, e, v);
      return '';
    },
    scene: (x) => {
      const v = { AK: nar.lastName(x.actor), GS: nar.lastName(x.opp), ST: nar.lastName((x.entry.starter as string) ?? x.actor) };
      if (x.k === 'aufbau') return own(x.art === 'boards' ? 'aufbauFlügel' : 'aufbau', x);
      if (x.k === 'eintritt') return own(x.art === 'pass' ? 'pass' : 'tragen', x);
      if (x.k === 'einwurf') return nar.say('zl.gewinn.einwurf', e, v);
      if (x.k === 'stretch') return nar.say('zl.konter.aufbau_ueberspielt', e, v);
      return nar.say(`zl.szene.${x.art}.${x.clear ? 'klar_gewonnen' : 'gewonnen'}`, e, v);
    },
    build: () => own('neutral', {}),
    dump: (id) => own('einwurf', { actor: id }),
    shot: (n) => shots[n]?.text ?? '',
    end: (n) => ends[n]?.text ?? '',
  });
}
