# K-22 fünfter Prüfbericht – Anhang: alle Eingriffe

Stand `435930c0`. Je Eingriff der Diff und die Ausgabe des Tests. Die Quote und die Bewertung stehen im Bericht `ki-ueberarbeitung-pruefbericht-5.md`.

## 00 grober Fehler: Zahl der Plätze 24

`packages/core/src/lead/slotPlan.ts`

```diff
- ...[1, 2, 3].map((n) => ({ id: `DX-${n}`
+ ...[1, 2].map((n) => ({ id: `DX-${n}`
```

- rot: `k22-nachwuchs.test.ts` › reicht das Geld für die „von“-Werte, wird nicht gekürzt, auch wenn es für die Mitte der Spannen fehlt (Prüfbericht 4, Fund 2): AssertionError: expected 0 to be greater than 5000
- rot: `k22-plan.test.ts` › hat für jeden Verein 25 Plätze; jeder Spieler sitzt höchstens auf einem: AssertionError: expected [ …(24) ] to have a length of 25 but got 24

## 01 Sozialabgaben beim Umrechnen in Gehälter weggelassen

`packages/core/src/finance/moneyPlan.ts`

```diff
- const wages = (x: number) => x / (1 + COSTS.SOCIAL);
+ const wages = (x: number) => x;
```

- rot: `k22-abgang.test.ts` › holt einen passenden Vereinslosen bis Saisonende, höchstens für das freie Gehalt, und nur einen: AssertionError: expected false to be true // Object.is equality
- rot: `k22-saisonkosten.test.ts` › steht bei den übrigen Kosten und senkt das Spielerbudget um genau diesen Betrag: AssertionError: expected 125000.92559174082 to be close to 100000, received difference is 25000.925591740815, but expected 50

## 02a Rücklage L68 doppelt abgezogen

`packages/core/src/finance/moneyPlan.ts`

```diff
- const other = inSeason + expectedOtherCosts
+ const other = 2 * inSeason + expectedOtherCosts
```

- rot: `k22-saisonkosten.test.ts` › steht bei den übrigen Kosten und senkt das Spielerbudget um genau diesen Betrag: AssertionError: expected 200000 to be 100000 // Object.is equality

## 02b Rücklage L68 gar nicht abgezogen

`packages/core/src/finance/moneyPlan.ts`

```diff
- const other = inSeason + expectedOtherCosts
+ const other = expectedOtherCosts
```

- rot: `k22-saisonkosten.test.ts` › steht bei den übrigen Kosten und senkt das Spielerbudget um genau diesen Betrag: AssertionError: expected +0 to be 100000 // Object.is equality

## 03 Untergrenze ignoriert, wenn das Konto die Lücke deckt

`packages/core/src/finance/moneyPlan.ts`

```diff
- Math.max(0, bal - withdrawal - st.lower)
+ Math.max(0, bal - withdrawal)
```

- rot: `k22-plan.test.ts` › gibt nie mehr aus als das Spielerbudget, solange der Plan noch sparen kann: AssertionError: expected 21 to be less than or equal to 11.88

## 04a Playoffs eine Runde zu hoch (Chance je Runde)

`packages/core/src/finance/postseason.ts`

```diff
- : { quarterfinal: l.of8, semifinal: l.of4, final: l.of2, title };
+ : { quarterfinal: l.of8, semifinal: l.of8, final: l.of4, title };
```

- rot: `k22-kosten.test.ts` › Prämie: jede Runde mit ihrer Chance, im Erfolgsfall voll, nach Haltung des Vereins: AssertionError: expected 0.925 to be greater than 0.925
- rot: `k22-playoffplan.test.ts` › höheres Ziel, mehr Playoff-Spiele; über die ganze Liga so viele, wie das Format hergibt: AssertionError: expected 1.3829382114849667 to be less than 1.07

## 04b Halbfinal-Heimspiele mit der Chance des Viertelfinals

`packages/core/src/finance/postseason.ts`

```diff
- homes: ch.semifinal * half(f.playoffBestOf)
+ homes: ch.quarterfinal * half(f.playoffBestOf)
```

- rot: `k22-playoffplan.test.ts` › höheres Ziel, mehr Playoff-Spiele; über die ganze Liga so viele, wie das Format hergibt: AssertionError: expected 1.261761285909713 to be less than 1.07
- rot: `k22-playoffplan.test.ts` › Annahme des Managers: jede Runde weiter bringt eine Serie dazu: AssertionError: expected 5.8125 to be close to 2.90625, received difference is 2.90625, but expected 5e-11

## 05 Mäzen zahlt immer den Höchstbetrag

`packages/core/src/club/clubPlan.ts`

```diff
- let backer = 0;
+ let backer = max;
```

- rot: `k22-einnahmen.test.ts` › volles Konto: kein Zuschuss, und auf Bitten auch nichts: AssertionError: expected 2460000 to be +0 // Object.is equality
- rot: `k22-einnahmen.test.ts` › je voller das Konto, desto weniger – nie mehr als sein Höchstbetrag: AssertionError: expected [ 70000, 2460000, 2460000, 2460000 ] to deeply equal [ 2460000, 2460000, 2460000, 70000 ]

## 06a Augustverteilung verteilt das Mai-Geld noch einmal

`packages/core/src/club/surplus.ts`

```diff
- const total = L.stage >= 1 ? 0 : Math.max(0, plan.spare) * gross;
+ const total = L.stage >= 1 ? 0 : Math.max(0, plan.spare) * gross + (late ? plan.invest?.money ?? 0 : 0);
```

- rot: `k22-ablauf.test.ts` › Geld, das nach Mai dazukommt, geht an Halle, Nachwuchs und Betrieb; Mindestkader und Konto bleiben heil, Eskalation bekommt nichts: AssertionError: Kassel Herkules: expected -35188 to be greater than or equal to -5

## 06b ausgegebenes Geld bleibt im Plan als übrig stehen

`packages/core/src/club/surplus.ts`

```diff
- spare: Math.round(plan.spare - less - inv.squad / gross), invest: all,
+ spare: Math.round(plan.spare - inv.squad / gross), invest: all,
```

- kein Test rot

## 07a Co-Trainer nur im Plan streichbar

`packages/core/src/finance/moneyPlan.ts`

```diff
- new Set(o.dropStaff && o.next ? droppableStaff(world, club.id, world.season + 1) : [])
+ new Set(o.dropStaff && o.next ? [...droppableStaff(world, club.id, world.season + 1), ...staffOfClub(world, club.id).filter((s) => s.role === 'assistantCoach' && s.contract!.untilSeason <= world.season)] : [])
```

- rot: `k22-personal.test.ts` › nach dem Saisonwechsel zahlt der Verein genau das Zusatzpersonal, das im Plan steht: AssertionError: c-kas: expected 71000 to be less than or equal to 1

## 07b Co-Trainer nur beim Saisonwechsel streichbar

`packages/core/src/people/staff.ts`

```diff
- droppableStaff(world, id, nextSeason).map((s) => s.id)
+ [...droppableStaff(world, id, nextSeason), ...staffOfClub(world, id).filter((s) => s.role === 'assistantCoach' && s.contract!.untilSeason < nextSeason)].map((s) => s.id)
```

- rot: `k22-personal.test.ts` › nach dem Saisonwechsel zahlt der Verein genau das Zusatzpersonal, das im Plan steht: AssertionError: c-kas: expected 71000 to be less than or equal to 1

## 07c Co-Trainer an beiden Stellen streichbar

`packages/core/src/people/staff.ts`

```diff
- ['sportsDirector', 'manager', 'sponsorManager', 'equipmentManager'];
+ ['sportsDirector', 'manager', 'sponsorManager', 'equipmentManager', 'assistantCoach'];
```

- kein Test rot

## 08 Lücke gegen die Mitte der Spannen

`packages/core/src/club/clubPlan.ts`

```diff
- slotCost(plan.slots, 'from') - slotCost(plan.slots, 'mid') - plan.spare;
+ -plan.spare;
```

- rot: `k22-nachwuchs.test.ts` › reicht das Geld für die „von“-Werte, wird nicht gekürzt, auch wenn es für die Mitte der Spannen fehlt (Prüfbericht 4, Fund 2): AssertionError: expected { rinks: 2, …(19) } to match object { equipment: 'top', center: 2, …(3) } (26 matching properties omitted from actual)

## 09a verkündetes Ziel eine Stufe über dem Planziel

`packages/core/src/club/clubPlan.ts`

```diff
- old?.announced ?? (announce ? plan.goal : undefined)
+ old?.announced ?? (announce ? ORDER[Math.min(4, ORDER.indexOf(plan.goal) + 1)] : undefined)
```

- rot: `k22-planziel.test.ts` › kein Verein verkündet ein Ziel, für das der wirkliche Kader zu schwach ist, und keins über dem Wunschziel: AssertionError: Kassel Herkules: expected 'prePlayoffs' to be 'survival' // Object.is equality
- rot: `k22-planziel.test.ts` › gilt auch für den Manager: AssertionError: expected 'prePlayoffs' to be 'survival' // Object.is equality

## 09b Planziel bei fehlendem Geld eine Stufe zu hoch

`packages/core/src/club/clubPlan.ts`

```diff
- strengthForGoal(S, g) <= real) ?? 'survival'
+ strengthForGoal(S, g) <= real + 1) ?? 'survival'
```

- rot: `k22-planziel.test.ts` › kein Verein verkündet ein Ziel, für das der wirkliche Kader zu schwach ist, und keins über dem Wunschziel: AssertionError: Crimmitschau Panther: expected 1.0043229832440073 to be less than or equal to 0.5
- rot: `k22-planziel.test.ts` › zu teurer Kader: Der Plan rechnet sich nicht schwächer als der Kader ist, das Ziel passt zur wirklichen Stärke: AssertionError: Lindau Hafenlöwen: expected 'title' to be 'semifinal' // Object.is equality

## 10a ein verfügbarer Spieler zählt für mehrere offene Plätze

`packages/core/src/lead/slotPlan.ts`

```diff
- typeof top === 'number' ? top : top[i] ?? 1
+ typeof top === 'number' ? top : top[0] ?? 1
```

- rot: `k22-ablauf.test.ts` › nach der Saisonbilanz plant kein Verein mehr oder stärkere offene Plätze, als Spieler zu haben sind; im Sommer gibt es letzte Gebote: AssertionError: expected 12.9 to be less than or equal to 12.7614

## 10b Vorrat zählt Spieler, die schon anderswo unterschrieben haben

`packages/core/src/lead/slotPlan.ts`

```diff
- !p.youth && !p.nextContract && (!p.contract
+ !p.youth && (!p.contract
```

- kein Test rot

## 10c ein Spieler besetzt zwei Plätze

`packages/core/src/lead/slotPlan.ts`

```diff
-   return { slots: out, extra };
+   const d2 = out.find((s) => !s.playerId && s.line === 'F4'), d1 = out.find((s) => s.playerId && s.line === 'F1');
+   if (d1 && d2) { d2.playerId = d1.playerId; d2.salary = 0; }
+   return { slots: out, extra };
```

- rot: `k22-plan.test.ts` › hat für jeden Verein 25 Plätze; jeder Spieler sitzt höchstens auf einem: AssertionError: expected 15 to be 16

## 11a Höchstgebot beim Nachbessern ignoriert

`packages/core/src/club/planMarket.ts`

```diff
- return Math.min(room, bis >= room ? room : Math.max(bis, valuer(s, slot, candidates(s, g), room).bid(p, aiPerceived(w, clubId, p))) - bonusCost(w, clubId, o.terms.bonus));
+ return room;
```

- kein Test rot

## 11b Höchstgebot beim ersten Gebot ignoriert

`packages/core/src/club/planMarket.ts`

```diff
- return Math.min(room, bis >= room ? bis : Math.max(bis, value.bid(p, seen))); };
+ return room; };
```

- kein Test rot

## 11c hitzige Bieter ohne Grenze

`packages/core/src/club/bid.ts`

```diff
- SP.BID_SHARE[bidder] * costElsewhere
+ (bidder === 2 ? 10 : SP.BID_SHARE[bidder]) * costElsewhere
```

- rot: `k22-gebote.test.ts` › Bietertyp = Anteil am Mehrwert: AssertionError: expected 10.000000000000002 to be close to 1.2, received difference is 8.800000000000002, but expected 0.0000049999999999999996

## 11d keine Grenze je Einzelvertrag

`packages/core/src/club/planMarket.ts`

```diff
- const maxContract = plan.players * SQUAD.MAX_CONTRACT[gd.hedge];
+ const maxContract = plan.players;
```

- kein Test rot

## 12a Zusage vor der ersten gemeinsamen Marktrunde

`packages/core/src/club/marketAi.ts`

```diff
- (!p.contract || w.date >= joint)
+ true
```

- kein Test rot

## 12b neuer Verein in der letzten Runde zugelassen

`packages/core/src/market/offers.ts`

```diff
- if (final && !final.clubs.includes(clubId))
+ if (final && !final.clubs.length)
```

- rot: `k22-ablauf.test.ts` › die drei besten Angebote bleiben, neue Vereine kommen nicht mehr dazu: AssertionError: expected true to be false // Object.is equality

## 13 Vertrag endet, obwohl der Ersatz absagt

`packages/core/src/club/endContract.ts`

```diff
- if (s.in && next?.nextContract?.clubId === c.id) {
+ if (s.in && next && (next.nextContract?.clubId === c.id || !open.has(s.in))) {
```

- rot: `k22-markt.test.ts` › aufgehoben wird erst an dem Tag, an dem ein Neuer zusagt; das Konto deckt die Abfindung: AssertionError: expected false to be true // Object.is equality

## 14a Abgänge ohne Angebot senken den Basispreis nicht

`packages/core/src/market/pricing.ts`

```diff
- recentDeals = [...recentDeals, ...left.deals];
+ 
```

- rot: `k22-preise.test.ts` › L3/L4: ohne Angebot sinkt die Forderung bis −25 %, danach Karriereende oder Ausland; vor November geht niemand: AssertionError: expected 0 to be greater than or equal to 77

## 14b Rabatte zählen als Unterbieten (dealValue)

`packages/core/src/market/stats.ts`

```diff
- return (terms.salary + successBonusValue(world, clubId, terms.bonus)) / (1 - discount);
+ return terms.salary;
```

- rot: `k22-preise.test.ts` › B-40: Treuerabatt und Erfolgsprämie zählen nicht als Unterbieten: AssertionError: pu: expected 0.051587301587301626 to be less than 0.05

## 14c Rabatte zählen als Unterbieten (Aufruf bei der Unterschrift)

`packages/core/src/market/offers.ts`

```diff
- ...recordDeal(world, world.market, p, t.salary, dealValue(world, p, offer.clubId, t)),
+ ...recordDeal(world, world.market, p, t.salary),
```

- kein Test rot

## 15a Nachschub rechnet Vereinslose nicht gegen

`packages/data/src/transition.ts`

```diff
- Math.max(0, open - avail) * willing
+ open * willing
```

- rot: `k22-preise.test.ts` › L4: Nachschub füllt nur Lücken (drei Ligen): weniger als früher, noch weniger bei schlechten Abschlüssen, spielfähige Kader: AssertionError: expected 715 to be less than 289

## 15b Nachschub auch bei schlechten Abschlüssen voll

`packages/data/src/transition.ts`

```diff
- const willing = Math.max(0, Math.min(1, 1 + dealSignal(world, anchors[i] / 10) / (1 - CONFIG.BASE_PRICE.FLOOR)));
+ const willing = 1;
```

- rot: `k22-preise.test.ts` › L4: Nachschub füllt nur Lücken (drei Ligen): weniger als früher, noch weniger bei schlechten Abschlüssen, spielfähige Kader: AssertionError: expected 273 to be less than 273

## 16a verfallene Vorverträge zählen: rosterCount

`packages/core/src/base/leagues.ts`

```diff
- : nextSeasonContract(world, p)?.clubId === clubId
-   )).length;
+ : (p.nextContract ?? (p.contract && !endsWithSeason(world, p) ? p.contract : null))?.clubId === clubId
+   )).length;
```

- rot: `k22-abstieg.test.ts` › verfallene Vorverträge belegen beim Absteiger weder Kaderplatz noch Rolle (Prüfbericht 4, Fund 1): AssertionError: expected 28 to be +0 // Object.is equality

## 16b verfallene Vorverträge zählen: Kadergrenze (rosterCounts)

`packages/core/src/market/offers.ts`

```diff
- const next = nextSeasonContract(world, p);
-       if (next)
+ const next = p.nextContract ?? nextSeasonContract(world, p);
+       if (next)
```

- rot: `k22-abstieg.test.ts` › verfallene Vorverträge belegen beim Absteiger weder Kaderplatz noch Rolle (Prüfbericht 4, Fund 1): AssertionError: expected 'Kader voll' to be null

## 16c verfallene Vorverträge zählen: Rolle (rosterOverall)

`packages/core/src/market/valuation.ts`

```diff
- cur = (now ? x.contract : nextSeasonContract(world, x))?.clubId ?? null;
+ cur = (now ? x.contract : x.nextContract ?? nextSeasonContract(world, x))?.clubId ?? null;
```

- rot: `k22-abstieg.test.ts` › verfallene Vorverträge belegen beim Absteiger weder Kaderplatz noch Rolle (Prüfbericht 4, Fund 1): AssertionError: expected 0.4423220303497235 to be close to 0.5341220303497234, received difference is 0.09179999999999988, but expected 5e-10

## 16d verfallene Vorverträge zählen: Kaderfilter der KI-Runde

`packages/core/src/club/marketAi.ts`

```diff
- forSeason === season ? contractedTo(p, club.id) && !p.loan : nextSeasonContract(w, p)?.clubId === club.id);
+ forSeason === season ? contractedTo(p, club.id) && !p.loan : (p.nextContract ?? nextSeasonContract(w, p))?.clubId === club.id);
```

- kein Test rot

## 17a Abstiegsgefahr endet mit der Hauptrunde

`packages/core/src/club/terms.ts`

```diff
- placeOf(world, clubId) ?? finalPlaceOf(world, clubId);
+ placeOf(world, clubId);
```

- rot: `k22-abstieg.test.ts` › Abstiegsgefahr: ab November nur noch Ligaverträge, vorher und in sicherer Lage nicht, nach der Entscheidung für die neue Liga: AssertionError: expected [] to deeply equal [ 'c-bna', 'c-bon', 'c-cri', …(9) ]
- rot: `k22-messung.test.ts` › Abstiegsgefahr: zählt neue Gebote der letzten drei auch nach der Hauptrunde und meldet jedes ohne Ligavertrag: AssertionError: expected { n: 3, bad: 1, post: 3 } to deeply equal { n: 3, bad: +0, post: 3 }

## 17b Klausel wirkt trotz moveKnown

`packages/core/src/base/leagues.ts`

```diff
- const from = c.moveKnown === season ? to : from0;
+ const from = from0;
```

- rot: `k22-abstieg.test.ts` › nach dem Abstieg unterschrieben: Dieser Abstieg löst nichts aus, der nächste schon (L58): AssertionError: expected null to match object { clubId: 'c-tue', salary: 16000 }
- rot: `k22-abstieg.test.ts` › Absteiger behalten, wen sie nach dem Abstieg verpflichtet haben, auch mit Abstiegsklausel (L58): AssertionError: expected 0 to be greater than 0

## 18a Zwischenspeicher Kadergrenze ohne movesKey

`packages/core/src/market/offers.ts`

```diff
- const key = `${world.season}:${forSeason}:${movesKey(world)}`;
+ const key = `${world.season}:${forSeason}`;
```

- rot: `k22-abstieg.test.ts` › verfallene Vorverträge belegen beim Absteiger weder Kaderplatz noch Rolle (Prüfbericht 4, Fund 1): AssertionError: expected 'Kader voll' to be null

## 18b Zwischenspeicher Rolle ohne movesKey

`packages/core/src/market/valuation.ts`

```diff
- const sKey = `${world.season}:${forSeason}:${movesKey(world)}`;
+ const sKey = `${world.season}:${forSeason}`;
```

- kein Test rot

## 18c Stärkerang merkt sich Spieler nicht als Schlüssel

`packages/core/src/market/valuation.ts`

```diff
- of = [world.players, world.staff,
+ of = [world.staff,
```

- rot: `k22-tempo.test.ts` › laufende Saison: gleiche Werte wie frisch gerechnet: AssertionError: expected 'c-lud' not to be 'c-lud' // Object.is equality
- rot: `k22-tempo.test.ts` › Saisonende: gleiche Werte wie frisch gerechnet: AssertionError: expected 'c-kas' not to be 'c-kas' // Object.is equality

## 18d Abstiegsgefahr bleibt über den Tag hinaus gemerkt (Schlüssel Monat statt Tag)

`packages/core/src/club/terms.ts`

```diff
- const key = `${world.season}:${world.date}:${clubId}`
+ const key = `${world.season}:${world.date.slice(0, 7)}:${clubId}`
```

- kein Test rot

## 18e Abstiegsgefahr: Schlüssel ohne Tabelle (competitions)

`packages/core/src/club/terms.ts`

```diff
- if (!c || c.comps !== world.competitions || c.leagues !== world.leagues)
+ if (!c || c.leagues !== world.leagues)
```

- rot: `k22-abstieg.test.ts` › Abstiegsgefahr: ab November nur noch Ligaverträge, vorher und in sicherer Lage nicht, nach der Entscheidung für die neue Liga: AssertionError: expected [ 'c-bna', 'c-bon', 'c-cri', …(9) ] to deeply equal []

## 18f jede Vereinsänderung gilt als reine Planänderung (clubsKey)

`packages/core/src/base/update.ts`

```diff
-   ({ ...world, clubs: world.clubs.map((c) => (c.id === clubId ? f(c) : c)) });
+   { const clubs = world.clubs.map((c) => (c.id === clubId ? f(c) : c)); planOnly.set(clubs, clubsKey(world)); return { ...world, clubs }; };
```

- rot: `k22-tempo.test.ts` › laufende Saison: gleiche Werte wie frisch gerechnet: AssertionError: expected { …(3) } to deeply equal { …(3) }
- rot: `k22-tempo.test.ts` › Saisonende: gleiche Werte wie frisch gerechnet: AssertionError: expected { …(3) } to deeply equal { …(3) }

## 18g Vorrat am Markt: Schlüssel ohne Saisonende (seasonClosed)

`packages/core/src/lead/slotPlan.ts`

```diff
- const key = `${world.season}:${forSeason}:${seasonClosed(world)}:${world.offseason?.phase ?? ''}`;
+ const key = `${world.season}:${forSeason}`;
```

- kein Test rot

## 19a lead.asked wird zum 1. August nicht geleert

`packages/core/src/flow/economy.ts`

```diff
- dates: null, requests: 0, approved: 0, newcomer: false,
+ dates: null, requests: 0, approved: 0, newcomer: false, ...(prev?.asked ? { asked: prev.asked } : {}),
```

- kein Test rot

## 19b lead.askedPaid wird zum 1. August nicht geleert

`packages/core/src/flow/economy.ts`

```diff
- dates: null, requests: 0, approved: 0, newcomer: false,
+ dates: null, requests: 0, approved: 0, newcomer: false, ...(prev?.askedPaid ? { askedPaid: prev.askedPaid } : {}),
```

- rot: `k22-saisonkosten.test.ts` › gezählt wird, was bezahlt ist: Monate des unterschriebenen Spielers mit Sozialabgaben und gelaufene Lager: AssertionError: expected 25000 to be undefined

## 19c staffCut geht am 1. August verloren

`packages/core/src/club/clubPlan.ts`

```diff
- ...(old?.staffCut && season === world.season ? { staffCut: old.staffCut } : {}), 
+ 
```

- kein Test rot

## 19d moveKnown wird bei der Unterschrift nicht gesetzt

`packages/core/src/market/offers.ts`

```diff
- ...(nextLeagueOf(world, offer.clubId).id !== clubOf(world, offer.clubId)?.leagueId ? { moveKnown: world.season } : {}),
+ 
```

- rot: `k22-abstieg.test.ts` › nach dem Abstieg unterschrieben: Dieser Abstieg löst nichts aus, der nächste schon (L58): AssertionError: expected undefined to be 2026 // Object.is equality
- rot: `k22-abstieg.test.ts` › Absteiger behalten, wen sie nach dem Abstieg verpflichtet haben, auch mit Abstiegsklausel (L58): AssertionError: expected 0 to be greater than 0

## 19e finals bleibt nach der Unterschrift stehen

`packages/core/src/market/offers.ts`

```diff
- finals: Object.fromEntries(Object.entries(world.market.finals).filter(([k]) => k !== p.id)),
+ finals: world.market.finals,
```

- kein Test rot

## 19f Planziel (announced) geht beim Plan am 1. August verloren

`packages/core/src/club/clubPlan.ts`

```diff
- const announced = old?.announced ?? (announce ? plan.goal : undefined);
+ const announced = announce ? old?.announced ?? plan.goal : undefined;
```

- kein Test rot

## 19g youthCut geht mit dem Augustplan verloren

`packages/core/src/club/clubPlan.ts`

```diff
- ...(old?.youthCut ? { youthCut: old.youthCut } : {}),
+ 
```

- kein Test rot

## 20a Aufhebungsvertrag nur für die KI

`packages/core/src/club/endContract.ts`

```diff
- if (!club || !p || p.youth || !contractedTo(p, clubId)) return
+ if (!club || !p || p.youth || !contractedTo(p, clubId) || isHuman(club)) return
```

- kein Test rot

## 20b Abfindung kostet den Manager nichts

`packages/core/src/club/endContract.ts`

```diff
- let w = bookExpense(world, clubId, 'salaries', fee, 'release');
+ let w = isHuman(club) ? world : bookExpense(world, clubId, 'salaries', fee, 'release');
```

- kein Test rot

## 20c Talente aus der Akademie des Managers hören nicht auf

`packages/core/src/market/pricing.ts`

```diff
- const prospect = (p: Player) => k22Market() && !p.contract
+ const prospect = (p: Player) => k22Market() && !(p.youthClub && humanClubIds(w).has(p.youthClub)) && !p.contract
```

- kein Test rot

## 20d verfehltes Planziel kostet nur die KI Vertrauen

`packages/core/src/lead/goalRank.ts`

```diff
- const steps = planned ?
+ const steps = planned && !isHuman(c) ?
```

- kein Test rot

## 20e Klausel nach dem Abstieg (moveKnown) nur bei der KI geschützt

`packages/core/src/market/offers.ts`

```diff
- ...(nextLeagueOf(world, offer.clubId).id !== clubOf(world, offer.clubId)?.leagueId ?
+ ...(!isHuman(clubOf(world, offer.clubId)) && nextLeagueOf(world, offer.clubId).id !== clubOf(world, offer.clubId)?.leagueId ?
```

- kein Test rot

## 20f Augustplan ändert den Gehaltsrahmen des Managers

`packages/core/src/club/clubPlan.ts`

```diff
- (final.has(c.id) && c.controller.type === 'ai' ? applyFrame(c) : c)
+ (final.has(c.id) ? applyFrame(c) : c)
```

- kein Test rot

## 20g Final- und Meisterprämien fehlen im Budget des Managers

`packages/core/src/finance/moneyPlan.ts`

```diff
- isHuman(club) ? b : { playoffs: b.playoffs }
+ { playoffs: b.playoffs }
```

- kein Test rot

## 20h Mannschaftsprämie fehlt im Budget des Managers

`packages/core/src/finance/moneyPlan.ts`

```diff
- success += teamBonusCost(club, goal, roundChance(world, club, goal));
+ if (!isHuman(club)) success += teamBonusCost(club, goal, roundChance(world, club, goal));
```

- kein Test rot

## 21a kmUseSep rechnet mit dem 31. Juli (falscher Stichtag)

`packages/data/src/lab/money.ts`

```diff
- kmUseSep: usedShare(rows, 'useSep')
+ kmUseSep: usedShare(rows, 'useJul')
```

- rot: `k22-messung.test.ts` › Zielzeilen: Nutzung als Summe über die Liga, vier Reichste nach Einnahmen, Zerlegung geht auf: AssertionError: expected 80 to be close to 92.85714285714286, received difference is 12.857142857142861, but expected 0.0000049999999999999996
- rot: `k22-messung.test.ts` › Fund 5, Entscheidung 2: gemeinsames Wachstum steht als eigene Zeile da, ohne Ziel: AssertionError: expected NaN to be less than 90

## 21b kmOverSep: Gehälter und Budget vertauscht

`packages/data/src/lab/money.ts`

```diff
- ([a, b]) => a > 1.05 * b), kmOverEnd
+ ([a, b]) => b > 1.05 * a), kmOverEnd
```

- rot: `k22-messung.test.ts` › Zielzeilen: Nutzung als Summe über die Liga, vier Reichste nach Einnahmen, Zerlegung geht auf: AssertionError: expected 28.571428571428573 to be close to 71.42857142857143, received difference is 42.85714285714286, but expected 0.0000049999999999999996

## 21c kmPlanMed: Vorzeichen (Plan minus Konto)

`packages/data/src/lab/money.ts`

```diff
- (100 * (r.end - r.planEnd!))
+ (100 * (r.planEnd! - r.end))
```

- kein Test rot

## 21d kmPlanMed/kmPlanLow: erwartetes Konto ohne die Rücklage L68

`packages/data/src/lab/money.ts`

```diff
- planEnd: c.lead ? c.lead.planEnd - (p?.money.inSeason ?? 0) : null
+ planEnd: c.lead ? c.lead.planEnd : null
```

- kein Test rot

## 21e kmLower misst gegen die Obergrenze

`packages/data/src/lab/money.ts`

```diff
- kmLower: share(rows.filter((r) => r.lower !== null), (r) => r.end < r.lower!)
+ kmLower: share(rows.filter((r) => r.lower !== null), (r) => r.end < r.upper!)
```

- kein Test rot

## 21f ksBonus: Zähler und Nenner vertauscht

`packages/data/src/lab/squadValues.ts`

```diff
- ksBonus: sum(joined, (x) => x.c.upside ?? 0) / (sum(joined, (x) => x.m.src.sponsorBonus ?? 0) || NaN)
+ ksBonus: sum(joined, (x) => x.m.src.sponsorBonus ?? 0) / (sum(joined, (x) => x.c.upside ?? 0) || NaN)
```

- kein Test rot

## 21g Absteigerzeilen zählen die Aufsteiger (falsche Liga)

`packages/data/src/lab/squadValues.ts`

```diff
- const down = rows.filter((r) => r.prev && r.prev < lv && r.sep)
+ const down = rows.filter((r) => r.prev && r.prev > lv && r.sep)
```

- rot: `k22-messung.test.ts` › S5-L1: Zuteilungen an Absteiger stehen für sich, Überzahlen misst am Marktpreis des Spielers: AssertionError: expected NaN to be 9 // Object.is equality

## 21h ksRest geteilt durch das Falsche (Zähler/Nenner vertauscht)

`packages/data/src/lab/squadValues.ts`

```diff
- ksRest: pct(sum(sep, (r) => Math.max(0, r.sep.rest)), sum(sep, (r) => r.sep.players))
+ ksRest: pct(sum(sep, (r) => r.sep.players), sum(sep, (r) => Math.max(0, r.sep.rest)))
```

- rot: `k22-messung.test.ts` › Fund 6: ein Fehlbetrag im Plan bleibt negativ und hat eine eigene Zeile: AssertionError: expected 2000 to be close to 5, received difference is 1995, but expected 0.5

## 21i ksGoalDown gegen das Planziel im August statt im Mai

`packages/data/src/lab/squadValues.ts`

```diff
- ksGoalDown: share(promised, (r) => r.final! < r.announced!)
+ ksGoalDown: share(promised, (r) => r.final! < (r.goal ?? 0))
```

- rot: `k22-messung.test.ts` › Fund 7: das endgültige Ziel wird mit dem im Mai verkündeten verglichen: AssertionError: expected +0 to be 100 // Object.is equality

## 21j kmSurplus mit Zuschüssen im Umsatz (falscher Nenner)

`packages/data/src/lab/money.ts`

```diff
- (v > 0 && c !== 'subsidy' ? v : 0)
+ (v > 0 ? v : 0)
```

- kein Test rot

## 21k kmMinus zählt Vereine im Plus

`packages/data/src/lab/money.ts`

```diff
- kmMinus: share(rows, (r) => r.end < 0)
+ kmMinus: share(rows, (r) => r.end > 0)
```

- rot: `k22-messung.test.ts` › S5-L1: Trainingslager, Strafen, Prämien und Abfindungen je Liga vom Umsatz: AssertionError: expected [ 1.25, 2, +0 ] to deeply equal [ 1.25, 2, 100 ]

## 21l ksSlots zählt die geplanten statt der belegten Plätze

`packages/data/src/lab/squads.ts`

```diff
- slots: p.slots.filter((s) => s.playerId && ids.has(s.playerId)).length
+ slots: p.slots.length
```

- rot: `k22-messung.test.ts` › kleinere Punkte: belegte Plätze ohne offene Gebote, Steigung je Saison, Mäzene ohne Zuschuss, gemessenes Vertrauen, Förderspieler, dauerhaftes Geld vom Gebot: AssertionError: expected 25 to be 24 // Object.is equality

## 22a k22-aus ohne SALARY.GOALIE

`packages/data/src/lab/presets.ts`

```diff
- 'SALARY.GOALIE': 1, 
+ 
```

- rot: `k22-messung.test.ts` › setzt jeden Stellwert, den K-22 geändert hat, auf den Stand davor und danach wieder zurück: AssertionError: SALARY.GOALIE: expected 1.6 to deeply equal 1

## 22b k22-aus ohne MARKET_VALUE.SPREAD

`packages/data/src/lab/presets.ts`

```diff
- 'K22.MARKET': false, 'MARKET_VALUE.SPREAD': 1,
+ 'K22.MARKET': false,
```

- rot: `k22-messung.test.ts` › setzt jeden Stellwert, den K-22 geändert hat, auf den Stand davor und danach wieder zurück: AssertionError: MARKET_VALUE.SPREAD: expected 0.5 to deeply equal 1

## 22c Regression: Saisons um eins verschoben

`packages/sim/src/regression.ts`

```diff
- r.data.slice(0, seasons)
+ r.data.slice(1, seasons + 1)
```

- kein Test rot

## 22d Regression: Welten vertauscht zugeordnet

`scripts/regression.ts`

```diff
- worlds: at.map((i) => r.worlds[i])
+ worlds: at.map((i) => r.worlds[r.worlds.length - 1 - i])
```

- kein Test rot

## 22e Regression: verschobene Zeilen nie gemeldet

`packages/sim/src/regression.ts`

```diff
- outside: p.lo > 0 || p.hi < 0
+ outside: p.lo > 0 && p.hi < 0
```

- kein Test rot

## 22f Regression: schlechtere Ampel nie gemeldet

`packages/sim/src/regression.ts`

```diff
- RANK[x.ampel] > RANK[row.ampel]
+ RANK[x.ampel] < RANK[row.ampel]
```

- kein Test rot

## E01 Abfindung nach vollzogenem Austausch nicht vom freigegebenen Betrag abgezogen

`packages/core/src/club/endContract.ts`

```diff
- if (!r.error) severance = Math.max(0, severance - fee);
+ 
```

- kein Test rot

## E02 Mehrjahresvertrag aus Einjahresgeld (erstes Gebot)

`packages/core/src/club/planMarket.ts`

```diff
- if (terms.years > 1 && terms.salary > s.longLeft) terms = { ...terms, years: 1 };
+ 
```

- kein Test rot

## E03 Mehrjahresvertrag aus Einjahresgeld (letztes Gebot)

`packages/core/src/club/planMarket.ts`

```diff
- o.terms.years > 1 && more > s.longLeft ? 1 : o.terms.years };
+ o.terms.years };
```

- kein Test rot

## E04 Vereine planen mit Gewichten des endgültigen Ziels (Kader 60 %)

`packages/core/src/club/clubPlan.ts`

```diff
- const ranks = goalRanks(view, view.clubs.filter((c) => c.matchplan), GOAL_WEIGHTS.PLAN);
+ const ranks = goalRanks(view, view.clubs.filter((c) => c.matchplan), GOAL_WEIGHTS.FINAL);
```

- kein Test rot

## E05 Absteiger planen im Mai mit den Stärken der alten Liga

`packages/core/src/club/clubPlan.ts`

```diff
- strengths(view.clubs[i].leagueId), ranks)
+ strengths(world.clubs[i].leagueId), ranks)
```

- kein Test rot

## E06 Mäzenzuschuss: Buchung folgt nicht dem Plan

`packages/core/src/club/clubPlan.ts`

```diff
- backer: { ...c.backer, grant },
+ 
```

- kein Test rot

## E07 Mannschaftsprämie und Lager fehlen im erwarteten Kontostand

`packages/core/src/flow/economy.ts`

```diff
- balance + inc.total - budget - successBonus - extra);
+ balance + inc.total - budget - successBonus);
```

- kein Test rot

## E08 offene Plätze geben ihr „von“ frei (Gerüst darf alles ausgeben)

`packages/core/src/club/planMarket.ts`

```diff
- const room = Math.min(maxContract, s.left - (s.openFrom - slot.from));
+ const room = Math.min(maxContract, s.left);
```

- kein Test rot

## E09 jüngste Saison zählt beim Sponsorenerfolg am wenigsten

`packages/core/src/marketing/marketValue.ts`

```diff
- club.goalRecord.slice(0, MV.SUCCESS_WEIGHTS.length).reduce(
+ club.goalRecord.slice(0, MV.SUCCESS_WEIGHTS.length).reverse().reduce(
```

- kein Test rot

## E10 Sparstufe 1: Verein füllt über die Mindestbesetzung

`packages/core/src/club/planMarket.ts`

```diff
- const capped = club.lead!.stage >= 1 || club.finances.frozen,
+ const capped = club.lead!.stage >= 2 || club.finances.frozen,
```

- kein Test rot

## E11 Karriereende erst mit 32 (Grenze um eins)

`packages/core/src/market/basePrice.ts`

```diff
- gone.filter((p) => marketAge(p.birthDate, world.date) < BP.RETIRE_AGE)
+ gone.filter((p) => marketAge(p.birthDate, world.date) <= BP.RETIRE_AGE)
```

- kein Test rot

## E12 Umplanung im August: Abzug für Halle und Nachwuchs fehlt im Gehaltsrahmen

`packages/core/src/club/surplus.ts`

```diff
- ...(late ? { finances: { ...c.finances, salaryBudget: Math.min(c.finances.salaryBudget, round10k(plan.frame - taken / (1 + COSTS.SOCIAL))) } } : {}),
+ 
```

- rot: `k22-ablauf.test.ts` › Geld, das nach Mai dazukommt, geht an Halle, Nachwuchs und Betrieb; Mindestkader und Konto bleiben heil, Eskalation bekommt nichts: AssertionError: Kassel Herkules: expected 3590000 to be less than or equal to 3458481

## E13 Antrag zählt als bezahlt, solange der Spieler irgendwo unter Vertrag steht

`packages/core/src/flow/economy.ts`

```diff
- (p && contractedTo(p, c.id) ? x.cost / 12 : 0)
+ (p?.contract ? x.cost / 12 : 0)
```

- rot: `k22-saisonkosten.test.ts` › gezählt wird, was bezahlt ist: Monate des unterschriebenen Spielers mit Sozialabgaben und gelaufene Lager: AssertionError: expected 231250 to be close to 25000, received difference is 206250, but expected 5e-7

## E14 Sponsoren der Absteiger: Angebote nach der alten Liga (L42)

`packages/core/src/marketing/sponsors/season.ts`

```diff
- const id = nextLeagueOf(world, club.id).id;
+ const id = club.leagueId;
```

- kein Test rot

## E15 Eskalierter Verein plant nicht neu

`packages/core/src/club/clubPlan.ts`

```diff
- else if ((c.lead?.stage ?? 0) >= 1 && (c.lead!.stageSince ?? '') > p.date.slice(0, 7) && month > p.date.slice(0, 7))
+ else if ((c.lead?.stage ?? 0) >= 9)
```

- kein Test rot

## E16 Pflichtplätze ab Juli werden nicht gefüllt (L38)

`packages/core/src/club/planMarket.ts`

```diff
- const late = !inSeason && w.date >= `${forSeason}-${SP.MUST_FROM}`;
+ const late = false;
```

- kein Test rot

## E17 Dynastie: Vertrauensverlust nur bei der KI

`packages/core/src/club/dynasty.ts`

```diff
- boardConfidence: Math.max(0, x.boardConfidence - dynastyCost(d.titles))
+ boardConfidence: isHuman(x) ? x.boardConfidence : Math.max(0, x.boardConfidence - dynastyCost(d.titles))
```

- kein Test rot

## E18 Austausch bricht die U23-Regel (Prüfung entfällt)

`packages/core/src/club/squadPlan.ts`

```diff
- if (fee > left || youngOpen(ps.filter((x) => x.id !== p.id)) > youngOpen(ps)) return [];
+ if (fee > left) return [];
```

- kein Test rot

## E19 Rücklage auch in der Sparstufe

`packages/core/src/finance/forecast.ts`

```diff
- if (club.lead?.stage) return 0;
-   let paid
+ let paid
```

- rot: `k22-saisonkosten.test.ts` › Schnitt der letzten drei Saisons im Verhältnis zum Umsatz; ohne Bücher und in einer Sparstufe 0: AssertionError: expected 100000 to be +0 // Object.is equality

## E20 Ersatz für Abgänge: auch deutlich schwächere (Vorzeichen)

`packages/core/src/club/leavers.ts`

```diff
- c.seen >= x.q - SQUAD.REPLACE_WITHIN * 10 && c.seen > last
+ c.seen >= x.q - SQUAD.REPLACE_WITHIN * 100
```

- rot: `k22-abgang.test.ts` › zu schwache Vereinslose, Eskalation oder Wechselschluss: kein Ersatz: AssertionError: expected [ { id: 'o1-p1aa-c-str', …(7) } ] to deeply equal []
