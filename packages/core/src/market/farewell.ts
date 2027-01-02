/**
 * Abschied trotz Vertrag (B-72, Matthias 02.01.2027): Zur Saisonbilanz sagt ein Spieler seinem Verein, dass er nach dieser Saison aufhört oder über die
 * Ausstiegsklausel in eine stärkere Liga geht. Bis zum 31. Juli gehört er dem Verein, für die neue Saison ist er weg (`leavesAfter`): Platz, Gehalt und Lizenz
 * sind frei, ein schon unterschriebener Vertrag verfällt. Vereinslose entscheiden weiter erst am 1. August (`data/transition.ts`).
 */
import type { Player, World } from '@ehm/schema';
import { LEAVE } from '../config/talents.ts';
import { addNews, ageOn, clubOf, hash01, humanClubIds, myNews, nextSeasonContract, overall, talentsOn, toDisplay } from '../base/index.ts';
import { marketNews } from './offers.ts';

/** Was entscheidet der Spieler? Einmal je Saison gezogen; wer bleibt, bleibt für die ganze neue Saison */
function decision(world: World, p: Player): 'retire' | 'abroad' | null {
  if (!p.contract || p.youth) return null;
  const age = ageOn(p.birthDate, `${world.season + 1}-08-01`), draw = (k: string) => hash01(`${k}:${world.seed}:${p.id}:${world.season}`);
  if (age >= LEAVE.LAST_AGE || (age >= LEAVE.RETIRE_FROM && draw('karriereende') < LEAVE.RETIRE_CHANCE)) return 'retire';
  const runs = p.contract.clauses.exit && p.contract.untilSeason > world.season && !p.nextContract && nextSeasonContract(world, p);
  return runs && toDisplay(overall(p)) >= LEAVE.ABROAD_FROM && draw('ausstieg') < LEAVE.ABROAD_CHANCE ? 'abroad' : null;
}

export function announceFarewells(world: World): World {
  if (!talentsOn('LEAVE')) return world;
  const why = new Map(world.players.flatMap((p) => { const d = decision(world, p); return d ? [[p.id, d] as const] : []; }));
  if (!why.size) return world;
  const finals = Object.fromEntries(Object.entries(world.market.finals).filter(([id]) => !why.has(id)));
  const offers = world.market.offers.map((o) => (o.status === 'open' && why.has(o.playerId) ? { ...o, status: 'withdrawn' as const } : o));
  let w: World = {
    ...world, market: { ...world.market, finals, offers },
    players: world.players.map((p) => (why.has(p.id) ? { ...p, nextContract: null, leaving: { season: world.season, why: why.get(p.id)! } } : p)),
  };
  const human = humanClubIds(world);
  for (const p of world.players) {
    const d = why.get(p.id);
    if (!d) continue;
    const name = `${p.firstName} ${p.lastName}`, own = human.has(p.contract!.clubId), lost = p.nextContract && human.has(p.nextContract.clubId);
    if (own || lost) {
      const text = d === 'retire' ? `${name} teilt mit, dass er seine Karriere nach dieser Saison beendet.` : `${name} zieht die Ausstiegsklausel und wechselt im Sommer in eine stärkere Liga.`;
      w = addNews(w, myNews(world.date, `${text} ${p.nextContract ? 'Der Vertrag für die neue Saison verfällt.' : 'Sein Platz im Kader ist für die neue Saison frei.'}`, 'market.leave'));
    } else if (d === 'abroad') w = { ...w, market: marketNews(w.market, { date: world.date, kind: 'info', mine: false, topic: 'market.league', text: `${name} zieht die Ausstiegsklausel und verlässt ${clubOf(world, p.contract!.clubId)?.name ?? 'seinen Verein'} im Sommer in eine stärkere Liga.` }) };
  }
  return w;
}
