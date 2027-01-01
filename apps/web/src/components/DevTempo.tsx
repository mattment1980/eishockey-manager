import type { DevFactors } from '@ehm/core';

/** Einflüsse in Worten (T-12: keine Formeln in der Oberfläche) */
const drivers = (f: DevFactors, up: boolean) => ([['Talent', f.talent], ['Eiszeit', f.playtime], ['Trainer', f.coach], ['Mentor', f.mentor], ['Einstellung', f.personality], ['Training', f.training], ['Liga', f.league]] as [string, number][])
  .filter(([, v]) => (up ? v > 1.03 : v < 0.97)).map(([k]) => k).join(', ');

export const tempoLabel = (f: DevFactors) => {
  if (f.age >= 30) return 'Abbau';
  if (f.gap < 3) return 'ausgereizt';
  if (f.capped) return 'Ligagrenze';
  const t = f.total;
  return t >= 1.3 ? 'sehr hoch' : t >= 1.1 ? 'hoch' : t >= 0.9 ? 'normal' : t >= 0.7 ? 'gebremst' : 'niedrig';
};

/** Entwicklungstempo mit Aufschlüsselung als Tooltip */
export function DevTempo({ f }: { f: DevFactors }) {
  const label = tempoLabel(f), near = f.near && !f.capped;
  const tip = label === 'Ligagrenze'
    ? `Der Spieler hat die Entwicklungsgrenze seiner Liga erreicht (Stärke ${((f.cap ?? 0) / 10).toFixed(1).replace('.', ',')}): Er wächst kaum noch und will in eine höhere Liga wechseln. In einer höheren Liga entwickelt er sich weiter.`
    : near
    ? `Er steht kurz vor der Entwicklungsgrenze seiner Liga (Stärke ${((f.cap ?? 0) / 10).toFixed(1).replace('.', ',')}). Junge Spieler mit Luft nach oben wollen dann in eine höhere Liga: In ihrer Liga unterschreiben sie erst ab Juni und nur noch für ein Jahr.`
    : label === 'ausgereizt'
    ? 'Der Spieler hat sein Potenzial ausgeschöpft – er hält sein Niveau, wächst aber kaum noch.'
    : f.age >= 30
    ? `Ab etwa 30 Jahren baut die Physis ab (Eislaufen, Beweglichkeit, Kraft, Ausdauer), später auch Technik. Mentale Werte halten am längsten. Professionalität bremst den Abbau.`
    : `Wie schnell sich der Spieler seinem Potenzial nähert – junge Spieler entwickeln sich am stärksten.${drivers(f, true) ? ` Hilft gerade: ${drivers(f, true)}.` : ''}${drivers(f, false) ? ` Bremst gerade: ${drivers(f, false)}.` : ''}`;
  const cls = label === 'sehr hoch' || label === 'hoch' ? 'pos' : label === 'gebremst' || label === 'niedrig' || label === 'Abbau' || label === 'Ligagrenze' ? 'neg' : '';
  return <span className={`tag ${cls}`} data-tip={tip}>{label}</span>;
}
