import { useState } from 'react';
import { loadDaySpeed, saveDaySpeed, type DaySpeed } from '../store/persistence.ts';

const LABEL: Record<DaySpeed, string> = { off: 'Aus', normal: 'Normal', fast: 'Schnell' };

/** Einstellung: Tempo der Tages-Animation im Wochenstreifen (Z-1) */
export function DaySpeedCard() {
  const [v, setV] = useState<DaySpeed>(loadDaySpeed());
  const pick = (x: DaySpeed) => { saveDaySpeed(x); setV(x); };
  return (
    <section className="card">
      <h3>Zeitablauf</h3>
      <p className="muted small">Beim Weiterklicken wandert die Markierung Tag für Tag durch den Wochenstreifen. Lange Sprünge laufen schneller; ein Klick oder eine Taste überspringt die Animation. „Bewegung reduzieren“ des Systems schaltet sie ab.</p>
      <div className="segmented small-seg">
        {(['off', 'normal', 'fast'] as DaySpeed[]).map((x) => <button key={x} className={v === x ? 'on' : ''} onClick={() => pick(x)}>{LABEL[x]}</button>)}
      </div>
    </section>
  );
}
