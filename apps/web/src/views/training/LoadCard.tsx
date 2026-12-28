import { useState } from 'react';
import type { LoadPhase, LoadPlanEntry, ShortCamp } from '@ehm/schema';
import { LOAD_PHASES } from '@ehm/schema';
import {
  CONFIG, LOAD_PHASE_LABEL, SHORT_CAMPS, addDays, diagnosticsCost, diagnosticsLevel, formatDate, loadPlanView, nextShortCampSlot,
  rotationOf, shortCampCost,
} from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName } from '../../ui.tsx';
import { euro } from '../../labels.ts';
import { LoadIcon } from '../../components/Load.tsx';

const PHASE_TIP: Record<LoadPhase, string> = {
  build: 'Aufbau: viel hartes Training. Die Kondition steigt, die Frische leidet – gut in der Vorbereitung und in Pausen.',
  hold: 'Halten: die normale Mischung für den Saisonalltag.',
  peak: 'Zuspitzen: wenig Umfang. Die Mannschaft wird frischer, die Kondition hält ein paar Wochen und sinkt dann.',
  recover: 'Erholen: fast nur Regeneration. Viel Frische, die Kondition sinkt.',
};

/**
 * Belastung (P-25): alles zur Steuerung über die Saison auf einer Karte, ohne weitere Fenster –
 * Saisonleiste der Phasen, Rotation, Leistungsdiagnostik und Kurz-Trainingslager.
 */
export function LoadCard() {
  const { world, club, byId, setLoadPlan, resetLoadPlanToCoach, setBrake, setRotationRule, setDiagnostics, bookShortCamp, cancelShortCamp } = useStore();
  const [pick, setPick] = useState<string | null>(null);
  const [camp, setCamp] = useState<{ kind: ShortCamp['kind']; days: number }>({ kind: 'regen', days: 3 });
  if (!club?.matchplan) return null;
  const view = loadPlanView(world, club);
  const rule = rotationOf(club);
  const level = diagnosticsLevel(club);
  const now = view.weeks.find((w) => w.current);
  const picked = view.weeks.find((w) => w.start === pick);

  /** Phase ab der gewählten Woche setzen – sie gilt bis zur nächsten Grenze des bisherigen Plans */
  const setFrom = (start: string, phase: LoadPhase) => {
    const planned = view.weeks.map((w) => (w.braked ? w.braked.from : w.phase));
    const i = view.weeks.findIndex((w) => w.start === start);
    if (i < 0) return;
    let j = i + 1;
    while (j < planned.length && planned[j] === planned[j - 1]) j++;
    for (let k = i; k < j; k++) planned[k] = phase;
    const entries: LoadPlanEntry[] = [];
    planned.forEach((ph, k) => { if (k === 0 || ph !== planned[k - 1]) entries.push({ from: view.weeks[k].start, phase: ph }); });
    setLoadPlan(entries);
    setPick(null);
  };

  const outlook = club.training.week?.outlook ?? {};
  const tired = Object.entries(outlook).filter(([, v]) => v < CONFIG.STATE.FLAG_FRESH_LOW).sort((a, b) => a[1] - b[1]).slice(0, 6);
  const slot = nextShortCampSlot(world, club.id);
  const camps = (club.shortCamps ?? []).filter((c) => c.season === world.season);
  const S = CONFIG.LOAD.SHORT_CAMP;

  return (
    <section className="card loadcard" data-tour="tr-load">
      <div className="row-between">
        <h3>Belastung <span className="muted small">über die Saison</span></h3>
        {view.byCoach
          ? <span className="muted small">Plan des Co-Trainers</span>
          : <button className="btn small" onClick={resetLoadPlanToCoach} data-tip="Deinen Plan verwerfen und wieder den Vorschlag des Co-Trainers nehmen">Vorschlag des Co-Trainers übernehmen</button>}
      </div>

      <div className="loadstrip" role="list" aria-label="Saisonleiste der Belastungsphasen">
        {view.weeks.map((w) => (
          <button key={w.start} role="listitem" className={`loadweek ph-${w.phase}${w.current ? ' now' : ''}${w.past ? ' past' : ''}${w.braked ? ' braked' : ''}${pick === w.start ? ' on' : ''}`}
            disabled={w.past} onClick={() => setPick(pick === w.start ? null : w.start)}
            data-tip={`Woche ab ${formatDate(w.start, true)} · ${LOAD_PHASE_LABEL[w.phase]}${w.braked ? ` (vom Co-Trainer gebremst, geplant war ${LOAD_PHASE_LABEL[w.braked.from]})` : ''} · ${w.games === 0 ? 'spielfrei' : w.games === 1 ? '1 Spiel' : `${w.games} Spiele`}`}>
            <i>{'•'.repeat(Math.min(3, w.games))}</i>
          </button>
        ))}
      </div>
      <div className="loadlegend small muted">
        {LOAD_PHASES.map((ph) => <span key={ph} className={`ph-${ph}`} data-tip={PHASE_TIP[ph]}><LoadIcon name={`phase-${ph}`} mono={LOAD_PHASE_LABEL[ph][0]} /> {LOAD_PHASE_LABEL[ph]}</span>)}
        <span>• je Spiel</span>
        <span className="braked-key">gestreift = gebremst</span>
      </div>

      {picked ? (
        <div className="loadpick">
          <span className="small">Ab der Woche vom {formatDate(picked.start, true)}:</span>
          <span className="segmented small-seg">
            {LOAD_PHASES.map((ph) => <button key={ph} className={picked.phase === ph ? 'on' : ''} onClick={() => setFrom(picked.start, ph)} data-tip={PHASE_TIP[ph]}>{LOAD_PHASE_LABEL[ph]}</button>)}
          </span>
        </div>
      ) : <p className="muted small">Woche antippen, um ab dort eine andere Phase zu setzen. Die Phase bestimmt, wie hart der Co-Trainer trainieren lässt – die Schwerpunkte wählst du weiter im Wochenplan.</p>}

      {now?.braked && (
        <p className="small loadbrake"><LoadIcon name="gebremst" mono="!" /> Der Co-Trainer bremst diese Woche: <b>{LOAD_PHASE_LABEL[now.braked.to]}</b> statt {LOAD_PHASE_LABEL[now.braked.from]} – die Aufgestellten wären vor dem nächsten Spiel zu müde.</p>
      )}
      {!now?.braked && club.training.brakeOff && now && club.training.brakeOff >= now.start && (
        <p className="small muted">Bremse für die Woche ab {formatDate(club.training.brakeOff, true)} zurückgenommen. <button className="link" onClick={() => setBrake(club.training.brakeOff!, false)}>wieder zulassen</button></p>
      )}

      <div className="loadgrid">
        <div>
          <h4><LoadIcon name="rotation" mono="R" /> Rotation</h4>
          <label className="check small" data-tip="Der Co-Trainer schont müde Spieler von selbst – aber nur, wenn der Ersatz fast gleich stark ist. Ohne Häkchen wirken nur die Stufen, die du in der Aufstellung setzt.">
            <input type="checkbox" checked={rule.auto} onChange={(e) => setRotationRule({ auto: e.target.checked })} /> Co-Trainer rotiert von selbst
          </label>
          <label className="loadrange small">dosiert unter <b>{rule.dose} %</b> Frische
            <input type="range" min={CONFIG.LOAD.ROTATION_MIN} max={CONFIG.LOAD.ROTATION_MAX} value={rule.dose} disabled={!rule.auto} onChange={(e) => setRotationRule({ dose: Number(e.target.value), rest: Math.min(rule.rest, Number(e.target.value)) })} />
          </label>
          <label className="loadrange small">Pause unter <b>{rule.rest} %</b> Frische
            <input type="range" min={CONFIG.LOAD.ROTATION_MIN} max={rule.dose} value={rule.rest} disabled={!rule.auto} onChange={(e) => setRotationRule({ rest: Number(e.target.value) })} />
          </label>
        </div>

        <div>
          <h4><LoadIcon name="diagnostik" mono="D" /> Leistungsdiagnostik</h4>
          <span className="segmented small-seg" data-tip="Mit Diagnostik sieht das Trainerteam, wie frisch die Spieler in den nächsten Wochen sein werden – und bremst oder rotiert rechtzeitig. Der Preis gilt je Saison und wird monatlich gebucht.">
            {[0, 1, 2, 3].map((l) => <button key={l} className={level === l ? 'on' : ''} onClick={() => setDiagnostics(l)}>{l === 0 ? 'keine' : `${l} Wo.`}</button>)}
          </span>
          <p className="small muted">{level === 0 ? 'Ohne Diagnostik reicht der Blick bis zum Ende der Woche.' : `Vorausschau ${level} ${level === 1 ? 'Woche' : 'Wochen'} · ${euro(diagnosticsCost(level))} je Saison`}</p>
          {level > 0 && (!club.training.week?.outlook
            ? <p className="small muted">Die Vorausschau liegt mit dem Start der nächsten Trainingswoche vor.</p>
            : tired.length === 0
            ? <p className="small">Vorausschau: niemand wird vor einem Spiel müde.</p>
            : <ul className="plain small loadoutlook">{tired.map(([id, v]) => { const p = byId.get(id); return p ? <li key={id} className={v < CONFIG.LOAD.FRESH_RED ? 'red' : ''}><PlayerName p={p} /> <span>{Math.round(v)} %</span></li> : null; })}</ul>)}
        </div>

        <div>
          <h4><LoadIcon name="kurzlager" mono="L" /> Kurz-Trainingslager</h4>
          {camps.map((c) => (
            <p key={c.start} className="small">{SHORT_CAMPS.find((x) => x.id === c.kind)?.label} · {formatDate(c.start, true)}, {c.days} Tage {c.done ? <span className="muted">· gelaufen</span> : <button className="link" onClick={() => cancelShortCamp(c.start)}>absagen</button>}</p>
          ))}
          {camps.length >= S.PER_SEASON ? <p className="small muted">Beide Lager dieser Saison sind vergeben.</p>
            : !slot ? <p className="small muted">In den nächsten Wochen gibt es keine {S.FREE_DAYS} spielfreien Tage am Stück.</p> : (
              <>
                <p className="small">Nächste spielfreie Tage ab <b>{formatDate(slot.start, true)}</b></p>
                <div className="loadcamp">
                  <select className="select" value={camp.kind} onChange={(e) => setCamp({ ...camp, kind: e.target.value as ShortCamp['kind'] })} aria-label="Art des Lagers">
                    {SHORT_CAMPS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                  <select className="select" value={Math.min(camp.days, slot.maxDays)} onChange={(e) => setCamp({ ...camp, days: Number(e.target.value) })} aria-label="Dauer">
                    {Array.from({ length: slot.maxDays - S.MIN_DAYS + 1 }, (_, i) => S.MIN_DAYS + i).map((d) => <option key={d} value={d}>{d} Tage</option>)}
                  </select>
                  <button className="btn primary lc-book" onClick={() => bookShortCamp(camp.kind, slot.start, Math.min(camp.days, slot.maxDays))}>Buchen · {euro(shortCampCost(Math.min(camp.days, slot.maxDays), club))}</button>
                </div>
                <p className="small muted">{SHORT_CAMPS.find((c) => c.id === camp.kind)?.text} Bis {formatDate(addDays(slot.start, Math.min(camp.days, slot.maxDays) - 1), true)}.</p>
              </>
            )}
        </div>
      </div>
    </section>
  );
}
