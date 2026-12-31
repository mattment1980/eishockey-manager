/**
 * Jugendspieler im ersten Vertragsjahr ersetzen (A-100, Matthias 26.12.2026): Lücken im Kader füllt am 1. August nur der eigene Nachwuchs. Holt der Verein
 * danach einen stärkeren Spieler derselben Gruppe vom Markt, darf einer der Jugendspieler ohne Abfindung gehen – je Neuzugang einer. Für alle Vereine gleich.
 *  - ein Neuzugang trägt das Recht am Vertrag (`frees`), bis es genutzt ist
 *  - ein eigener Jugendspieler (`youthClub`) geht zurück in die U20, solange er jung genug ist (B-67)
 *  - alle anderen verlassen das Spiel; am Markt bleibt nur, wer stark genug ist oder das Potenzial zum Star hat
 *  - die KI ersetzt nur Jugendspieler, die eine Lücke füllen; Talente, die sie bewusst übernommen hat (`youthClub`), behält sie
 */
import type { Club, Player, World } from '@ehm/schema';
import { TALENT_EXIT, YOUTH_FILL } from '../config/k22.ts';
import { addNews, clubOf, compOf, contractedTo, firstYearYouth, group, isHuman, myNews, overall, playerIndex, probe, contractSquadOf, talentStars, updatePlayer } from '../base/index.ts';
import { TEAM_LABEL, backToYouth } from '../academy/index.ts';
import { refreshLineup } from '../market/index.ts';
import { keepsMinimum, mayReleaseAuto } from './squadMinimum.ts';

/** Jugendspieler eines KI-Vereins, die nur eine Lücke füllen: Ihr Platz ist für den Kaderplan offen, solange der Verein noch einkaufen darf */
export function fillers(world: World, club: Club): Player[] {
  if (club.controller.type !== 'ai') return [];
  const comp = compOf(world, club.id);
  if (comp && (comp.finished || world.date > comp.transferDeadline)) return [];
  return contractSquadOf(world, club.id).filter((p) => firstYearYouth(world, p) && !p.youthClub && !p.loan && !p.nextContract);
}

/** Neuzugang dieser Saison, für den `youth` kostenlos gehen darf: der schwächste, der stärker ist */
const replacementFor = (world: World, clubId: string, youth: Player): Player | undefined =>
  contractSquadOf(world, clubId).filter((p) => p.contract!.frees && p.contract!.fromSeason === world.season && group(p.position) === group(youth.position) && overall(p) > overall(youth)).sort((a, b) => overall(a) - overall(b))[0];

/** Bleibt ein ersetzter Jugendspieler am Markt? */
const staysOnMarket = (p: Player): boolean => overall(p) / 10 >= YOUTH_FILL.STAY_FROM || talentStars(p.hidden.potential) >= TALENT_EXIT.KEEP_STARS;

/** Jugendspieler im ersten Vertragsjahr kostenlos gehen lassen; Fehlertext, wenn es nicht geht */
export function replaceYouth(world: World, clubId: string, playerId: string): { world: World; error?: string } {
  const club = clubOf(world, clubId), p = playerIndex(world).get(playerId);
  if (!club || !p || !contractedTo(p, clubId)) return { world, error: 'Nicht möglich.' };
  if (!firstYearYouth(world, p)) return { world, error: 'Das geht nur im ersten Jahr eines Fördervertrags.' };
  if (p.loan || p.nextContract) return { world, error: 'Er ist verliehen oder hat schon für die nächste Saison unterschrieben.' };
  const by = replacementFor(world, clubId, p);
  if (!by) return { world, error: 'Dafür braucht ihr zuerst einen stärkeren Spieler vom Markt auf seiner Position.' };
  if (!keepsMinimum(world, clubId, p)) return { world, error: 'Ohne ihn wäre der Kader nicht mehr spielfähig.' };
  let w = updatePlayer(world, by.id, (x) => ({ ...x, contract: { ...x.contract!, frees: undefined } }));
  const back = p.youthClub === clubId ? backToYouth(w, p) : null;
  w = refreshLineup(back?.world ?? updatePlayer(w, p.id, (x) => ({ ...x, contract: null })), clubId);
  const stays = !back && staysOnMarket(p);
  if (!back && !stays) w = { ...w, players: w.players.filter((x) => x.id !== p.id) };
  probe({ kind: 'youthSwap', club: clubId, option: group(p.position), chosen: true, value: (overall(by) - overall(p)) / 10, ref: p.id, reason: back ? 'zurück in den Nachwuchs' : stays ? 'bleibt am Markt' : 'verlässt das Spiel' });
  if (isHuman(club)) w = addNews(w, [myNews(w.date, `${p.firstName} ${p.lastName} ${back ? `geht zurück in die ${TEAM_LABEL[back.team]}` : 'verlässt euch ohne Abfindung'}: ${by.lastName} übernimmt seinen Platz.`, 'market.league')]);
  return { world: w };
}

/** Täglich: KI-Vereine geben Jugendspieler frei, für die ein Stärkerer da ist, solange die Mindestbesetzung bleibt – der schwächste zuerst */
export function settleYouth(world: World): World {
  let w = world;
  const buyers = new Set(world.players.flatMap((p) => (p.contract?.frees ? [p.contract.clubId] : [])));
  for (const id of buyers) {
    for (const y of fillers(w, clubOf(w, id)!).sort((a, b) => overall(a) - overall(b))) {
      if (mayReleaseAuto(w, id, y)) w = replaceYouth(w, id, y.id).world;
    }
  }
  return w;
}
