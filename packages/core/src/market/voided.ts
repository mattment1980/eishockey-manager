/**
 * Verfallene Vorverträge (A-113): Steht der Abstieg fest, enden Vorverträge, die nur für die alte Liga galten oder eine Abstiegsklausel haben. Der
 * Spieler ist sofort wieder auf dem Markt, auch für den Absteiger – wie einer, dessen laufender Vertrag durch den Abstieg endet. Eine schon gebuchte
 * Ausbildungsentschädigung bleibt bezahlt und wird beim nächsten Verein nicht noch einmal fällig.
 */
import type { World } from '@ehm/schema';
import { addNews, contractedTo, humanClubIds, myNews, nextSeasonContract } from '../base/index.ts';

export function dropVoided(world: World): World {
  const gone = world.players.filter((p) => p.nextContract && !nextSeasonContract(world, p));
  if (!gone.length) return world;
  const ids = new Set(gone.map((p) => p.id));
  const w: World = { ...world, players: world.players.map((p) => (ids.has(p.id) ? { ...p, nextContract: null } : p)) };
  const names = (clubId: string, own: boolean) => gone.filter((p) => p.nextContract!.clubId === clubId && contractedTo(p, clubId) === own).map((p) => `${p.firstName} ${p.lastName}`);
  return addNews(w, [...humanClubIds(world)].flatMap((id) => {
    const parts = [['Zugänge', names(id, false)], ['Verlängerungen', names(id, true)]].filter(([, x]) => x.length).map(([k, x]) => `${k}: ${(x as string[]).join(', ')}`);
    return parts.length ? [myNews(world.date, `Durch den Ligawechsel sind Verträge für die neue Saison verfallen, sie galten nur für die alte Liga. ${parts.join('. ')}. Die Spieler sind wieder auf dem Markt, ihr könnt neu verhandeln.`, 'market.decision')] : [];
  }));
}
