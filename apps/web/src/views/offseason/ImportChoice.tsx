import { importSurplus, overall, toDisplay, summerOf } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName } from '../../ui.tsx';
import { NATION_LABEL } from '../../labels.ts';

/**
 * Nach dem Auf-/Abstieg: Die neue Liga hat weniger Ausländerlizenzen als Ausländer im Kader.
 * Der Manager wählt, wer geht; wählt er zu wenige, gehen beim Saisonwechsel die schwächsten.
 */
export function ImportChoice() {
  const { world, club, byId, toggleImportRelease } = useStore();
  if (!club || !world.offseason) return null;
  const sx = importSurplus(world, club.id);
  if (sx.surplus <= 0) return null;
  const chosen = summerOf(world, club?.id).importRelease.filter((id) => sx.imports.includes(id));
  const list = sx.imports.map((id) => byId.get(id)!).filter(Boolean).sort((a, b) => overall(b) - overall(a));
  return (
    <section data-tour="so-imports" className="card">
      <h3>Ausländerlizenzen in der {sx.league.name}</h3>
      <p className="small">
        Nächste Saison stehen dir nur <b>{sx.limit}</b> Lizenzen zur Verfügung, im Kader stehen <b>{sx.imports.length}</b> Ausländer.
        Wähle <b>{sx.surplus}</b>, die gehen müssen – sie werden zum Saisonwechsel freigestellt. {chosen.length < sx.surplus ? `Ohne Auswahl gehen die schwächsten (${sx.surplus - chosen.length} fehlen noch).` : 'Auswahl vollständig.'}
      </p>
      <ul className="roster">
        {list.map((p) => {
          const on = chosen.includes(p.id);
          return (
            <li key={p.id} className={on ? 'locked' : ''}>
              <span className={`pos pos-${p.position}`}>{p.position}</span>
              <div className="roster-main">
                <strong><PlayerName p={p} /></strong>
                <small className="muted">{NATION_LABEL[p.nationalities[0]] ?? p.nationalities[0]} · Stärke {toDisplay(overall(p)).toFixed(1)}</small>
              </div>
              <button className={`btn small ${on ? 'primary' : ''}`} onClick={() => toggleImportRelease(p.id)} disabled={!on && chosen.length >= sx.surplus}>
                {on ? 'geht ✓' : 'abgeben'}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
