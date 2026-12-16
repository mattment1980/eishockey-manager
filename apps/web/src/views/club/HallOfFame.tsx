/**
 * Verein › Stadion & Gelände › Ruhmeshalle (P-23 V15, V16, Entwurf C): Pokalraum, Trikots der Legenden, Bestenlisten.
 * Geführt wird immer; sichtbar je nach Stufe des Vereinsmuseums (`GROUNDS.SHOW_*`). Statuen wählt der Manager (B7).
 */
import type { HallLegend, RecordKind } from '@ehm/schema';
import { GROUNDS, clubTitles, groundsOptions, plotDef, seasonLabel } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { portraitUrl } from '../../portraits.ts';
import { euro } from '../../labels.ts';

const RECORD_TITLE: Record<RecordKind, string> = {
  points: 'Scorer aller Zeiten', goals: 'Torjäger', games: 'Meiste Spiele', pim: 'Bad Guys · Strafminuten', gkWins: 'Torhüter · Siege', gkShutouts: 'Torhüter · Shutouts',
};
const POS: Record<string, string> = { C: 'Stürmer', LW: 'Stürmer', RW: 'Stürmer', LD: 'Verteidiger', RD: 'Verteidiger', G: 'Torhüter' };
const de = (n: number) => n.toLocaleString('de-DE');
const WORDS = ['Keine', 'Eine', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf'];

function Locked({ level, what }: { level: number; what: string }) {
  return <p className="muted small hf-locked">{what} – freigeschaltet mit dem Vereinsmuseum Stufe {level} ({plotDef('museum').steps[level - 1].name}).</p>;
}

function Jersey({ l }: { l: HallLegend }) {
  const { club, buildStatue } = useStore();
  const g = club!.grounds;
  const has = g?.statues.some((s) => s.legendId === l.playerId);
  const building = g?.builds.some((b) => b.key === `statue:${l.playerId}`);
  const opt = groundsOptions(club!).find((o) => o.key === `statue:${l.playerId}`);
  const stats = l.position === 'G' ? `${de(l.gp)} Spiele · ${de(l.w)} Siege · ${de(l.so)} Shutouts` : `${de(l.gp)} Spiele · ${de(l.g)} Tore · ${de(l.a)} Vorlagen`;
  return (
    <article className="hf-jersey card">
      <div className="hf-shirt" style={{ ['--club' as string]: club!.colors.primary }}><span>{l.number ?? ''}</span></div>
      <h3>{l.firstName} {l.lastName}</h3>
      <div className="muted small">{POS[l.position]} · {l.from}–{l.to + 1} · {l.seasons} Saisons</div>
      <div className="small">{stats}</div>
      <img className="hf-portrait" alt="" src={portraitUrl({ id: l.playerId, nationalities: l.nationalities, birthDate: l.birthDate, face: l.face ?? undefined }, `${l.to + 1}-04-01`)} />
      {has ? <div className="hf-statue">Statue steht</div>
        : building ? <div className="hf-statue">Statue im Bau</div>
        : opt ? <button className="btn gr-act" disabled={!!opt.blocked} data-tip={opt.blocked ?? `Bauzeit ${opt.months} Monate`} onClick={() => buildStatue(l.playerId)}>Statue errichten · {euro(opt.price)}</button> : null}
      {opt?.blocked && !has && !building && <div className="muted small">{opt.blocked}</div>}
    </article>
  );
}

export function HallOfFameView() {
  const { world, club } = useStore();
  if (!club) return null;
  const museum = club.grounds?.plots.museum?.level ?? 0;
  const titles = clubTitles(world, club.id);
  const hall = club.hall;
  return (
    <div className="stack">
      <section className="hf-trophies" data-tour="hf-trophies">
        <div>
          <div className="muted gr-kicker">Pokalraum</div>
          <div className="gr-title">{titles.length === 1 ? 'Eine Meisterschaft' : `${WORDS[titles.length] ?? de(titles.length)} Meisterschaften`}</div>
          <div className="muted small">Jeder Titel bringt einen Pokal in den Pokalraum. Er kostet nichts.</div>
        </div>
        {museum < GROUNDS.SHOW_TROPHIES ? <Locked level={GROUNDS.SHOW_TROPHIES} what="Der Pokalraum" /> : (
          <div className="hf-cups">
            {titles.map((t) => (
              <div key={t.season} className="hf-cup">
                <svg viewBox="0 0 48 56" width="56" height="64" aria-hidden="true"><path d="M12 4h24v14a12 12 0 0 1-24 0z" /><path d="M12 8H4c0 8 3 12 9 13M36 8h8c0 8-3 12-9 13M24 30v10M14 50h20M17 40h14v10H17z" /></svg>
                <span className="hf-year">{seasonLabel(t.season)}</span><span className="muted small">{t.league}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="row-between"><h3 className="hf-h">Trikots unter dem Hallendach</h3><span className="muted small">Aufgenommen wird, wer aufgehört und mehr als {GROUNDS.LEGEND_SEASONS} Saisons für den Verein gespielt hat.</span></div>
      {museum < GROUNDS.SHOW_JERSEYS ? <Locked level={GROUNDS.SHOW_JERSEYS} what="Die Trikotgalerie" />
        : !hall?.legends.length ? <p className="muted small">Noch keine Legende. Wer über viele Jahre für den Verein spielt, hängt hier nach seinem Karriereende.</p>
        : <div className="hf-jerseys" data-tour="hf-jerseys">{hall.legends.map((l) => <Jersey key={l.playerId} l={l} />)}</div>}

      <h3 className="hf-h">Bestenlisten des Vereins</h3>
      {museum < GROUNDS.SHOW_RECORDS ? <Locked level={GROUNDS.SHOW_RECORDS} what="Die Bestenlisten" /> : (
        <div className="hf-records" data-tour="hf-records">
          {(Object.keys(RECORD_TITLE) as RecordKind[]).map((k) => {
            const list = (hall?.records[k] ?? []).slice(0, GROUNDS.RECORDS_SHOW);
            return (
              <section key={k} className="card">
                <h3>{RECORD_TITLE[k]}</h3>
                {list.length ? <ol className="hf-list">{list.map((r, i) => <li key={r.playerId}><span className="hf-rank">{i + 1}</span><span className="gr-name">{r.name}</span><span className="hf-val">{de(r.value)}</span></li>)}</ol>
                  : <p className="muted small">Noch keine Einträge.</p>}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
