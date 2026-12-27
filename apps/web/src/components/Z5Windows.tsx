import { useState, type ReactNode } from 'react';
import type { AgentCall, Offer, Player } from '@ehm/schema';
import { finalWarnings, ownFinals, tendency, trails, sitePending, openSiteNotices, openAgentCalls, tryoutsEnding, tryoutFee, playerView, formatView, ageOn, formatDate, siteProgress, hash01, AGENTS } from '@ehm/core';
import { useStore } from '../store.tsx';
import { Sheet } from './Sheet.tsx';
import { Scene } from './Scene.tsx';
import { Talent } from './Talent.tsx';
import { Negotiation } from './Negotiation.tsx';
import { PlayerName } from '../ui.tsx';
import { euro, POSITION_LABEL, SKATER_LABEL, GOALIE_LABEL } from '../labels.ts';
import { siteImage, agentImage } from '../images.ts';

const COUNTRY: Record<string, string> = { CA: 'Kanada', US: 'den USA', SE: 'Schweden', FI: 'Finnland', CZ: 'Tschechien', SK: 'der Slowakei', DK: 'Dänemark', NO: 'Norwegen', LV: 'Lettland', SI: 'Slowenien', AT: 'Österreich', CH: 'der Schweiz', RU: 'Russland', FR: 'Frankreich', IT: 'Italien', PL: 'Polen', HU: 'Ungarn', GB: 'Großbritannien', BY: 'Belarus', KZ: 'Kasachstan', UA: 'der Ukraine', SL: 'Slowenien' };
const pick = <T,>(list: T[], seed: string) => list[Math.floor(hash01(seed) * list.length) % list.length];

/** Die stärksten echten Werte (so sieht man sie im Video) */
function highlights(p: Player): string {
  const src = (p.position === 'G' && p.goalie ? p.goalie : p.skater) as Record<string, number>;
  const label = (k: string) => (p.position === 'G' ? (GOALIE_LABEL as Record<string, string>)[k] : (SKATER_LABEL as Record<string, string>)[k]) ?? k;
  return Object.entries(src).filter(([k]) => !['discipline', 'leadership'].includes(k)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => label(k)).join(', ');
}

function ScoutView({ p }: { p: Player }) {
  const { world, club } = useStore();
  if (!club) return null;
  const v = playerView(world, club.id, p, ageOn(p.birthDate, world.date));
  return (
    <div className="ag-scout">
      <span className="muted small">Einschätzung deiner Scouts</span>
      <b>Stärke {formatView(v.overall)}</b>
      <Talent view={v.talent} compact />
    </div>
  );
}

/** Fenster: Anruf eines Spielerberaters (Geheimtipp oder Vereinsloser) */
export function AgentCallCard({ a, onLater, onTalks }: { a: AgentCall; onLater: () => void; onTalks: (p: Player) => void }) {
  const { world, answerAgent } = useStore();
  const [msg, setMsg] = useState<string | null>(null);
  const p = world.players.find((x) => x.id === a.playerId);
  if (!p) return <p className="muted">Der Spieler ist nicht mehr zu haben.</p>;
  const age = ageOn(p.birthDate, world.date);
  const land = COUNTRY[p.nationalities[0]] ?? p.nationalities[0];
  const pos = POSITION_LABEL[p.position];
  const gem = a.kind === 'gem';
  const pitch = gem
    ? pick([
      `Ich habe da einen ${pos} aus ${land}, ${age} Jahre alt. Ganz ehrlich: Der wird der nächste Topscorer in eurer Liga. Bei euch würde er sofort einschlagen.`,
      `Hören Sie, ich rufe nur die Vereine an, denen ich vertraue. ${p.firstName} ${p.lastName}, ${pos}, ${age} – in ${land} reißen sie sich um ihn. Aber er will nach Deutschland.`,
      `Ein Geheimtipp aus ${land}: ${pos}, ${age} Jahre, unglaublich hungrig. Wenn Sie zögern, ist er nächste Woche woanders.`,
      `Ich schicke Ihnen gleich ein Video. ${p.firstName} ist ${pos}, ${age} Jahre, aus ${land} – so einen finden Sie auf dem Markt nicht noch einmal.`,
    ], `${a.id}:pitch`)
    : pick([
      `${p.firstName} ${p.lastName} ist noch ohne Vertrag. ${pos}, ${age} Jahre – er würde gern bei euch spielen. Wollen wir reden?`,
      `Ich vertrete ${p.firstName} ${p.lastName}. Er sucht einen neuen Verein und hat an euch gedacht. ${pos}, ${age} Jahre, sofort verfügbar.`,
      `Kurze Frage: Habt ihr noch Bedarf auf der Position ${pos}? ${p.firstName} ${p.lastName} ist vereinslos und ziemlich motiviert.`,
    ], `${a.id}:pitch`);
  const fee = tryoutFee(a);
  const run = (choice: 'sign' | 'tryout' | 'talks' | 'decline') => {
    const err = answerAgent(a.id, choice);
    if (err) setMsg(err);
    else if (choice === 'talks') onTalks(p);
  };
  return (
    <div className="ag-card">
      <Scene img={agentImage(gem ? 'video' : 'anruf')} className="card-scene tall" />
      <div className="td-kicker">{gem ? 'Anruf · Geheimtipp aus dem Ausland' : 'Anruf · Vereinsloser Spieler'} · gilt bis {formatDate(a.due)}</div>
      <h2>{a.agent}, Spielerberater</h2>
      <blockquote className="td-quote">„{pitch}“</blockquote>
      <div className="ag-player">
        <span className={`pos pos-${p.position}`}>{p.position}</span>
        <div><b><PlayerName p={p} /></b><div className="muted small">{pos} · {age} J. · {land}{gem ? '' : ' · vereinslos'}</div></div>
        <ScoutView p={p} />
      </div>
      {gem && <p className="small"><span className="muted">Im Video zu sehen:</span> {highlights(p)}</p>}
      <p className="small"><span className="muted">Forderung des Beraters:</span> <b>{euro(a.ask)}</b> je Saison, {a.years} {a.years === 1 ? 'Jahr' : 'Jahre'}</p>
      <div className="event-options">
        {gem ? (
          <>
            <button className="btn event-option" onClick={() => run('sign')}><b>Vertrag unterschreiben</b><span className="small muted">{euro(a.ask)} · {a.years} {a.years === 1 ? 'Jahr' : 'Jahre'}</span></button>
            <button className="btn event-option" onClick={() => run('tryout')}><b>Tryout-Vertrag (2 Monate)</b><span className="small muted">{euro(fee)}</span></button>
          </>
        ) : (
          <button className="btn event-option" onClick={() => run('talks')}><b>Verhandeln</b><span className="small muted">öffnet die Vertragsverhandlung</span></button>
        )}
        <button className="btn event-option" onClick={() => run('decline')}><b>{gem ? 'Absagen' : 'Kein Interesse'}</b></button>
      </div>
      {gem && <p className="muted small">Tryout: Er trainiert zwei Monate bei euch mit, und ihr lernt ihn Woche für Woche besser kennen. Er bleibt so lange vereinslos.</p>}
      {msg && <p className="alert small">{msg}</p>}
      <div className="st-row"><button className="btn ghost" onClick={onLater}>Später entscheiden</button><span className="muted small">Ohne Antwort ist das Angebot nach dem {formatDate(a.due)} vom Tisch.</span></div>
    </div>
  );
}

/** Fenster: Die letzte Runde um einen eigenen Spieler beginnt bald, von uns liegt kein Angebot vor (K-22 L56) */
function FinalWarnCard({ p, start, due, rivals, onLater, onTalks }: { p: Player; start: string; due: string; rivals: number; onLater: () => void; onTalks: () => void }) {
  return (
    <div className="ag-card">
      <div className="td-kicker">Letzte Runde beginnt am {formatDate(start)} · Entscheidung am {formatDate(due)}</div>
      <h2><PlayerName p={p} /></h2>
      <p>{rivals === 1 ? 'Ein anderer Verein bietet' : `${rivals} andere Vereine bieten`} für {p.lastName}. Ab dem {formatDate(start)} verhandelt er nur noch mit den besten Angeboten. <b className="loss">Von euch liegt keins vor.</b></p>
      <div className="event-options">
        <button className="btn event-option" onClick={onTalks}><b>Angebot machen</b><span className="small muted">öffnet die Vertragsverhandlung</span></button>
        <button className="btn event-option" onClick={onLater}><b>Kein Angebot</b></button>
      </div>
      <p className="muted small">Beginnt die letzte Runde ohne euch, könnt ihr nicht mehr einsteigen.</p>
    </div>
  );
}

/** Fenster: letzte Runde um einen eigenen Spieler, um den ein anderer Verein mitbietet (K-22 L50) */
function FinalRoundCard({ p, offer, due, onLater, onTalks }: { p: Player; offer: Offer; due: string; onLater: () => void; onTalks: () => void }) {
  const { world, club } = useStore();
  const t = tendency(world, p, club!.id), behind = trails(t.code);
  return (
    <div className="ag-card">
      <div className="td-kicker">Letzte Runde · Entscheidung am {formatDate(due)}</div>
      <h2><PlayerName p={p} /></h2>
      <p>{p.lastName} verhandelt nur noch mit den besten Angeboten. Das ist eure letzte Gelegenheit, eures zu verbessern.</p>
      <p><b className={behind ? 'loss' : ''}>{t.text}</b></p>
      <p className="small"><span className="muted">Euer Angebot:</span> <b>{euro(offer.terms.salary)}</b> je Saison, {offer.terms.years} {offer.terms.years === 1 ? 'Jahr' : 'Jahre'}</p>
      <div className="event-options">
        <button className="btn event-option" onClick={onTalks}><b>Letztes Angebot machen</b><span className="small muted">öffnet die Vertragsverhandlung</span></button>
        <button className="btn event-option" onClick={onLater}><b>Angebot stehen lassen</b></button>
      </div>
      <p className="muted small">Auch die anderen Vereine können noch einmal nachlegen. Was sie bieten, erfahrt ihr erst mit seiner Entscheidung.</p>
    </div>
  );
}

/** Fenster: Tryout ist vorbei – jetzt kennt man ihn genau */
export function TryoutEndCard({ a, onDone, onTalks }: { a: AgentCall; onDone: () => void; onTalks: (p: Player) => void }) {
  const { world, club, answerAgent, markTryoutSeen } = useStore();
  const [msg, setMsg] = useState<string | null>(null);
  const p = world.players.find((x) => x.id === a.playerId);
  const coach = club && world.staff.find((s) => s.contract?.clubId === club.id && s.role === 'headCoach');
  if (!p) { return <><p>Der Spieler ist nicht mehr zu haben.</p><button className="btn primary" onClick={() => { markTryoutSeen(a.id); onDone(); }}>Schließen</button></>; }
  const quote = a.tier === 'gem'
    ? pick(['Den müssen wir haben. So einen Spieler bekommen wir nicht noch einmal.', 'Ein echter Glücksgriff. Er war in jedem Training einer der Besten.'], `${a.id}:q`)
    : a.tier === 'flop'
      ? pick(['Ehrlich: Das ist nicht unser Niveau. Das Video hat mehr versprochen.', 'Er hat sich Mühe gegeben, aber er würde uns nicht besser machen.'], `${a.id}:q`)
      : pick(['Solider Spieler. Kein Star, aber er würde uns helfen.', 'Er hat sich gut eingefügt. Für die Breite im Kader wäre er eine Option.'], `${a.id}:q`);
  const run = (choice: 'sign' | 'talks' | 'decline') => {
    const err = answerAgent(a.id, choice);
    if (err) { setMsg(err); return; }
    if (choice === 'talks') onTalks(p); else onDone();
  };
  return (
    <div className="ag-card">
      <Scene img={agentImage('tryout')} className="card-scene tall" />
      <div className="td-kicker">Tryout beendet</div>
      <h2>{p.firstName} {p.lastName}</h2>
      <blockquote className="td-quote">„{quote}“<cite>– {coach ? `${coach.firstName} ${coach.lastName}` : 'Der Trainer'}</cite></blockquote>
      <div className="ag-player"><span className={`pos pos-${p.position}`}>{p.position}</span><div><b><PlayerName p={p} /></b><div className="muted small">nach zwei Monaten Training</div></div><ScoutView p={p} /></div>
      <div className="event-options">
        <button className="btn event-option" onClick={() => run('sign')}><b>Zur Forderung des Beraters verpflichten</b><span className="small muted">{euro(a.ask)} · {a.years} {a.years === 1 ? 'Jahr' : 'Jahre'}</span></button>
        <button className="btn event-option" onClick={() => run('talks')}><b>Neu verhandeln</b></button>
        <button className="btn event-option" onClick={() => run('decline')}><b>Gehen lassen</b></button>
      </div>
      {msg && <p className="alert small">{msg}</p>}
    </div>
  );
}

/** Fenster: Baustellen-Ereignis mit Wahl */
export function SiteEventCard({ onLater }: { onLater: () => void }) {
  const { world, club, decideSite } = useStore();
  const pend = club ? sitePending(world, club.id) : null;
  if (!pend) return null;
  const { def, build } = pend;
  return (
    <div className="ag-card">
      <Scene img={siteImage(def.image ?? def.id)} className="card-scene tall" />
      <div className="td-kicker">Baustelle · {build.label} · {Math.round(siteProgress(build, world.date) * 100)} % · Antwort bis {formatDate(pend.due)}</div>
      <h2>{def.title}</h2>
      <p>{def.text(build.label)}</p>
      <div className="event-options">
        {def.options.map((o) => <button key={o.id} className="btn event-option" onClick={() => decideSite(o.id)}><b>{o.label}</b><span className="event-pick">Wählen ›</span></button>)}
      </div>
      <div className="st-row"><button className="btn ghost" onClick={onLater}>Später entscheiden</button><span className="muted small">Ohne Entscheidung wählt der Geschäftsführer: „{def.options.find((o) => o.id === def.fallback)?.label}“.</span></div>
    </div>
  );
}

/** Fenster: Spatenstich oder Eröffnung */
export function SiteNoticeCard({ onDone }: { onDone: () => void }) {
  const { world, club, markSiteNotice } = useStore();
  const n = club ? openSiteNotices(world, club.id)[0] : null;
  if (!club || !n) return null;
  const b = club.venue.builds.find((x) => n.key.startsWith(`${x.key}@${x.start}`));
  const posts = club.feed.posts.filter((p) => p.date === n.date && p.def.includes('bau')).slice(0, 2);
  const text = n.kind === 'spatenstich'
    ? `Helme auf, Schaufeln in die Erde: Der Bau „${n.label}“ beginnt offiziell. Fotografen, Sponsoren und ein paar Spieler sind dabei.${b ? ` Fertig sein soll alles am ${formatDate(b.ready)}.` : ''}`
    : `Band durchschnitten: „${n.label}“ ist fertig. ${club.arena.name} hat jetzt ${club.arena.capacity.toLocaleString('de-DE')} Plätze.`;
  return (
    <div className="ag-card">
      <Scene img={siteImage(n.kind)} className="card-scene tall" />
      <div className="td-kicker">Baustelle · {formatDate(n.date)}</div>
      <h2>{n.kind === 'spatenstich' ? 'Spatenstich' : 'Eröffnung'}: {n.label}</h2>
      <p>{text}</p>
      {posts.length > 0 && <ul className="feed-list tf-feed">{posts.map((p, i) => <li key={i} className="small"><b>{p.name}</b> {p.text}</li>)}</ul>}
      <div className="st-row"><button className="btn primary" onClick={() => { markSiteNotice(n.key); onDone(); }}>Weiter</button></div>
    </div>
  );
}

/**
 * Z-5-Fenster der Reihe nach: Baustellen-Ereignis, Berater-Anruf, Tryout-Ende, Meilenstein. „Später“ merkt sich das Fenster bis
 * zum nächsten Tag (die Entscheidung bleibt mit Frist offen). Aufruf im Fenster-Ablauf von `NewsDigest`.
 * „Verhandeln“ erledigt den Anruf sofort; die Verhandlung merkt sich deshalb dieser Ablauf selbst, nicht das Anruf-Fenster (B-16).
 */
export function useZ5Window(): ReactNode {
  const { world, club } = useStore();
  const [later, setLater] = useState<string[]>([]);
  const [nego, setNego] = useState<{ playerId: string; after?: string } | null>(null);
  if (!club) return null;
  const skip = (k: string) => setLater((l) => [...l, k]);
  if (nego) {
    const np = world.players.find((x) => x.id === nego.playerId);
    const close = () => { if (nego.after) skip(nego.after); setNego(null); };
    if (np) return <Negotiation player={np} onClose={close} />;
  }
  const site = sitePending(world, club.id);
  const siteKey = site ? `site:${site.date}:${world.date}` : '';
  if (site && !later.includes(siteKey)) return <Sheet onClose={() => skip(siteKey)} label="Baustelle" wide><SiteEventCard onLater={() => skip(siteKey)} /></Sheet>;
  const call = openAgentCalls(world, club.id).find((a) => !later.includes(`${a.id}:${world.date}`));
  if (call) return <Sheet onClose={() => skip(`${call.id}:${world.date}`)} label="Anruf" wide><AgentCallCard key={call.id} a={call} onLater={() => skip(`${call.id}:${world.date}`)} onTalks={(p) => setNego({ playerId: p.id })} /></Sheet>;
  const warn = finalWarnings(world, club.id).find((f) => !later.includes(`warn:${f.player.id}:${f.due}`));
  if (warn) {
    const key = `warn:${warn.player.id}:${warn.due}`;
    return <Sheet onClose={() => skip(key)} label="Noch kein Angebot"><FinalWarnCard p={warn.player} start={warn.start} due={warn.due} rivals={warn.rivals} onLater={() => skip(key)} onTalks={() => setNego({ playerId: warn.player.id, after: key })} /></Sheet>;
  }
  const last = ownFinals(world, club.id).find((f) => !later.includes(`final:${f.player.id}:${f.opened}`));
  if (last) {
    const key = `final:${last.player.id}:${last.opened}`;
    return <Sheet onClose={() => skip(key)} label="Letzte Runde"><FinalRoundCard p={last.player} offer={last.offer} due={last.due} onLater={() => skip(key)} onTalks={() => setNego({ playerId: last.player.id, after: key })} /></Sheet>;
  }
  const end = tryoutsEnding(world, club.id).find((a) => !later.includes(`${a.id}:${world.date}`));
  if (end) return <Sheet onClose={() => skip(`${end.id}:${world.date}`)} label="Tryout" wide><TryoutEndCard key={end.id} a={end} onDone={() => skip(`${end.id}:${world.date}`)} onTalks={(p) => setNego({ playerId: p.id, after: `${end.id}:${world.date}` })} /></Sheet>;
  const n = openSiteNotices(world, club.id)[0];
  if (n && !later.includes(n.key)) return <Sheet onClose={() => skip(n.key)} label="Baustelle" wide><SiteNoticeCard onDone={() => skip(n.key)} /></Sheet>;
  return null;
}

export { AGENTS };
