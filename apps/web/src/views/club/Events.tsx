import { useState } from 'react';
import type { Player } from '@ehm/schema';
import { CONFIG, addDays, mondayOf, moneyScale, p12On, randomDef, TERMINE, terminActive, openSponsorTermine, openTerminDeals, eventCtx, terminBlocked, pendingCtx, wear, MOOD_LABEL, SPONSOR_LABEL, formatDate, type EventCategory, type TerminDef } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName } from '../../ui.tsx';
import { euro } from '../../labels.ts';
import { Scene } from '../../components/Scene.tsx';
import { SponsorPick } from '../../components/SponsorPick.tsx';
import { eventImage, logImage } from '../../images.ts';

const CAT_LABEL: Record<EventCategory, string> = { team: 'Mannschaft', economy: 'Wirtschaft', fans: 'Fans' };
const CAT_ORDER: EventCategory[] = ['team', 'economy', 'fans'];

/**
 * Termin für einen Tag der geplanten Woche auswählen (Klick auf den Tag im Wochenstreifen).
 * `start` = Montag der geplanten Woche, `day` = gewählter Tag, `costs` = ersetzt er dort eine Trainingseinheit.
 */
export function TerminPicker({ start, day, costs, onDone }: { start: string; day: string; costs: boolean; onDone: () => void }) {
  const { world, club, players, setTermine } = useStore();
  const [cat, setCat] = useState<EventCategory>('team');
  if (!club) return null;
  const plan = club.events.plan;
  const ctx = eventCtx(world, club.id, start);
  const add = (def: TerminDef, extra: { option?: string; subject?: string } = {}) => {
    const sponsor = def.sponsorTermin ? openTerminDeals(club, world.season)[0]?.id : undefined;
    setTermine([...plan, { id: def.id, day, ...extra, ...(sponsor ? { sponsor } : {}) }]);
    onDone();
  };
  return (
    <div className="termin-picker">
      <h3>Termin am {formatDate(day)}</h3>
      <p className="muted small">{costs ? 'Ersetzt die Trainingseinheit an diesem Tag.' : 'Trainingsfreier Tag (Vortag eines Spiels) – es fällt kein Training weg.'}</p>
      {openSponsorTermine(club, world.season) > 0 && <p className="small">Sponsoren warten noch auf <b>{openSponsorTermine(club, world.season)} Pflichttermine</b> in dieser Saison – der „Business-Spieltag“ und der Termin „Werbedreh“ zählen dafür.</p>}
      <div className="segmented small-seg">
        {CAT_ORDER.map((c) => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{CAT_LABEL[c]}</button>)}
      </div>
      {p12On() && cat === 'team' && <AdviceBox />}
      <ul className="termin-list">
        {TERMINE.filter((t) => t.category === cat && terminActive(t)).map((t) => {
          const blocked = plan.some((p) => p.id === t.id) ? 'schon geplant' : terminBlocked(t, ctx);
          const k = wear(ctx, t.id);
          return (
            <li key={t.id} className={blocked ? 'blocked' : ''}>
              <Scene img={eventImage(t.id)} className="thumb" />
              <div>
                <b>{t.label}</b>{t.cost ? <span className="muted small"> · {euro(Math.round((t.cost * (p12On() ? moneyScale(club) : 1)) / 500) * 500)}</span> : null}
                {k < 1 && !blocked && <span className="tag" data-tip="Kürzlich schon gemacht – die Wirkung ist geringer">abgenutzt</span>}
                <div className="small"><span className="pro">+ {t.pros}</span></div>
                <div className="small"><span className="con">− {t.cons}</span></div>
                {blocked && <div className="small muted">{blocked}</div>}
              </div>
              <TerminAdd def={t} disabled={!!blocked} players={players} onAdd={(x) => add(t, x)} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** P-12 b5a/b7: Rat des Psychologen (ohne ihn: Co-Trainer) – einmal pro Woche, Antwort als Meldung, hier die letzte */
function AdviceBox() {
  const { world, club, askPsychologist } = useStore();
  if (!club) return null;
  const psy = world.staff.some((s) => s.role === 'psychologist' && s.contract?.clubId === club.id);
  const asked = club.events.done.some((d) => d.id === 'psyRat' && d.date >= mondayOf(world.date));
  const last = world.market.news.find((n) => n.mine && /^(Psychologe|Co-Trainer) [^:]+: „/.test(n.text));
  return (
    <div className="advice-box">
      <div className="row-between">
        <b>{psy ? 'Psychologe' : 'Co-Trainer'} fragen</b>
        <button className="btn small" disabled={asked} onClick={() => askPsychologist()} data-tip={psy ? 'Er schätzt ein, welche Maßnahme gerade hilft – je besser er ist, desto treffender.' : 'Ohne Psychologen gibt der Co-Trainer eine Einschätzung – weniger treffsicher.'}>{asked ? 'diese Woche gefragt' : 'Um Rat fragen'}</button>
      </div>
      {last && <p className="small muted">{last.text}</p>}
    </div>
  );
}

/** Ein geplanter Termin im Tageskasten: Name, ggf. Sponsor, Entfernen */
export function TerminChip({ index }: { index: number }) {
  const { club, players, setTermine } = useStore();
  if (!club) return null;
  const plan = club.events.plan;
  const e = plan[index];
  if (!e) return null;
  const def = TERMINE.find((t) => t.id === e.id);
  const subj = e.subject ? players.find((p) => p.id === e.subject) : undefined;
  const opt = e.option ? def?.options?.find((o) => o.id === e.option)?.label : undefined;
  return (
    <span className={`termin-chip cat-${def?.category}`} onClick={(ev) => ev.stopPropagation()}>
      <span className="tag termin" data-tip={[CAT_LABEL[def?.category ?? 'team'], opt, subj ? `mit ${subj.firstName} ${subj.lastName}` : ''].filter(Boolean).join(' · ')}>{def?.label ?? e.id}</span>
      {def?.sponsorTermin && <SponsorPick className="select small-select" value={e.sponsor} onChange={(d) => setTermine(plan.map((x, j) => (j === index ? { ...x, sponsor: d } : x)))} />}
      <button className="termin-x" onClick={() => setTermine(plan.filter((_, j) => j !== index))} aria-label="Termin entfernen" data-tip="Termin entfernen">✕</button>
    </span>
  );
}

function TerminAdd({ def, disabled, players, onAdd }: { def: TerminDef; disabled: boolean; players: Player[]; onAdd: (x: { option?: string; subject?: string }) => void }) {
  const { world, club } = useStore();
  if (disabled) return null;
  if (def.options) return <div className="btn-row">{def.options.map((o) => <button key={o.id} className="btn small primary" onClick={() => onAdd({ option: o.id })}>{o.label}</button>)}</div>;
  if (def.subject && club) {
    const ctx = eventCtx(world, club.id, world.date);
    const cands = players.filter((p) => def.subject!(p, ctx)).sort((a, b) => a.condition.morale - b.condition.morale);
    return (
      <select className="select" value="" onChange={(e) => e.target.value && onAdd({ subject: e.target.value })} aria-label="Spieler wählen">
        <option value="">Spieler wählen …</option>
        {cands.map((p) => <option key={p.id} value={p.id}>{p.lastName}, {p.firstName} (Moral {Math.round(p.condition.morale)})</option>)}
      </select>
    );
  }
  return <button className="btn small primary" onClick={() => onAdd({})}>Planen</button>;
}

/** Offenes Zufallsereignis mit Antwortmöglichkeiten */
export function PendingEventCard() {
  const { world, club, decideEvent } = useStore();
  if (!club) return null;
  const pc = pendingCtx(world, club.id);
  if (!pc) return null;
  const { def, ctx } = pc;
  return (
    <section className="card event-card">
      {/* schwere Ereignisse zeigen Menschen im oberen Bilddrittel */}
      <Scene img={eventImage(def.id)} className="card-scene tall" pos={def.grade === 'severe' ? 'center 15%' : undefined} />
      <div className="muted small">{CAT_LABEL[def.category]} · Entscheidung gefragt – wähle eine Antwort, danach geht es mit den Spielen weiter</div>
      <h3>{def.title(ctx)}</h3>
      <p>{def.text(ctx)}</p>
      {(ctx.subject || ctx.subject2) && (
        <p className="small">Betroffen: {[ctx.subject, ctx.subject2].filter(Boolean).map((p, i) => <span key={p!.id}>{i > 0 && ', '}<PlayerName p={p!} /></span>)}</p>
      )}
      <div className="event-options">
        {def.options.map((o) => (
          <button key={o.id} className="btn event-option" onClick={() => decideEvent(o.id)}>
            <b>{o.label}</b>
            <span className="small muted">{o.hint}</span>
            <span className="event-pick">Wählen ›</span>
          </button>
        ))}
      </div>
      <p className="muted small">Ohne Entscheidung wählt der Co-Trainer: „{def.options.find((o) => o.id === def.fallback)?.label}“.</p>
    </section>
  );
}

/** P-12 b5c Pressekonferenz: offene Fragen mit Antworten; was offen bleibt, beantwortet nach Frist der Co-Trainer */
export function PressCard() {
  const { world, club, answerPk } = useStore();
  const press = club?.events.press;
  if (!club || !press) return null;
  const open = press.questions.filter((q) => !press.answered.includes(q.id));
  if (!open.length) return null;
  const until = addDays(press.date, CONFIG.EVT.PRESS.SPOKES_DAYS);
  return (
    <section className="card event-card press-card">
      <Scene img="media/pressekonferenz" className="card-scene" />
      <div className="muted small">Pressekonferenz · {open.length === press.questions.length ? 'drei Fragen warten' : `noch ${open.length === 1 ? 'eine Frage' : `${open.length} Fragen`}`} – bis {formatDate(until)}, danach antwortet der Co-Trainer</div>
      {open.map((q) => {
        const def = randomDef(q.id);
        if (!def) return null;
        const subject = q.subjects[0] ? world.players.find((p) => p.id === q.subjects[0]) : undefined;
        const ctx = { ...eventCtx(world, club.id, world.date), ...(subject && { subject }) };
        return (
          <div key={q.id} className="press-q">
            <h3>{def.text(ctx)}</h3>
            <div className="event-options">
              {def.options.map((o) => (
                <button key={o.id} className="btn event-option" onClick={() => answerPk(q.id, o.id)}>
                  <b>{o.label}</b>
                  <span className="small muted">{o.hint}</span>
                  <span className="event-pick">Antworten ›</span>
                </button>
              ))}
            </div>
          </div>
        );
      })}
      <p className="muted small">Antworten wirken auf Vorstand, Fans, Kabine und manchmal auf Zusagen, an denen du gemessen wirst. Ein besserer Presseraum verstärkt die Wirkung.</p>
    </section>
  );
}

/** Die letzten Termine und Ereignisse */
export function EventLogCard({ max = 5 }: { max?: number }) {
  const { club } = useStore();
  if (!club || !club.events.log.length) return null;
  return (
    <section className="card">
      <h3>Vereinsleben</h3>
      <ul className="event-log">
        {club.events.log.slice(0, max).map((e, i) => (
          <li key={i} className={`tone-${e.tone}`}>
            <Scene img={logImage(e.defId)} className="thumb" />
            <span className="muted small">{formatDate(e.date)}</span>
            <span><b>{e.title}</b> – {e.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Fanstimmung und Sponsorenzufriedenheit als Kennzahlen */
export function MoodKpis() {
  const { club } = useStore();
  if (!club) return null;
  const { fans, sponsors } = club.mood;
  return (
    <>
      <div className="kpi" data-tip="Fanstimmung (0–100): wirkt auf die Zuschauerzahl. Fans urteilen gegen die Erwartung und messen dich später in der Saison am Saisonziel. Fan-Aktionen helfen."><span>Fans</span><strong>{MOOD_LABEL(fans)} ({Math.round(fans)})</strong></div>
      <div className="kpi" data-tip="Sponsorenzufriedenheit (0–100): wirkt auf die Sponsoreneinnahmen (bis ±8 %). Folgt der Fanstimmung, steigt mit Sponsorenterminen."><span>Sponsoren</span><strong>{SPONSOR_LABEL(sponsors)} ({Math.round(sponsors)})</strong></div>
    </>
  );
}
