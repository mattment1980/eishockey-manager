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

const F = {
  diva: [
    '{vorname} ist beleidigt in den Urlaub gefahren – und mit ein paar Kilo zu viel zurückgekommen. Das sieht man in jeder Station.',
    'Ehrlich gesagt: {name} hat den Sommer verbummelt. Die Waage hat mehr gezeigt, als mir lieb ist.',
    '{name} wirkte schon beim Einchecken lustlos. So schlecht vorbereitet habe ich ihn noch nicht erlebt.',
  ],
  lazy: [
    '{name} ist mit ein paar Kilo zu viel aus dem Urlaub gekommen. Das kostet ihn in den Tests Prozente.',
    'Bei {vorname} hat man gesehen, dass der Sommer eher Urlaub als Vorbereitung war. Die Spritzigkeit fehlt.',
    '{name} hat sich den Sommer über zu wenig bewegt. Die Ausdauer ist nicht da, wo sie sein müsste.',
  ],
  restDown: [
    '{vorname} hat sich im Sommer richtig erholt – vielleicht ein bisschen zu richtig. Ein paar Kilo mehr, die Grundlage fehlt.',
    'Man merkt, dass {name} ohne Plan in den Urlaub ist. Erholt ja, aber körperlich ist er einen Schritt zurück.',
  ],
  restOld: [
    'Bei {name} war Erholung die richtige Entscheidung. Er kommt frisch zurück, auch wenn die Werte langsam nachlassen.',
    '{vorname} hat den Sommer genutzt, um den Körper zu schonen. In seinem Alter ist das nicht verkehrt.',
  ],
  restOk: [
    '{name} kommt erholt und frisch zurück. Die Akkus sind voll, die Werte stimmen.',
    '{vorname} hat abgeschaltet und ist trotzdem in ordentlicher Verfassung. Daraus lässt sich im Camp etwas machen.',
  ],
  planGreat: [
    '{name} hat seinen Plan ({plan}) durchgezogen wie ein Uhrwerk. Das zeigen auch die Messwerte.',
    'Bei {vorname} sieht man jede Trainingseinheit aus dem Sommer. Topfit, genau so stelle ich mir das vor.',
    '{name} kam als Erster zum Test und war in Topform. Der Sommerplan hat voll eingeschlagen.',
  ],
  planOk: [
    '{name} hat sich an den Plan ({plan}) gehalten. Solide, ohne große Ausreißer.',
    '{vorname} hat seine Hausaufgaben gemacht. Kein Feuerwerk, aber eine gute Basis.',
  ],
  planOld: [
    '{name} hat im Sommer ordentlich gearbeitet, aber gegen das Alter kommt auch der beste Plan nicht ganz an.',
    'Den Willen kann man {vorname} nicht absprechen. Der Körper macht trotzdem nicht mehr alles mit.',
  ],
  planDown: [
    '{name} hatte einen Plan ({plan}), aber umgesetzt hat er ihn offenbar nur halb. Die Werte sind schwächer als im Vorjahr.',
    'Bei {vorname} passt das Ergebnis nicht zum Plan. Da hat im Sommer etwas gefehlt.',
  ],
  motivated: [
    '{name} war nach dem Gespräch im Frühjahr wie ausgewechselt. So viel Biss habe ich im Sommer selten gesehen.',
    '{vorname} brennt. Man merkt, dass er etwas beweisen will – die Werte sind entsprechend.',
  ],
  newbie: [
    '{name} ist zum ersten Mal bei uns im Test. Ein guter erster Eindruck, wir kennen ihn jetzt genauer.',
    'Erster Leistungstest für {vorname} bei uns. Jetzt wissen wir, wo wir mit ihm stehen.',
  ],
} as const;

/** Kommentar des Athletiktrainers vor den Messwerten (Z-6): erzählt, wie der Spieler den Sommer verbracht hat */
export function fitnessComment(p: Player, l: Line, age: number, seed: string, planName = ''): string {
  const d = (Math.round(l.after) - Math.round(l.before)) / 10; // wie angezeigt (eine Nachkommastelle)
  const r = new Set(l.reasons);
  const rest = r.has('entspannt');
  const old = age >= (p.position === 'G' ? 33 : 31) || (r.has('alter') && d < 0.2);
  let pool: readonly string[];
  if (r.has('diva') && d < 0.2) pool = F.diva;
  else if ((r.has('unmotiviert') || r.has('form-')) && d < 0.2) pool = F.lazy;
  else if (r.has('neu')) pool = F.newbie;
  else if (rest) pool = d <= (old ? -0.1 : -0.2) ? (old ? F.restOld : F.restDown) : F.restOk;
  else if (d >= 0.3 && r.has('motiviert')) pool = F.motivated;
  else if (d >= 0.3 || (r.has('form+') && d >= 0.1)) pool = F.planGreat;
  else if (d <= (old ? -0.1 : -0.2)) pool = old ? F.planOld : F.planDown;
  else pool = F.planOk;
  return fill(pick([...pool], seed), p, { plan: planName || 'Sommerplan' });
}

/** Gründe der Entwicklung (Z-3) als kurze Schilder; `plan:<id>` = Sommerplan */
const REASON: Record<string, { label: string; tone: 'top' | 'low' | ''; tip: string }> = {
  'noten+': { label: 'starke Noten', tone: 'top', tip: 'Notenschnitt deutlich über dem Ligaschnitt' },
  'noten-': { label: 'schwache Noten', tone: 'low', tip: 'Notenschnitt deutlich unter dem Ligaschnitt' },
  'eiszeit+': { label: 'viel Eiszeit', tone: 'top', tip: 'Wer spielt, entwickelt sich' },
  'eiszeit-': { label: 'wenig Eiszeit', tone: 'low', tip: 'Auf der Tribüne lernt man wenig' },
  trainer: { label: 'gute Trainer', tone: 'top', tip: 'Das Trainerteam bringt die Spieler weiter' },
  mentor: { label: 'Mentor im Team', tone: 'top', tip: 'Ein erfahrener Mentor hilft den Jungen' },
  grenze: { label: 'Liga zu klein', tone: 'low', tip: 'Für seine Liga zu gut – hier kommt er kaum weiter' },
  limit: { label: 'am Limit', tone: '', tip: 'Viel mehr ist bei seinen Anlagen nicht drin' },
  alter: { label: 'Alter', tone: 'low', tip: 'Der Abbau mit dem Alter' },
  sprung: { label: 'Entwicklungssprung', tone: 'top', tip: 'Der Knoten ist geplatzt' },
  spaetzuender: { label: 'Spätzünder', tone: 'top', tip: 'Spät, aber jetzt ist der Knoten geplatzt' },
  motiviert: { label: 'hochmotiviert', tone: 'top', tip: 'Nach dem Exit-Gespräch voll im Saft' },
  unmotiviert: { label: 'lustlos', tone: 'low', tip: 'Das Exit-Gespräch hat ihn eher gebremst' },
  diva: { label: 'Diva verbummelt', tone: 'low', tip: 'Beleidigt in den Urlaub – entsprechend der Sommer' },
  neu: { label: 'Neuzugang', tone: '', tip: 'Kam im Sommer, ohne Exit-Gespräch' },
  entspannt: { label: 'Urlaub ohne Plan', tone: '', tip: 'Hat im Sommer entspannt statt trainiert' },
  'form+': { label: 'Sommer genutzt', tone: 'top', tip: 'Hat den Sommer besonders gut genutzt' },
  'form-': { label: 'Sommer verschenkt', tone: 'low', tip: 'Hat den Sommer schlecht genutzt' },
};

/** Schild zu einem Grund (null = unbekannt) */
export function reasonChip(r: string, planName?: (id: string) => string): { label: string; tone: string; tip: string } | null {
  if (r.startsWith('plan:')) return { label: `Plan: ${planName ? planName(r.slice(5)) : r.slice(5)}`, tone: '', tip: 'Schwerpunkt im Sommerplan' };
  return REASON[r] ?? null;
}

/** Kommentar des Trainers zur Saisonbewertung (Eishockey-Werte nach der Saison) */
export function reviewComment(p: Player, l: Line, age: number, seed: string): string {
  const d = (l.after - l.before) / 10;
  const best = Object.entries(l.attrs).sort((a, b) => b[1] - a[1])[0];
  const worst = Object.entries(l.attrs).sort((a, b) => a[1] - b[1])[0];
  const extra = { best: best && best[1] > 0 ? attrLabel(best[0]) : 'Spiel', worst: worst && worst[1] < 0 ? attrLabel(worst[0]) : 'Spielverständnis' };
  const r = new Set(l.reasons);
  const pool: string[] = [];
  if (l.verdict === 'limit' && d <= 0) pool.push(
    'Starke Saison von {name}. Viel mehr ist bei seinen Anlagen kaum drin – aber das Niveau hält er.',
    '{vorname} hat das Maximum aus sich herausgeholt. So eine Saison wünsche ich mir von jedem.',
  );
  else if (l.verdict === 'limit') pool.push(
    'Was für eine Saison von {name}. Er hat sich über jedes Spiel weiterentwickelt – vor allem bei {best}.',
    '{vorname} hat diese Saison sein Limit verschoben. Die Noten sprechen für sich.',
    'Bei {name} hat man jede Woche gesehen, wie er wächst. So eine Saison bringt einen Spieler weiter.',
  );
  else if (l.verdict === 'flop') pool.push(
    '{name} hat seine Leistung nicht gebracht. Das sieht man auch an den Werten, gerade bei {worst}.',
    'Eine verlorene Saison für {vorname}. Wer nicht liefert, entwickelt sich nicht.',
    'Bei {name} ging diese Saison wenig zusammen. Das muss im Sommer im Kopf anfangen.',
  );
  else if (d >= 0.4) pool.push(
    '{name} hat in der Saison richtig zugelegt, besonders bei {best}.',
    'Gute Saison von {vorname} – man merkt, dass er dazugelernt hat.',
  );
  else if (d >= 0.1) pool.push('{name} hat sich in der Saison Schritt für Schritt verbessert.', 'Kleine Fortschritte bei {vorname}, vor allem bei {best}.');
  else if (d > -0.1) pool.push(...(age >= 29 ? ['{name} hält sein Niveau – in seinem Alter ist das eine Leistung.'] : ['Bei {name} hat sich in der Saison wenig getan.', '{vorname} ist auf der Stelle getreten.']));
  else if (age >= 30 || r.has('alter')) pool.push('Man merkt {name} das Alter an, auch bei {worst}.', '{vorname} hat etwas nachgelassen – das kommt mit den Jahren.');
  else pool.push('{name} hat in der Saison nachgelassen, vor allem bei {worst}.', 'Das war ein Rückschritt von {vorname}. Darüber müssen wir reden.');
  let text = fill(pick(pool, seed), p, extra);
  if (r.has('eiszeit-') && l.verdict !== 'flop') text += ' Mit mehr Eiszeit wäre mehr drin gewesen.';
  else if (r.has('grenze')) text += ' In dieser Liga kommt er aber kaum noch weiter.';
  return text;
}
