import type { CSSProperties, ReactNode } from 'react';
import { sceneImage } from '../images.ts';
import { PageHelp } from '../guide.tsx';

/**
 * Stimmungsbild als Fläche. Graustufen-Bilder (Typ E) werden mit `--club` eingefärbt.
 * Fehlt das Bild, erscheint ein Platzhalter (Kurvenbild in Vereinsfarbe mit Schraffur).
 * `color` setzt eine andere Vereinsfarbe (z. B. Gegner); `children` liegen über dem Bild.
 */
export function Scene({ img, className = '', color, pos, tour, children }: { img: string | null | undefined; className?: string; color?: string; pos?: string; tour?: string; children?: ReactNode }) {
  const im = sceneImage(img);
  const style: CSSProperties & Record<string, string> = {};
  if (im) style.backgroundImage = `url('${im.src}')`;
  if (color) style['--club'] = color;
  if (pos) style.backgroundPosition = pos;
  const cls = ['scene', im ? (im.tint ? 'tint' : '') : 'arena ph', className].filter(Boolean).join(' ');
  return <div className={cls} style={style} data-tour={tour}>{im?.mask && <i className="scene-mask" style={{ '--mask': `url('${im.mask}')` } as CSSProperties} aria-hidden="true" />}{children}</div>;
}

/** Kopfbild eines Reiters oder Bereichs mit Titel im TV-Look */
export function PageBanner({ img, title, sub, right, help }: { img: string; title: ReactNode; sub?: ReactNode; right?: ReactNode; help?: string }) {
  return (
    <Scene img={img} className="page-banner" tour={help ? 'page-banner' : undefined}>
      <div className="pb-text">
        {sub && <span className="pb-sub">{sub}</span>}
        <h2>{title}</h2>
      </div>
      {right && <div className="pb-right">{right}</div>}
      {help && <PageHelp id={help} />}
    </Scene>
  );
}
