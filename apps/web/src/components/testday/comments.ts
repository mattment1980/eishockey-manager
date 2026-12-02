import type { Player, TestDay } from '@ehm/schema';
import { hash01, talentStars } from '@ehm/core';
import { SKATER_LABEL, GOALIE_LABEL } from '../../labels.ts';
import { isDefenseman } from '@ehm/core';

type Line = TestDay['lines'][number];

const pick = (list: string[], seed: string) => list[Math.floor(hash01(seed) * list.length) % list.length];
const fill = (t: string, p: Player, extra: Record<string, string> = {}) =>
  Object.entries({ name: p.lastName, vorname: p.firstName, ...extra }).reduce((s, [k, v]) => s.split(`{${k}}`).join(v), t);

/** Bezeichnung eines Attributs aus dem Testbericht */
export const attrLabel = (k: string) => (k.startsWith('g.') ? GOALIE_LABEL[k.slice(2) as keyof typeof GOALIE_LABEL] : SKATER_LABEL[k as keyof typeof SKATER_LABEL]) ?? k;

/**
 * Sprüche des Trainers je Ergebnisstufe. Platzhalter: {name}, {vorname}, {best} (größter Zuwachs), {worst} (größter Verlust),
 * {pos} (im Tor / in der Abwehr / im Sturm). Sonderlisten für junge Spieler, Routiniers und Torhüter mischen sich dazu.
 */
const C = {
  jump: [
    '{name} ist kaum wiederzuerkennen. Was für ein Sommer – vor allem im Bereich {best} ein riesiger Schritt.',
    'Das ist der Sprung, auf den wir gewartet haben. {name} ist jetzt bereit für mehr Verantwortung.',
    'Ich habe selten jemanden so zulegen sehen. {vorname} hat den ganzen Sommer durchgezogen.',
    'Da ist der Knoten geplatzt. {name} spielt jetzt in einer anderen Kategorie.',
    'Wenn mir das einer im Mai erzählt hätte – ich hätte gelacht. {name} hat sich neu erfunden.',
    '{vorname} kam aus dem Urlaub zurück und hat alle Werte gesprengt. {best} – Wahnsinn.',
    'Solche Sommer gibt es vielleicht einmal in einer Karriere. Bei {name} war es dieser.',
    'Die Jungs in der Kabine haben schon gefragt, ob {name} heimlich einen Zwillingsbruder hat.',
  ],
  great: [
    'Starker Sommer von {name}. Im Bereich {best} hat er deutlich zugelegt.',
    '{name} kommt klar verbessert aus dem Sommer. Das sieht man in jeder Übung.',
    'Sehr zufrieden. {vorname} hat an den richtigen Stellen gearbeitet, besonders im Bereich {best}.',
    '{name} hat Hausaufgaben gemacht – und zwar alle. So stelle ich mir das vor.',
    'Bei {name} merkt man, dass er was erreichen will. {best} ist jetzt eine echte Waffe.',
    'Ein richtig guter Test von {vorname}. Den nehme ich gern so mit in die Saison.',
    '{name} hat Gas gegeben. Wenn er das aufs Eis bringt, wird er uns viel Freude machen.',
    'Klarer Fortschritt bei {name}. Der hat sich {pos} einen größeren Platz verdient.',
  ],
  good: [
    'Solide Fortschritte bei {name}, vor allem im Bereich {best}.',
    '{name} hat sich weiter verbessert – kleine Schritte, aber in die richtige Richtung.',
    'Ordentlich. {vorname} ist ein Stück weiter als im Frühjahr.',
    'Nichts Spektakuläres bei {name}, aber er hat zugelegt. Daran lässt sich arbeiten.',
    '{name} hat seinen Sommerplan sauber abgearbeitet. Passt.',
    'Ein kleines Plus bei {name}, vor allem bei {best}. Genau dort wollten wir hin.',
    'Ich bin zufrieden mit {vorname}. Kein Feuerwerk, aber ehrliche Arbeit.',
    '{name} ist wieder ein bisschen besser geworden. Das ist alles, was ich verlange.',
  ],
  flatOld: [
    '{name} hält sein Niveau – in seinem Alter ist das schon eine Leistung.',
    'Bei {name} alles stabil. Er weiß genau, was sein Körper braucht.',
    '{vorname} ist ein Profi durch und durch. Keine Ausreißer, weder nach oben noch nach unten.',
    'Bei {name} gibt es keine Überraschungen. Und genau das schätze ich an ihm.',
    'Der Alte hat’s noch drauf. {name} hat den Jungen beim Laufen nichts geschenkt.',
  ],
  flatLimited: [
    '{name} ist, wie er ist – verlässlich, aber ohne große Sprünge.',
    'Wenig Veränderung bei {name}. Viel Luft nach oben sehe ich nicht.',
    '{name} wird kein Star mehr, aber er ist ein ehrlicher Arbeiter. Solche brauchen wir auch.',
    'Bei {vorname} weiß man, was man kriegt. Das ist nicht nichts.',
    '{name} hat sein Level gefunden. Jetzt geht es darum, es jeden Abend abzurufen.',
  ],
  flat: [
    'Bei {name} hat sich wenig getan. Da erwarte ich mehr – mit Eiszeit kommt das hoffentlich.',
    '{name} stagniert gerade. Wir müssen schauen, wie wir ihn weiterbringen.',
    'Etwas enttäuschend bei {name}. Das Potenzial ist da, aber diesen Sommer kam nicht viel.',
    '{vorname} tritt auf der Stelle. Ich werde mich mal mit ihm zusammensetzen.',
    'Bei {name} hatte ich mehr erwartet. Talent allein reicht eben nicht.',
    '{name} ist nicht schlechter geworden – aber besser eben auch nicht. Zu wenig für seine Anlagen.',
  ],
  dropOld: [
    'Das Alter macht sich bei {name} bemerkbar, vor allem im Bereich {worst}. Wir müssen seine Eiszeit klug dosieren.',
    '{name} hat an Spritzigkeit verloren. Mit seiner Erfahrung kann er einiges ausgleichen – aber nicht alles.',
    'Man sieht, dass {vorname} älter wird. Der Kopf ist noch da, die Beine werden langsamer.',
    'Die Uhr tickt bei {name}. Er ist immer noch wichtig für die Kabine, aber auf dem Eis wird es zäher.',
    'Bei {name} ist der Zahn der Zeit zu sehen, besonders im Bereich {worst}. Das ist normal – aber wir müssen planen.',
    '{vorname} wird nicht jünger. Wir sollten ihn in den Spielen gezielter einsetzen.',
  ],
  drop: [
    'Ehrlich gesagt: Das war nichts. {name} hat im Sommer nachgelassen, besonders im Bereich {worst}.',
    '{name} ist schlechter zurückgekommen, als er gegangen ist. Darüber müssen wir reden.',
    'Da hat einer den Sommer mehr am See als im Kraftraum verbracht. {name}, so nicht.',
    'Schwach von {vorname}. Gerade bei {worst} hat er abgebaut – das kostet uns im Spiel.',
    '{name} hat Federn gelassen. Ich erwarte eine Reaktion, und zwar schnell.',
    'Ich bin enttäuscht von {name}. Das ist nicht das, was wir besprochen hatten.',
  ],
  young: [
    '{vorname} ist jung und hungrig – genau so muss das aussehen.',
    'Für sein Alter ist {name} schon erstaunlich weit. Und er ist noch lange nicht fertig.',
    'Der Junge saugt alles auf. {name} wird uns noch viel Freude machen.',
    '{name} hat den Sprung vom Nachwuchs zu den Männern gut gemeistert.',
  ],
  youngBad: [
    '{name} ist jung, da gibt es Rückschläge. Aber er muss lernen, wie Profis arbeiten.',
    'Bei {vorname} fehlt noch die Konstanz. Das gehört in seinem Alter dazu – trotzdem: mehr Einsatz.',
  ],
  goalie: [
    '{name} steht jetzt noch stabiler im Kasten. {best} hat sich spürbar verbessert.',
    'Unser Torwarttrainer ist begeistert. {name} liest das Spiel inzwischen richtig gut.',
    '{vorname} hat im Sommer viele Scheiben gesehen – und die meisten gehalten.',
  ],
  goalieBad: [
    '{name} wirkt im Tor noch nicht so sicher wie letzte Saison. Daran arbeiten wir im Trainingslager.',
    'Bei {name} fehlt die Ruhe im Kasten. Ein Torhüter muss Sicherheit ausstrahlen.',
  ],
} as const;

/** Kommentar des Trainers zum Ergebnis eines Spielers (abwechslungsreich, aber reproduzierbar) */
export function coachComment(p: Player, l: Line, age: number, seed: string): string {
  const d = (l.after - l.before) / 10;
  const best = Object.entries(l.attrs).sort((a, b) => b[1] - a[1])[0];
  const worst = Object.entries(l.attrs).sort((a, b) => a[1] - b[1])[0];
  const pos = p.position === 'G' ? 'im Tor' : isDefenseman(p) ? 'in der Abwehr' : 'im Sturm';
  const extra = {
    best: best && best[1] > 0 ? attrLabel(best[0]) : 'Spiel',
    worst: worst && worst[1] < 0 ? attrLabel(worst[0]) : 'Spritzigkeit',
    pos,
  };
  const goalie = p.position === 'G';
  const pool: string[] = [];
  if (l.jump) pool.push(...C.jump);
  else if (d >= 0.6) pool.push(...C.great, ...(age <= 22 ? C.young : []), ...(goalie ? C.goalie : []));
  else if (d >= 0.2) pool.push(...C.good, ...(age <= 22 ? C.young : []), ...(goalie ? C.goalie : []));
  else if (d > -0.2) {
    if (age >= 29) pool.push(...C.flatOld);
    else if (talentStars(p.hidden.potential) <= 2) pool.push(...C.flatLimited);
    else pool.push(...C.flat);
  } else if (age >= 30) pool.push(...C.dropOld, ...(goalie ? C.goalieBad : []));
  else pool.push(...C.drop, ...(age <= 22 ? C.youngBad : []), ...(goalie ? C.goalieBad : []));
  return fill(pick(pool, seed), p, extra);
}

/** Vorstellung eines Nachwuchstalents durch den Trainer */
export function youthComment(p: Player, starsMid: number | null, seed: string): string {
  const pos = p.position === 'G' ? 'im Tor' : isDefenseman(p) ? 'in der Verteidigung' : 'im Sturm';
  const strong = p.position === 'G' && p.goalie
    ? Object.entries(p.goalie).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => GOALIE_LABEL[k as keyof typeof GOALIE_LABEL])
    : Object.entries(p.skater).filter(([k]) => k !== 'discipline' && k !== 'leadership').sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => SKATER_LABEL[k as keyof typeof SKATER_LABEL]);
  const extra = { pos, s1: strong[0] ?? '', s2: strong[1] ?? '' };
  if (starsMid === null) return fill('Über {vorname} {name} kann ich noch wenig sagen. Spielt {pos}, ist aber schwer einzuschätzen.', p, extra);
  if (starsMid >= 3.5) return fill(pick([
    '{vorname} {name} ist der Beste dieses Jahrgangs. Er hat Anlagen, die man selten sieht – {s1} und {s2} sind schon jetzt stark.',
    'Bei {name} bin ich mir sicher: Der Junge kann es weit bringen. Ein echtes Talent {pos}.',
  ], seed), p, extra);
  if (starsMid >= 2.5) return fill(pick([
    '{name} spielt {pos} und bringt einiges mit, vor allem im Bereich {s1}. Mit Geduld kann daraus ein Stammspieler werden.',
    'Ein interessanter Junge. {vorname} hat Potenzial {pos}, muss aber noch viel lernen.',
  ], seed), p, extra);
  return fill(pick([
    '{name} ist fleißig, aber ich sehe nicht, dass er bei uns den Durchbruch schafft. Eher Mittelmaß.',
    'Ehrlich: Für die Profis wird es bei {vorname} schwer. Im Bereich {s1} ist er ordentlich, der Rest ist Durchschnitt.',
  ], seed), p, extra);
}
