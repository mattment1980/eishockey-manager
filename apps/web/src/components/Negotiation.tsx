import { useMemo, useState } from 'react';
import type { Player, Terms, Perks, PromiseType, Contract } from '@ehm/schema';
import {
  perceivedDemand, homegrownDiscount, expectedRole, offerUtility, perkCost, availability, marketInfo, formatDate, ageOn,
  PERK_COST, PERK_LABEL, ROLE_LABEL, PROMISE_LABEL, type OfferResponse, leagueOutlook, leaguesOfLevel, nextLeagueOf, relegationDanger, feeFor, clubOf, p12On, playerPriorities, offerReasons, BOND_LABEL } from '@ehm/core';
import { useStore } from '../store.tsx';
import { Sheet } from './Sheet.tsx';
import { euro } from '../labels.ts';
import { CONFIG, givesOption, groupOf } from '@ehm/core';

const ROLES: Contract['role'][] = ['star', 'top', 'regular', 'depth', 'prospect'];
const group = groupOf;

function defaultTerms(world: ReturnType<typeof useStore>['world'], p: Player, clubId: string): Terms {
  const imp = !p.nationalities.includes('DE');
  const age = ageOn(p.birthDate, world.date);
  return {
    // K-12: Vorschlag aus der Forderung, wie der Verein sie kennt (fremde Spieler unscharf nach Scouts und Sportdirektor)
    salary: Math.round((perceivedDemand(world, clubId, p).mid * (1 - homegrownDiscount(world, p, clubId))) / 1000) * 1000,
    years: age >= 31 || givesOption(world, p, clubId) ? 1 : 2,
    role: expectedRole(world, p),
    perks: imp ? { housing: 1, car: 1, flights: 1, family: 0, extras: 0 } : { housing: 0, car: 0, flights: 0, family: 0, extras: 0 },
    bonus: { perPoint: 0, playoffs: 0 },
    clauses: { exit: false, relegation: false, league: null, promotionRaise: 0, relegationCut: 0 },
    promises: [],
  };
}

const chance = (p: number) => (p >= 0.3 ? 'hoch' : p >= 0.12 ? 'mittel' : p > 0 ? 'gering' : 'keine');
/** Name einer Stufe (Staffeln: gemeinsamer Teil, z. B. „Oberliga“) */
const leagueName = (ls: { shortName?: string; name: string }[]) => (ls.length > 1 ? ls[0].name.replace(/\s+(Nord|Süd)$/, '') : ls[0]?.shortName || ls[0]?.name || '');

function verdict(u: number): { text: string; tone: string } {
  if (u < -0.35) return { text: 'deutlich unter seinen Vorstellungen', tone: 'loss' };
  if (u < -0.1) return { text: 'reicht ihm vermutlich nicht', tone: 'loss' };
  if (u < 0.05) return { text: 'knapp – könnte reichen', tone: 'warn' };
  if (u < 0.25) return { text: 'faires Angebot', tone: 'win' };
  return { text: 'sehr attraktiv', tone: 'win' };
}

export function Negotiation({ player, onClose }: { player: Player; onClose: () => void }) {
  const { world, club, makeOffer, withdraw } = useStore();
  const info = club ? marketInfo(world, player, club.id) : null;
  const [t, setT] = useState<Terms>(() => info?.myOffer?.terms ?? defaultTerms(world, player, club?.id ?? ''));
  const [resp, setResp] = useState<OfferResponse | null>(null);
  // P-12 b6/R25: Angebot, auf das sich die Gründe beziehen (das zuletzt abgegebene)
  const [sent, setSent] = useState<Terms | null>(null);
  // B-12 Vorvertrag: Vereinslose vor dem Transferschluss – der Verein entscheidet, ob der Vertrag sofort oder erst ab der nächsten Saison gilt
  const av0 = club ? availability(world, player, club.id) : null;
  const canPre = !player.contract && !!av0?.ok && !!av0.immediate;
  const av = club ? availability(world, player, club.id, canPre && !!t.fromNext) : null;
  const known = perceivedDemand(world, club?.id ?? '', player);
  const exp = known.mid;
  const u = useMemo(() => (club && av?.ok ? offerUtility(world, player, club.id, t, av.forSeason) : 0), [world, player, club, t, av]);
  if (!club || !av) return null;
  const v = verdict(u);
  const cost = t.salary + perkCost(t.perks);
  const set = <K extends keyof Terms>(k: K, val: Terms[K]) => setT((x) => ({ ...x, [k]: val }));
  const setPerk = (k: keyof Perks, val: number) => setT((x) => ({ ...x, perks: { ...x.perks, [k]: val } }));
  const togglePromise = (pt: PromiseType) => setT((x) => ({ ...x, promises: x.promises.includes(pt) ? x.promises.filter((y) => y !== pt) : [...x.promises, pt] }));
  const g = group(player);
  const promiseOptions: PromiseType[] = g === 'G' ? ['starter', 'playoffs'] : g === 'D' ? ['top4D', 'pp1', 'playoffs'] : ['top6F', 'pp1', 'playoffs'];
  const own = player.contract?.clubId === club.id;
  const option = givesOption(world, player, club.id);
  const outlook = leagueOutlook(world, club.id);
  // Abstiegsgefahr (ab November auf den letzten Plätzen): Ligavertrag empfehlen (W-03)
  const danger = relegationDanger(world, club.id);
  // nach dem letzten Spieltag zählt die Liga der nächsten Saison
  const myLevel = nextLeagueOf(world, club.id).level;
  // Ligavertrag: eigene Liga oder eine Stufe höher (nur bei Aufstieg gültig)
  const leagueChoices = [myLevel - 1, myLevel].filter((lv) => world.leagues.some((l) => l.level === lv && l.playable))
    .map((lv) => ({ level: lv, name: leagueName(leaguesOfLevel(world, lv)) }));

  return (
    <Sheet onClose={onClose} label="Vertragsangebot">
        <div className="muted small">{own ? 'Vertragsverlängerung' : 'Vertragsangebot'} · gültig ab {av.ok ? `${av.forSeason}/${String(av.forSeason + 1).slice(2)}${av.immediate ? ' (sofort)' : ''}` : '–'}</div>
        {!p12On() && homegrownDiscount(world, player, club.id) > 0 && <div className="small win" data-tip="Eigengewächse bleiben gern beim Ausbildungsverein und kommen beim Gehalt entgegen – solange sie hier noch nicht an die Grenze der Liga stoßen">Eigengewächs – hält zum Verein und kommt beim Gehalt entgegen</div>}
        {av.ok && feeFor(world, player, club.id, av.forSeason) > 0 && <div className="small" data-tip="Eigengewächs: Beim ersten Wechsel weg vom Ausbildungsverein bis U23 bekommt der Ausbildungsverein eine feste Entschädigung – auch wenn der Spieler vereinslos ist; fällig bei der Unterschrift">Ausbildungsentschädigung an {clubOf(world, player.youthClub)?.name ?? 'den Ausbildungsverein'}: <b>{euro(feeFor(world, player, club.id, av.forSeason))}</b></div>}
        <h2>{player.firstName} {player.lastName}</h2>
        {!av.ok ? (
          <p className="alert">{player.lastName} {av.reason}.</p>
        ) : (
          <>
            <div className="nego-info small">
              <span data-tip="Wie genau ihr die Forderung kennt, hängt an euren Scouts und am Sportdirektor – bei eigenen Spielern wisst ihr es genau">Gehaltsvorstellung laut Berater: <b>{known.sure ? `ca. ${euro(exp)}` : `etwa ${euro(Math.round(known.low / 1000) * 1000)} bis ${euro(Math.round(known.high / 1000) * 1000)}`}</b></span>
              <span>Erwartete Rolle: <b>{ROLE_LABEL[expectedRole(world, player)]}</b></span>
              {info && <span>Interessenten: <b>{info.interested}</b>{info.topClub ? ' (darunter ein Topclub)' : ''}{info.decideBy ? ` · Entscheidung bis ${formatDate(info.decideBy)}` : ''}</span>}
              {info?.tendency.text && <span>{info.tendency.text}</span>}
              {info?.final && <span data-tip="Er verhandelt nur noch mit den besten Angeboten. Was die anderen zuletzt bieten, erfährt niemand vor seiner Entscheidung."><b>Letzte Runde</b></span>}
              {p12On() && own && player.bond && <span data-tip="Wie verbunden er sich dem Verein fühlt – Zeit im Verein, Freunde, Trainer, gehaltene Versprechen. Verbundene Spieler verlängern lieber und günstiger.">Bindung an den Verein: <b>{BOND_LABEL(player.bond.value)}</b></span>}
            </div>
            {p12On() && <Priorities list={playerPriorities(world, club.id, player)} name={player.lastName} />}

            <div className="field">
              <span>Jahresgehalt: <b>{euro(t.salary)}</b></span>
              <input type="range" min={Math.round(exp * 0.5 / 1000) * 1000} max={Math.round(exp * 1.8 / 1000) * 1000} step={1000} value={t.salary} onChange={(e) => set('salary', Number(e.target.value))} />
            </div>
            {canPre && (
              <div className="nego-row">
                <span data-tip="Vereinslose könnt ihr sofort holen (der Spieler belegt ab heute einen Kaderplatz) oder schon jetzt für die nächste Saison verpflichten – dann ist er vom Markt, spielt aber erst ab Saisonbeginn und bekommt erst dann Gehalt">Vertragsbeginn</span>
                <div className="segmented small-seg">
                  <button className={!t.fromNext ? 'on' : ''} onClick={() => set('fromNext', false)}>ab sofort</button>
                  <button className={t.fromNext ? 'on' : ''} onClick={() => set('fromNext', true)}>ab nächster Saison</button>
                </div>
              </div>
            )}
            <div className="nego-row">
              <span>Laufzeit</span>
              <div className="segmented small-seg">
                {(option ? [1] : [1, 2, 3]).map((y) => <button key={y} className={t.years === y ? 'on' : ''} onClick={() => set('years', y)}>{y} {y === 1 ? 'Jahr' : 'Jahre'}</button>)}
              </div>
            </div>
            {option && <p className="small nego-warn">{player.lastName} will höher spielen. Er verlängert bei euch für ein Jahr, mit Aufstiegsoption: Bis {formatDate(`${world.season + 1}-${CONFIG.CLIMB.OPTION_UNTIL}`)} darf er noch zu einem Verein wechseln, der nächste Saison in einer höheren Liga spielt. Mitbieten könnt ihr dann nicht mehr.</p>}
            <div className="nego-row">
              <span>Rolle</span>
              <div className="segmented small-seg">
                {ROLES.map((r) => <button key={r} className={t.role === r ? 'on' : ''} onClick={() => set('role', r)}>{ROLE_LABEL[r]}</button>)}
              </div>
            </div>

            <h4>Nebenleistungen</h4>
            {(Object.keys(PERK_COST) as (keyof Perks)[]).map((k) => (
              <div key={k} className="nego-row">
                <span>{PERK_LABEL[k].title}</span>
                <div className="segmented small-seg">
                  {PERK_LABEL[k].levels.map((l, i) => <button key={l} className={t.perks[k] === i ? 'on' : ''} onClick={() => setPerk(k, i)}>{l}</button>)}
                </div>
              </div>
            ))}
            <p className="muted small">Kosten Nebenleistungen: {euro(perkCost(t.perks))} pro Jahr. Importspieler schätzen Wohnung und Heimflüge besonders, Familien Haus und Schule.</p>

            <h4>Prämien</h4>
            <div className="nego-row">
              <span>Pro Scorerpunkt</span>
              <div className="segmented small-seg">
                {[0, 250, 500, 1000].map((v) => <button key={v} className={t.bonus.perPoint === v ? 'on' : ''} onClick={() => set('bonus', { ...t.bonus, perPoint: v })}>{v ? euro(v) : 'keine'}</button>)}
              </div>
            </div>
            <div className="nego-row">
              <span>Viertelfinale erreicht</span>
              <div className="segmented small-seg">
                {[0, 5000, 10000, 20000].map((v) => <button key={v} className={t.bonus.playoffs === v ? 'on' : ''} onClick={() => set('bonus', { ...t.bonus, playoffs: v })}>{v ? euro(v) : 'keine'}</button>)}
              </div>
            </div>
            {(
              <>
                <div className="nego-row">
                  <span data-tip="Wird nur fällig, wenn ihr ins Finale kommt. Spieler rechnen damit nur so weit, wie sie an euren Erfolg glauben.">Finale erreicht</span>
                  <div className="segmented small-seg">
                    {[0, 25000, 50000, 100000].map((v) => <button key={v} className={(t.bonus.final ?? 0) === v ? 'on' : ''} onClick={() => set('bonus', { ...t.bonus, final: v })}>{v ? euro(v) : 'keine'}</button>)}
                  </div>
                </div>
                <div className="nego-row">
                  <span data-tip="Wird nur bei der Meisterschaft fällig. Bei einem Titelkandidaten ist sie den Spielern mehr wert als bei einem Außenseiter.">Meisterschaft</span>
                  <div className="segmented small-seg">
                    {[0, 50000, 100000, 200000].map((v) => <button key={v} className={(t.bonus.title ?? 0) === v ? 'on' : ''} onClick={() => set('bonus', { ...t.bonus, title: v })}>{v ? euro(v) : 'keine'}</button>)}
                  </div>
                </div>
              </>
            )}

            <h4>Klauseln</h4>
            <label className="check"><input type="checkbox" checked={t.clauses.exit} onChange={(e) => set('clauses', { ...t.clauses, exit: e.target.checked })} /> Ausstiegsklausel (darf für eine stärkere Liga gehen)</label>
            <label className="check"><input type="checkbox" checked={t.clauses.relegation} onChange={(e) => set('clauses', { ...t.clauses, relegation: e.target.checked })} /> Abstiegsklausel (darf bei Abstieg gehen – das schätzen Spieler)</label>
            <div className="nego-row">
              <span data-tip="Bei Aufstieg steigt das Gehalt automatisch um diesen Anteil.">Gehalt bei Aufstieg</span>
              <div className="segmented small-seg">
                {[0, 0.1, 0.2, 0.3].map((v) => <button key={v} className={t.clauses.promotionRaise === v ? 'on' : ''} onClick={() => set('clauses', { ...t.clauses, promotionRaise: v })}>{v ? `+${v * 100} %` : 'gleich'}</button>)}
              </div>
            </div>
            <div className="nego-row">
              <span data-tip="Bei Abstieg sinkt das Gehalt automatisch um diesen Anteil. Spieler mögen das nicht.">Gehalt bei Abstieg</span>
              <div className="segmented small-seg">
                {[0, 0.1, 0.2, 0.3].map((v) => <button key={v} className={t.clauses.relegationCut === v ? 'on' : ''} onClick={() => set('clauses', { ...t.clauses, relegationCut: v })}>{v ? `−${v * 100} %` : 'gleich'}</button>)}
              </div>
            </div>
            <div className="nego-row">
              <span data-tip="Ligavertrag: gilt nur, wenn ihr in der gewählten Liga spielt – sonst ist der Spieler zum Saisonwechsel vereinslos.">Gültig</span>
              <div className="segmented small-seg">
                <button className={t.clauses.league === null ? 'on' : ''} onClick={() => set('clauses', { ...t.clauses, league: null })}>in jeder Liga</button>
                {leagueChoices.map((lv) => <button key={lv.level} className={t.clauses.league === lv.level ? 'on' : ''} onClick={() => set('clauses', { ...t.clauses, league: lv.level })}>nur {lv.name}</button>)}
              </div>
            </div>
            <p className="muted small">Lage: Aufstiegschance {chance(outlook.up)}, Abstiegsgefahr {chance(outlook.down)}.</p>
            {danger && t.clauses.league === null && <p className="small nego-warn">Abstiegsgefahr – Ligavertrag empfohlen: Mit „nur {leagueChoices.find((l) => l.level === myLevel)?.name ?? 'eigene Liga'}“ ist der Spieler bei einem Abstieg vereinslos, statt euer Gehaltsbudget in der tieferen Liga zu belasten.</p>}

            <h4>Versprechen</h4>
            {promiseOptions.map((pt) => (
              <label key={pt} className="check"><input type="checkbox" checked={t.promises.includes(pt)} onChange={() => togglePromise(pt)} /> {PROMISE_LABEL[pt]}</label>
            ))}
            <p className="muted small">Versprechen machen das Angebot attraktiver. Werden sie gebrochen, sinken Moral und eure Glaubwürdigkeit.</p>

            <div className="nego-summary">
              <div className="row-between"><span>Kosten pro Jahr (ohne Prämien)</span><b>{euro(cost)}</b></div>
              <div className="row-between"><span>Einschätzung</span><b className={v.tone}>{v.text}</b></div>
            </div>

            {resp && <div className={`alert ${resp.kind === 'accepted' ? 'ok' : ''}`}>{resp.text}</div>}
            {p12On() && resp && sent && resp.kind !== 'accepted' && resp.kind !== 'blocked' && <Reasons r={offerReasons(world, club.id, player, sent, av.forSeason)} />}
            <div className="btn-row">
              <button className="btn primary big" disabled={resp?.kind === 'accepted' || resp?.kind === 'blocked'} onClick={() => {
                const r = makeOffer(player.id, t);
                setResp(r);
                setSent(t);
                if (r.demand && (r.kind === 'lowball' || r.kind === 'insulted')) setT((x) => ({ ...x }));
              }}>{info?.myOffer ? 'Angebot ändern' : 'Angebot abgeben'}</button>
              {info?.myOffer ? (
                <button className="btn big" onClick={() => { withdraw(player.id); onClose(); }}>Zurückziehen</button>
              ) : (
                <button className="btn big" onClick={onClose}>Abbrechen</button>
              )}
            </div>
          </>
        )}
    </Sheet>
  );
}

/** P-12 R25: „XY legt viel Wert auf …“ – nach Wissen des Vereins, nur Worte */
function Priorities({ list, name }: { list: string[]; name: string }) {
  if (!list.length) return <p className="nego-why muted small" data-tip="Was einem Spieler wichtig ist, erfahrt ihr über Scouting, Berater und Sportdirektor – bei eigenen Spielern mit der Zeit im Verein">Was {name} wichtig ist, wissen wir noch nicht.</p>;
  return (
    <p className="nego-why small" data-tip="Seine wichtigsten Punkte, so gut ihr ihn kennt">
      <span className="nego-why-label">{name} legt viel Wert auf</span> {list.map((x, i) => <b key={x}>{i ? (i === list.length - 1 ? ' und ' : ', ') : ''}{x}</b>)}
    </p>
  );
}

/** P-12 R25: Rückmeldung zu einem abgegebenen Angebot – was ihm gefällt und was nicht */
function Reasons({ r }: { r: { likes: string[]; dislikes: string[] } }) {
  if (!r.likes.length && !r.dislikes.length) return <p className="nego-why muted small">Der Berater lässt sich nicht in die Karten schauen.</p>;
  return (
    <div className="nego-reasons small">
      {r.likes.length > 0 && <p><span className="win">Ihm gefällt</span> {r.likes.join(', ')}.</p>}
      {r.dislikes.length > 0 && <p><span className="loss">Ihm missfällt</span> {r.dislikes.join(', ')}.</p>}
    </div>
  );
}
