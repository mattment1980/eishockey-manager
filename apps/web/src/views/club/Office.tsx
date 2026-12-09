import type { BizLevel, Club, ClubBusiness, World } from '@ehm/schema';
import { useMemo } from 'react';
import {
  salesPerSeason, marketingCost, fanCarePerSeason, adminPerSeason, mediaTeamCost, mediaOwnIncome, expectedShopSeason, expectedTravel, tripOf,
  equipmentPerSeason, securityCost, businessManager, bizOf, gmAmp, keeperAmp, fixturesOfClub, formatDate,
  BIZ_LEVEL_LABEL, TRAVEL_LABEL, MEDIA_LABEL, CITY_SHOP_LABEL, ONLINE_SHOP_LABEL, KIT_LABEL, DEPT_LABEL, ST, STAFF_ROLE_LABEL, type BusinessPatch, clubOf, CONFIG, investAdviceAll } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { euro } from '../../labels.ts';
import { Scene } from '../../components/Scene.tsx';
import { officeImage } from '../../images.ts';

const LV: BizLevel[] = ['low', 'normal', 'high'];
const r1k = (v: number) => Math.round(v / 1000) * 1000;
const withBiz = (club: Club, b: Partial<ClubBusiness>): Club => ({ ...club, business: { ...bizOf(club), ...b } });

/** Eine Entscheidung mit Stufen: Kosten je Stufe, Wirkung der gewählten Stufe in Worten */
function Choice<K extends string>({ label, tip, value, options, labels, cost, costLabel = '/ Saison', effect, onPick, tour }: {
  label: string; tip?: string; value: K; options: readonly K[]; labels: Record<K, string>;
  cost: (k: K) => number; costLabel?: string; effect: (k: K) => string; onPick: (k: K) => void; tour?: string;
}) {
  return (
    <div className="inv-row" data-tour={tour}>
      <div className="row-between"><b data-tip={tip}>{label}</b><span className="small">{euro(r1k(cost(value)))} {costLabel}</span></div>
      <div className="segmented small-seg">
        {options.map((k) => <button key={k} className={value === k ? 'on' : ''} data-tip={`${euro(r1k(cost(k)))} ${costLabel}`} onClick={() => onPick(k)}>{labels[k]}</button>)}
      </div>
      <p className="muted small">{effect(value)}</p>
    </div>
  );
}

const DEPT_TEXT: Record<'sales' | 'marketing' | 'fans' | 'admin', Record<BizLevel, string>> = {
  sales: {
    low: 'Kaum Vorverkauf und Kundenpflege: weniger Dauerkarten, Einzel- und Firmenkarten bleiben liegen.',
    normal: 'Vorverkauf, Dauerkarten und Gruppenkarten laufen ordentlich.',
    high: 'Aktiver Vertrieb: deutlich mehr Dauerkarten, mehr Einzelkarten, Firmen und Gruppen werden gezielt angesprochen.',
  },
  marketing: {
    low: 'Wenig Werbung: Fans verlieren etwas an Bindung, die Fanbasis bröckelt, weniger Ansehen und Fanshop-Umsatz.',
    normal: 'Werbung im üblichen Rahmen.',
    high: 'Kampagnen in der Stadt: treuere Fans, wachsende Fanbasis, mehr Ansehen bei Sponsoren und mehr Fanshop-Umsatz. Ein guter Presseraum verstärkt das.',
  },
  fans: {
    low: 'Kaum Fanbetreuung: die Stimmung pendelt sich tiefer ein, Preiserhöhungen ärgern mehr, Vorfälle werden wahrscheinlicher.',
    normal: 'Fanbeauftragter und Fanclub-Treffen wie üblich.',
    high: 'Enger Draht zur Kurve: bessere Grundstimmung, weniger Ärger über Preise, weniger Vorfälle in der Halle.',
  },
  admin: {
    low: 'Dünn besetzte Verwaltung: gelegentlich Pannen mit Strafen, Einkauf etwas teurer.',
    normal: 'Verwaltung im üblichen Rahmen, selten eine Panne.',
    high: 'Sorgfältige Verwaltung: fast nie Pannen, günstigerer Einkauf für Spieltag, Ausrüstung und Reisen.',
  },
};

/** K-12 (P-09 Baustein 7): Einschätzung des Geschäftsführers zur nächsten Stufe je Ertragsbereich – als Spanne, je Saison */
const ADVICE_LABEL: Record<string, string> = { sales: 'Vertrieb', marketing: 'Marketing', fans: 'Fanbetreuung', media: 'Medienteam', city: 'Laden in der Stadt', online: 'Online-Shop' };
function InvestAdvice() {
  const { world, club } = useStore();
  const list = useMemo(() => (club && CONFIG.P09.B5 ? investAdviceAll(world, club.id) : []), [world, club]);
  if (!list.length) return null;
  const k = (v: number) => euro(Math.round(v / 1000) * 1000);
  const say = (a: (typeof list)[number]) => a.low > 0 ? `bringt etwa ${k(a.low)} bis ${k(a.high)} mehr, als sie kostet`
    : a.high < 0 ? `kostet etwa ${k(-a.high)} bis ${k(-a.low)} mehr, als sie bringt` : 'könnte sich knapp tragen – schwer zu sagen';
  return (
    <details className="small" data-tour="loc-advice">
      <summary>Einschätzung des Geschäftsführers: nächste Stufe je Bereich (je Saison)</summary>
      <ul>{list.map((a) => <li key={a.area}><b>{ADVICE_LABEL[a.area]}</b>: {say(a)}</li>)}</ul>
      <p className="muted">Schätzungen – je besser der Geschäftsführer, desto enger die Spanne. Fanbasis-Wirkungen sind über einige Jahre gerechnet.</p>
    </details>
  );
}

/** Geschäftsstelle: vier Abteilungen (S-02b) */
export function OfficeCard() {
  const { world, club, setBusiness } = useStore();
  if (!club) return null;
  const b = bizOf(club);
  const gm = businessManager(world, club.id);
  const amp = gmAmp(world, club.id);
  const cost: Record<keyof typeof DEPT_TEXT, (l: BizLevel) => number> = {
    sales: (l) => salesPerSeason(world, withBiz(club, { office: { ...b.office, sales: l } })),
    marketing: (l) => marketingCost(world, withBiz(club, { office: { ...b.office, marketing: l } })),
    fans: (l) => fanCarePerSeason(world, withBiz(club, { office: { ...b.office, fans: l } })),
    admin: (l) => adminPerSeason(world, withBiz(club, { office: { ...b.office, admin: l } })),
  };
  const tips: Record<keyof typeof DEPT_TEXT, string> = {
    sales: 'Kosten nach Plätzen und Heimspielen',
    marketing: 'Kosten nach Stadtgröße und Liga',
    fans: 'Kosten nach Fanbasis und Liga',
    admin: 'Kosten nach Liga, Verträgen (Spieler und Staff) und Umsatz',
  };
  return (
    <section className="card" data-tour="loc-office">
      <Scene img={officeImage('geschaeftsstelle')} className="card-scene" />
      <h3>Geschäftsstelle</h3>
      <p className="muted small">
        {gm ? `Geschäftsführer ${gm.staff.firstName} ${gm.staff.lastName} (Vermarktung ${gm.skill}) ${amp >= 1.15 ? 'holt aus allen Abteilungen spürbar mehr heraus' : amp >= 0.95 ? 'führt die Abteilungen solide' : 'holt aus den Abteilungen wenig heraus'}.`
          : `Ohne ${STAFF_ROLE_LABEL.manager} bringen die Abteilungen weniger – einstellen unter Staff › Markt.`}
      </p>
      <InvestAdvice />
      {(['sales', 'marketing', 'fans', 'admin'] as const).map((d) => (
        <Choice key={d} label={DEPT_LABEL[d]} tip={tips[d]} value={b.office[d]} options={LV} labels={BIZ_LEVEL_LABEL}
          cost={cost[d]} effect={(l) => DEPT_TEXT[d][l]} onPick={(l) => setBusiness({ office: { [d]: l } } as BusinessPatch)} />
      ))}
      <p className="muted small">Kosten laufen monatlich und stehen in der Saisonkalkulation. Treue und Fanbasis ändern sich beim Saisonwechsel.</p>
    </section>
  );
}

/** Medienteam und Fanshop-Verkaufsstellen (S-02b) */
export function MediaShopCard() {
  const { world, club, setBusiness, setStadium } = useStore();
  if (!club) return null;
  const b = bizOf(club);
  const mediaNet = (k: ClubBusiness['media']) => mediaTeamCost(world, withBiz(club, { media: k }));
  const shopWith = (patch: Partial<ClubBusiness['shops']>, arena?: Club['stadium']['shop']) =>
    expectedShopSeason(world, { ...withBiz(club, { shops: { ...b.shops, ...patch } }), stadium: { ...club.stadium, shop: arena ?? club.stadium.shop } });
  return (
    <section className="card" data-tour="loc-media">
      <Scene img={officeImage('medienteam')} className="card-scene" />
      <h3>Medienteam und Fanshop</h3>
      <p className="muted small">Fanshop gesamt: etwa {euro(r1k(shopWith({})))} Gewinn je Saison.</p>
      <Choice label="Medienteam" tip="Kosten nach Stufe und Liga; eigene Einnahmen nach Fanbasis" value={b.media} options={['none', 'small', 'pro'] as const} labels={MEDIA_LABEL}
        cost={mediaNet} effect={(k) => (k === 'none' ? 'Keine eigenen Kanäle: kein eigenes Medienangebot, etwas weniger Ansehen.'
          : k === 'small' ? `Eigene Kanäle mit kleinem Team: Einnahmen etwa ${euro(r1k(mediaOwnIncome(world, withBiz(club, { media: k }))))} je Saison, ab und zu Beiträge im Feed.`
            : `Professionelles Team: Einnahmen etwa ${euro(r1k(mediaOwnIncome(world, withBiz(club, { media: k }))))} je Saison, mehr Ansehen, regelmäßig Beiträge im Feed. Ein guter Presseraum verstärkt das.`)}
        onPick={(k) => setBusiness({ media: k })} />
      <Choice label="Shop in der Halle" tip="Umsatz vor allem an Spieltagen" value={club.stadium.shop} options={['small', 'standard', 'large'] as const}
        labels={{ small: ST.SHOP.small.label, standard: ST.SHOP.standard.label, large: ST.SHOP.large.label }}
        cost={(k) => shopWith({ city: 'none', online: 'none' }, k)} costLabel="Gewinn / Saison" effect={() => 'Größerer Shop: mehr Umsatz, höhere Fixkosten.'} onPick={(k) => setStadium({ shop: k })} />
      <Choice label="Store in der Innenstadt" tip="Miete nach Stadtgröße; verkauft auch unter der Woche" value={b.shops.city} options={['none', 'small', 'flagship'] as const} labels={CITY_SHOP_LABEL}
        cost={(k) => shopWith({ city: k }) - shopWith({ city: 'none' })} costLabel="Gewinn / Saison"
        effect={(k) => (k === 'none' ? 'Kein Laden in der Stadt.' : k === 'small' ? 'Kleiner Laden: Umsatz unter der Woche, etwas mehr Präsenz in der Stadt (Fanbasis).' : 'Flagship-Store: viel Umsatz und Präsenz, aber hohe Miete – lohnt sich nur bei großer Fanbasis.')}
        onPick={(k) => setBusiness({ shops: { city: k } })} />
      <Choice label="Online-Shop" tip="Feste Kosten; Umsatz nach Fanbasis, Marketing verstärkt" value={b.shops.online} options={['none', 'basic', 'pro'] as const} labels={ONLINE_SHOP_LABEL}
        cost={(k) => shopWith({ online: k }) - shopWith({ online: 'none' })} costLabel="Gewinn / Saison"
        effect={(k) => (k === 'none' ? 'Kein Online-Verkauf.' : k === 'basic' ? 'Einfacher Shop: kleiner Zusatzumsatz.' : 'Professioneller Shop mit Werbung und Versand: mehr Umsatz, höhere feste Kosten.')}
        onPick={(k) => setBusiness({ shops: { online: k } })} />
    </section>
  );
}

/** Mannschaftsbetrieb: Reisen und Ausrüstung (S-02b) */
export function TeamOpsCard() {
  const { world, club, setBusiness } = useStore();
  if (!club) return null;
  const b = bizOf(club);
  const keeper = world.staff.find((s) => s.contract?.clubId === club.id && s.role === 'equipmentManager');
  const trips = fixturesOfClub(world, club.id).filter((f) => f.away === club.id && !f.result)
    .map((f) => ({ f, home: clubOf(world, f.home)!, t: tripOf(world, club, clubOf(world, f.home)) }))
    .sort((a, b2) => b2.t.km - a.t.km).slice(0, 4);
  return (
    <section className="card" data-tour="loc-teamops">
      <Scene img={officeImage(b.travel === 'low' ? 'reisen-bus' : b.travel === 'high' ? 'reisen-flug' : 'reisen-hotel')} className="card-scene" />
      <h3>Reisen und Ausrüstung</h3>
      <Choice label="Reise-Leitlinie" tip="Kosten nach der echten Entfernung aller Auswärtsspiele" value={b.travel} options={LV} labels={TRAVEL_LABEL}
        cost={(l) => expectedTravel(world, withBiz(club, { travel: l }))}
        effect={(l) => (l === 'low' ? 'Immer mit dem Bus am Spieltag hin und zurück: billig, aber lange Fahrten kosten Frische, die Stimmung leidet ein wenig.'
          : l === 'normal' ? 'Bus am Spieltag, bei weiten Fahrten mit Übernachtung.' : 'Übernachtung schon bei mittleren Strecken, sehr weite Reisen per Flug: frische Beine und gute Laune, aber teuer.')}
        onPick={(l) => setBusiness({ travel: l })} />
      {trips.length > 0 && (
        <ul className="plain small">
          {trips.map(({ f, home, t }) => (
            <li key={f.id} className="row-between">
              <span>{formatDate(f.date)} · {home.city}</span>
              <span className="muted">{t.km} km · {t.flight ? 'Flug' : t.overnight ? 'Bus + Hotel' : t.fatigue > 0 ? 'Bus am Spieltag (müde Beine)' : 'Bus am Spieltag'} · {euro(r1k(t.cost))}</span>
            </li>
          ))}
        </ul>
      )}
      <Choice label="Ausrüstung" tip="Kosten je Kaderspieler; ein Ausrüster-Sponsor übernimmt je Stufe einen größeren Anteil" value={b.equipment} options={['standard', 'good', 'top'] as const} labels={KIT_LABEL}
        cost={(k) => equipmentPerSeason(world, withBiz(club, { equipment: k }))}
        effect={(k) => (k === 'standard' ? 'Einfaches Material: etwas mehr Verletzungen, die Spieler maulen ein wenig.'
          : k === 'good' ? 'Gutes Material wie bei den meisten Vereinen.' : 'Topmaterial: weniger Verletzungen, zufriedene Spieler; ein Ausrüster-Sponsor übernimmt mehr.')}
        onPick={(k) => setBusiness({ equipment: k })} />
      <p className="muted small">
        {keeper ? `Zeugwart ${keeper.firstName} ${keeper.lastName} ${keeperAmp(world, club.id) >= 1.1 ? 'holt viel aus der Ausrüstung heraus und spart Material' : 'kümmert sich um die Ausrüstung'}.`
          : 'Kein Zeugwart: Die Ausrüstung wirkt schwächer, Material geht schneller kaputt – einstellen unter Staff › Markt.'}
      </p>
    </section>
  );
}

/** Sicherheitsdienst im Stadion (S-02b) */
export function SecurityCard({ world, club, fans }: { world: World; club: Club; fans: number }) {
  const { setBusiness } = useStore();
  const b = bizOf(club);
  const per = (l: BizLevel) => securityCost(withBiz(club, { security: l }), fans, false);
  void world;
  const recent = b.incidents.slice(-4).reverse();
  return (
    <section className="card" data-tour="st-security">
      <Scene img={officeImage(b.sanction === 'ghost' ? 'geisterspiel' : 'sicherheit')} className="card-scene" />
      <h3>Sicherheitsdienst</h3>
      {b.sanction && <p className="warn small"><b>Verbandsurteil:</b> {b.sanction === 'ghost' ? 'Das nächste Heimspiel findet ohne Zuschauer statt.' : 'Beim nächsten Heimspiel bleibt ein Teil der Stehplätze gesperrt.'}</p>}
      <Choice label="Ordner und Security" tip="Kosten je Heimspiel nach Zuschauern; Derbys und Playoffs brauchen mehr" value={b.security} options={LV} labels={BIZ_LEVEL_LABEL}
        cost={per} costLabel="/ Heimspiel" effect={(l) => (l === 'low' ? 'Dünne Besetzung: Pyro und Rangeleien häufiger – Verbandsstrafen, verärgerte Sponsoren, bei Wiederholung Teilsperre oder Geisterspiel.'
          : l === 'normal' ? 'Übliche Besetzung, ab und zu ein Vorfall.' : 'Starke Präsenz: kaum Vorfälle, Familien fühlen sich sicher und kommen lieber.')}
        onPick={(l) => setBusiness({ security: l })} />
      {recent.length > 0 && (
        <ul className="plain small">
          {recent.map((i) => <li key={i.fixtureId} className="row-between"><span>{formatDate(i.date)} · {i.severe ? 'schwerer Vorfall' : 'Vorfall'}</span><span className="muted">Strafe {euro(i.fine)}</span></li>)}
        </ul>
      )}
      <p className="muted small">Gute Fanbetreuung (Verein › Geschäftsstelle) senkt das Risiko zusätzlich.</p>
    </section>
  );
}
