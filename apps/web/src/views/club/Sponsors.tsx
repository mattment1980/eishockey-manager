import { useState } from 'react';
import type { SponsorDeal, SponsorOffer, SponsorBonus, LeagueClause } from '@ehm/schema';
import { SLOT, SLOT_ORDER, TYPE, BONUS_LABEL, SPON, activeDeals, dealOf, sponsorAnnual, openSponsorTermine, businessManager, offerValue, seasonLabel, SPONSOR_LABEL, marketRating, loyaltyText, SPON_LOYALTY } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { euro } from '../../labels.ts';
import { fmtK } from '@ehm/core';
import { SponsorLogo, SponsorShowcase } from '../../components/SponsorLogo.tsx';

const STRATEGY = { safe: 'Sicheres Geld', balanced: 'Ausgewogen', bonus: 'Hohe Boni' } as const;
const tk = (v: number) => fmtK(v);

function Bonuses({ list }: { list: SponsorBonus[] }) {
  if (!list.length) return <span className="muted small">keine Boni</span>;
  return (
    <span className="sp-bonuses">
      {list.map((b, i) => (
        <span key={i} className="tag" data-tip={b.kind === 'attendance' ? `Zuschauerschnitt mindestens ${Math.round((b.threshold ?? 0) * 100)} % der Halle` : BONUS_LABEL[b.kind]}>
          {BONUS_LABEL[b.kind]}{b.kind === 'attendance' ? ` ≥ ${Math.round((b.threshold ?? 0) * 100)} %` : ''}: +{tk(b.amount)}
        </span>
      ))}
    </span>
  );
}

/** Verein › Sponsoren: Flächen, Partner, Angebote und Verhandlungen */
export function SponsorsView() {
  const { world, club, setSponsorPolicy } = useStore();
  if (!club) return null;
  const season = world.season;
  const deals = activeDeals(club, season);
  const fix = sponsorAnnual(club, season);
  const bonusMax = deals.reduce((s, d) => s + d.bonuses.reduce((a, b) => a + b.amount, 0), 0);
  const termineOpen = openSponsorTermine(club, season);
  const termineAll = deals.reduce((s, d) => s + d.termine, 0);
  const gm = businessManager(world, club.id);
  const offers = club.sponsors.offers;
  const nextSeason = world.offseason ? season + 1 : season;

  return (
    <div className="stack">
      <section data-tour="sp-kpis" className="kpis">
        <div className="kpi" data-tip="Summe der Grundbeträge pro Saison (Business-Club schwankt mit der Sponsorenstimmung)"><span>Sponsoring fix</span><strong>{euro(Math.round(fix))}</strong></div>
        <div className="kpi" data-tip="Alle Boni zusammen, wenn jedes Ziel erreicht wird"><span>Boni möglich</span><strong>{euro(bonusMax)}</strong></div>
        <div className="kpi" data-tip="Pflichttermine der Partner in dieser Saison. Erfüllt werden sie mit der Spieltagsaktion „Business-Spieltag“ (Verein › Zuschauer) und dem Termin „Werbedreh“ beim Wochenstart. Fehlende Termine kosten am Saisonende Zufriedenheit."><span>Pflichttermine offen</span><strong className={termineOpen > 0 ? '' : 'up'}>{termineOpen} von {termineAll}</strong></div>
        <div className="kpi"><span>Sponsoren-Stimmung</span><strong>{SPONSOR_LABEL(club.mood.sponsors)} ({Math.round(club.mood.sponsors)})</strong></div>
      </section>

      <MarketValueCard />

      <section data-tour="sp-partners" className="card">
        <div className="row-between">
          <h3>Eure Partner im Blick</h3>
          <span className="muted small">{deals.length} von {SLOT_ORDER.length} Flächen belegt{world.offseason ? ` · Stand ${seasonLabel(season)}` : ''}</span>
        </div>
        <SponsorShowcase club={club} season={season} />
      </section>

      <section data-tour="sp-manager" className="card">
        <div className="row-between">
          <h3>Geschäftsführer</h3>
          {gm && <span className="muted small">{gm.staff.firstName} {gm.staff.lastName} · Vermarktung {gm.skill}</span>}
        </div>
        {gm ? (
          <>
            <label className="check small">
              <input type="checkbox" checked={club.sponsors.delegate} onChange={(e) => setSponsorPolicy({ delegate: e.target.checked })} />
              Der Geschäftsführer verhandelt und unterschreibt selbst (nach der Leitlinie unten)
            </label>
            <div className="segmented small-seg">
              {(Object.keys(STRATEGY) as (keyof typeof STRATEGY)[]).map((k) => (
                <button key={k} className={club.sponsors.strategy === k ? 'on' : ''} onClick={() => setSponsorPolicy({ strategy: k })}>{STRATEGY[k]}</button>
              ))}
            </div>
            <p className="muted small">Ein guter Geschäftsführer holt mehr aus Verhandlungen heraus – auch wenn du selbst verhandelst, hebt er die Schmerzgrenze der Partner leicht an.</p>
          </>
        ) : (
          <p className="small">Kein Geschäftsführer angestellt – du verhandelst selbst. Kandidaten findest du im Reiter <b>Staff</b> auf dem Staff-Markt. Offene Flächen unterschreibt sonst zum Saisonwechsel der Vorstand (sicheres Geld, ohne Verhandlung).</p>
        )}
      </section>

      {offers.length > 0 && <p className="alert small">{offers.length} {offers.length === 1 ? 'Angebot wartet' : 'Angebote warten'} auf eine Entscheidung{world.offseason ? ' – Verträge gelten ab der neuen Saison' : ''}.</p>}

      {SLOT_ORDER.map((slot) => {
        const deal = dealOf(club, slot, season);
        const nextDeal = world.offseason ? dealOf(club, slot, nextSeason) : deal;
        const slotOffers = offers.filter((o) => o.slot === slot).sort((a, b) => offerValue(b) - offerValue(a));
        return (
          <section key={slot} className={`card sp-slot${!deal ? ' empty' : ''}`} data-tour={slot === SLOT_ORDER[0] ? 'sp-slot' : undefined}>
            <div className="row-between">
              <div>
                <h3>{SLOT[slot].label}</h3>
                <div className="muted small">{SLOT[slot].area} · üblicher Anteil {Math.round(SLOT[slot].share * 100)} % des Sponsorings</div>
              </div>
              {deal && deal.untilSeason <= season && <span className="tag warn-tag">läuft aus</span>}
              {!deal && <span className="tag">frei</span>}
            </div>
            {deal && <DealRow d={deal} />}
            {world.offseason && nextDeal && nextDeal !== deal && <p className="small">Ab {seasonLabel(nextSeason)}: <b>{nextDeal.name}</b> ({tk(nextDeal.base)} pro Saison)</p>}
            {slotOffers.map((o) => <OfferRow key={`${o.id}-${o.round}`} o={o} />)}
          </section>
        );
      })}
      <p className="muted small">Pflichttermine erledigst du mit der Spieltagsaktion „Business-Spieltag“ (Verein › Zuschauer) oder dem Termin „Werbedreh“ beim Wochenstart (Reiter Woche). Boni werden nach der Saison ausgezahlt.</p>
    </div>
  );
}

/** Ligaklausel (P-06): Kurztext und Erklärung */
const CLAUSE: Record<LeagueClause, { label: string; tip: string }> = {
  adjust: { label: 'Ligaanpassung', tip: 'Bei einem Auf- oder Abstieg folgt der Betrag dem Niveau der neuen Liga.' },
  leagueOnly: { label: 'Nur diese Liga', tip: 'Der Vertrag gilt nur in der aktuellen Liga und endet mit einem Auf- oder Abstieg.' },
  none: { label: 'Fester Betrag', tip: 'Der Betrag bleibt bei einem Ligawechsel gleich – nach einem Aufstieg wenig, nach einem Abstieg viel wert.' },
};

function DealRow({ d }: { d: SponsorDeal }) {
  const { world } = useStore();
  const sat = Math.round(d.satisfaction);
  const tone = sat >= 65 ? 'hi' : sat >= 45 ? 'mid' : sat >= 25 ? 'lo' : 'bad';
  return (
    <div className="sp-deal">
      <div className="sp-deal-head">
        <SponsorLogo type={d.type} name={d.name} size={30} /> <span className="tag" data-tip={TYPE[d.type].wants}>{TYPE[d.type].label}</span>
        {d.relegationExit && <span className="tag" data-tip={`Der Partner steigt bei einem Abstieg aus – außer er ist sehr treu (Loyalität ab ${SPON_LOYALTY.STAY_AFTER_RELEGATION})`}>Abstiegsklausel</span>}
        <span className="tag" data-tip={CLAUSE[d.leagueClause ?? 'none'].tip}>{CLAUSE[d.leagueClause ?? 'none'].label}</span>
        <span className="tag sp-loyal" data-tip="Treue wächst über die Jahre aus der Zufriedenheit – bei Mittelständlern schnell, bei Konzernen kaum. Treue Partner zahlen bei der Verlängerung mehr, verzeihen Durststrecken und bleiben eher nach einem Abstieg.">{loyaltyText(d.loyalty)}{d.since !== undefined && d.since < world.season ? ` · seit ${d.since}` : ''}</span>
      </div>
      <div className="sp-deal-grid small">
        <span><span className="muted">Grundbetrag</span> <b>{tk(d.base)}</b>/Saison</span>
        <span><span className="muted">bis</span> {seasonLabel(d.untilSeason)}</span>
        <span data-tip="Pflichttermine in dieser Saison (erledigt / vereinbart)"><span className="muted">Termine</span> {d.termineDone}/{d.termine}</span>
        <span className="sp-sat" data-tip={`Zufriedenheit ${sat} – unter ${SPON.QUIT_BELOW} kündigt der Partner. ${TYPE[d.type].wants}.`}>
          <span className="muted">Zufriedenheit</span>
          <span className="attr-bar"><span className={tone} style={{ width: `${sat}%` }} /></span>
        </span>
      </div>
      <Bonuses list={d.bonuses} />
    </div>
  );
}

function OfferRow({ o }: { o: SponsorOffer }) {
  const { acceptSponsor, rejectSponsor, negotiateSponsor } = useStore();
  const [open, setOpen] = useState(false);
  const [base, setBase] = useState(Math.round((o.base * 1.1) / 1000) * 1000);
  const [termine, setTermine] = useState(o.termine);
  const [clause, setClause] = useState<LeagueClause>(o.leagueClause ?? 'none');
  const final = o.round >= SPON.MAX_ROUNDS;
  return (
    <div className="sp-offer">
      <div className="sp-deal-head">
        <span className="muted small">Angebot</span> <SponsorLogo type={o.type} name={o.name} size={30} /> <span className="tag" data-tip={TYPE[o.type].wants}>{TYPE[o.type].label}</span>
        {o.relegationExit && <span className="tag" data-tip="Der Partner steigt bei einem Abstieg aus">Abstiegsklausel</span>}
        <span className="tag" data-tip={CLAUSE[o.leagueClause ?? 'none'].tip}>{CLAUSE[o.leagueClause ?? 'none'].label}</span>
        <span className="muted small">· Runde {o.round}/{SPON.MAX_ROUNDS}</span>
      </div>
      <div className="sp-deal-grid small">
        <span><span className="muted">Grundbetrag</span> <b>{tk(o.base)}</b>/Saison</span>
        <span><span className="muted">Laufzeit</span> {o.years} {o.years === 1 ? 'Saison' : 'Saisons'}</span>
        <span><span className="muted">Pflichttermine</span> {o.termine} pro Saison</span>
      </div>
      <Bonuses list={o.bonuses} />
      {o.reply && <p className="small sp-reply">„{o.reply}“</p>}
      <div className="sp-actions">
        <button className="btn small primary" onClick={() => acceptSponsor(o.id)}>Annehmen</button>
        {!final && <button className="btn small" onClick={() => setOpen(!open)}>{open ? 'Abbrechen' : 'Verhandeln …'}</button>}
        <button className="btn ghost small" onClick={() => rejectSponsor(o.id)}>Ablehnen</button>
      </div>
      {open && !final && (
        <div className="sp-negotiate small">
          <label>Grundbetrag fordern{' '}
            <select className="select" value={base} onChange={(e) => setBase(Number(e.target.value))}>
              {[1, 1.05, 1.1, 1.15, 1.2, 1.3, 1.4].map((f) => { const v = Math.round((o.base * f) / 1000) * 1000; return <option key={f} value={v}>{tk(v)} ({f === 1 ? 'wie angeboten' : `+${Math.round((f - 1) * 100)} %`})</option>; })}
            </select>
          </label>
          <label>Pflichttermine{' '}
            <select className="select" value={termine} onChange={(e) => setTermine(Number(e.target.value))}>
              {Array.from({ length: o.termine + 2 }, (_, i) => i).map((n) => <option key={n} value={n}>{n}{n < o.termine ? ' (weniger – kostet Spielraum)' : n > o.termine ? ' (mehr – gibt Spielraum)' : ''}</option>)}
            </select>
          </label>
          <label data-tip="Was beim Auf- oder Abstieg mit dem Vertrag passiert. Eine andere Klausel als die vorgeschlagene kostet etwas Spielraum.">Ligaklausel{' '}
            <select className="select" value={clause} onChange={(e) => setClause(e.target.value as LeagueClause)}>
              {(Object.keys(CLAUSE) as LeagueClause[]).map((k) => <option key={k} value={k}>{CLAUSE[k].label}{k === (o.leagueClause ?? 'none') ? ' (Vorschlag)' : ''}</option>)}
            </select>
          </label>
          <button className="btn small primary" onClick={() => { negotiateSponsor(o.id, { base, termine, clause }); setOpen(false); }}>Forderung stellen</button>
          <span className="muted">Je höher die Forderung, desto größer das Risiko, dass der Partner abspringt. Nach der 3. Runde gilt sein letztes Wort.</span>
        </div>
      )}
    </div>
  );
}

const EFFECT_ICON = { plus: '▲', neutral: '●', minus: '▼' } as const;
const EFFECT_TEXT = { plus: 'stärkt', neutral: 'neutral', minus: 'bremst' } as const;

/** Marktwert nur qualitativ (Entscheidung Matthias): Stufe und was ihn stärkt oder bremst – keine Zahlen */
export function MarketValueCard() {
  const { world, club } = useStore();
  if (!club) return null;
  const r = marketRating(world, club);
  return (
    <section className={`card market-value lvl-${r.level}`} data-tour="market-value">
      <div className="row-between"><h3>Ansehen bei Sponsoren</h3><b className="mv-level">{r.label}</b></div>
      <p className="small">{r.text}</p>
      <ul className="plain mv-factors">
        {r.factors.map((f) => (
          <li key={f.key} className={`mv-${f.effect}`}><i aria-hidden="true">{EFFECT_ICON[f.effect]}</i><b>{f.label}</b><span className="muted small">{f.note} · {EFFECT_TEXT[f.effect]}</span></li>
        ))}
      </ul>
      <p className="muted small">Danach richten sich alle Angebote – und über die Einnahmen der Etat. Fanbasis und Erfolg verändern das Ansehen über die Jahre.</p>
    </section>
  );
}
