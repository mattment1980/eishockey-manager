# Kommentar neu – Textbausteine für Zeitlupe und laufenden Ticker (K-08 / A-12 e)

Stand: 06.12.2026 · Vorbereitung, **noch nicht eingebaut**. Eingebunden wird erst mit dem Bau von K-08/A-12 (Teil e).
Grundlage: Projekt `a12-szenenformat.md` (Szenenformat) und `a12-anbindung.md` (Schritt 4, Block 1 und 2).
Format wie `packages/core/src/commentary/catalog.ts`: Je Schlüssel eine Liste. Ein Eintrag ist ein Satz oder `{ t, if, not, w, once }`.
Die Blöcke unten lassen sich beim Bau 1:1 in `CATALOG` übernehmen.

## Einbau-Hinweise

- **Zeitlupe** (`zl.*`): Sie läuft vom Scheibengewinn bis zum Abschluss. Je Eintrag des Szenenprotokolls kommt ein Satz, in dieser Reihenfolge:
  1. `zl.gewinn.*` oder `zl.konter.*`
  2. je Szene `zl.szene.<scene>.<ausgang>`, bei `mismatch: true` stattdessen `zl.unterschied.<grund>`
  3. Pass vor dem Schuss: weiter `sc.pass`
  4. `zl.schuss.<art>`
  5. Ausgang: `zl.tor` / `zl.parade` / `zl.vorbei` / `zl.geblockt`
  6. bei Abpraller `zl.nachschuss`, danach wieder 4–5
  7. bei Patzer `zl.patzer` statt `zl.tor`
  8. Danach höchstens ein Zusatzsatz: `tk.goalAdd` (heutige Lagen) oder `zl.eigenschaft.*`
- Die **Schussart** liefert die Engine nicht. Der Erzähler wählt sie mit festem Zufall aus Szene und Ort:
  - Linie → meist Schlagschuss
  - Querpass/Slotpass → oft direkt
  - sonst Handgelenk
  
  `hart` oder `platziert` wird ebenso gewürfelt. Beides hat keine Wirkung aufs Spiel.
- **Abgefälschte Schüsse** leitet der Erzähler selbst ab (Entscheidung Matthias 06.12.2026, Weg 1). Die Engine liefert dafür nichts und wird nicht geändert. Regel und Einbau stehen im Abschnitt „F2. Abgefälschte Schüsse“.
- Die **Strafen-Szene** läuft so: `zl.foul.<gruppe>`, dann Pfiff (`sc.whistle` bzw. `zl.pfiff.fuenf` / `zl.pfiff.doppel`), dann `sc.box`. Die Tickerzeile kommt aus `tk.penalty.<art>`. Ohne passenden Satz fällt der Erzähler auf das heutige `tk.penalty` zurück.
- Heutige Schlüssel bleiben (`tk.goal`, `tk.goalAdd`, `tk.assist`, `tk.ppKilled`, `tk.late`, `tk.soAttempt` …). Neu dazu kommen nur Ergänzungen am Ende dieser Datei.
- Im Text steht nie das Wort „Mismatch“. Es gibt keine Prozent- oder Engine-Zahlen. Eigenschaftssätze stehen höchstens einmal je Spieler und Spiel (`once` plus Sperre je Spieler im Erzähler).

## Neue Platzhalter

| Platzhalter | Bedeutung |
|---|---|
| {AK} | Akteur der Szene (`actor`), Name wie {S} |
| {GS} | Gegenspieler der Szene (`opp`) |
| {GF} | Gefoulter (`fouled`) |
| {BL} | Blocker beim geblockten Schuss |
| {ST} | Spieler, der die Scheibe zum Konter erobert (`starter`) |
| {TR} | Trainer des Teams (Nachname) |
| {NS} | Zahl einer Serie als Wort mit Punkt-Endung („dritte“, „vierte“) – Schüsse, Strafen, Paraden, Spiele |

Weiter verwendet werden {T}, {N}, {O}, {ON}, {H}, {S}, {SF}, {G}, {P}, {A}, {SC}, {M}, {SV}, {X}, {XF}, {INF}, {INFG}, {PT}, {PN}, {HT}, {REST}, {L}, {B}, {D}, {PSH}.

## Neue Kennzeichen

- **Schuss:** `hoch`, `flach`, `fanghand`, `stockhand` (aus der Engine); `hart`, `platziert` (Ausschmückung); `nachschuss`; `blocked2`; `abgefaelscht` (Schuss wurde abgefälscht, Erzähler würfelt, s. F2); `tip` (der Schütze selbst fälscht den Schuss des Passgebers ab, setzt immer auch `abgefaelscht`) (zweiter geblockter Schuss in derselben Zeitlupe)
- **Szene:** `kette3` (dritte oder spätere Szene der Kette), `falle` (Gegner spielt Falle), `konter`
- **Lage:** `hugeChance` gilt ab xG 0,18 (heute anders berechnet)
- **Strafe:** `fuenf`, `doppel`; `unnoetig` (Strafe in der Angriffszone)
- **Trainer:** `rueckstand`, `ausgleich_oder_fuehrung`, `drittelpause`
- **Momentum:** `heimdruck` / `gastdruck` (wer drückt, aus Sicht der Halle)
- **Drittelfazit:** `shotsEven` (Schüsse ausgeglichen), `goalieStar` (ein Torhüter mit vielen Paraden), `ppDecides` (Tor im Powerplay war entscheidend)

Heutige Kennzeichen gelten weiter (pp, sh, 3v3, late, lastMinute, derby, home, away, en, extraAttacker, defender, captain, rookie, veteran, playoff, equalizer, goAhead, otWinner …).

## Mengen

| Bereich | Schlüssel | Sätze |
|---|---|---|
| Zeitlupe (`zl.*`, inkl. Strafen-Szene und Abfälscher) | 61 | 592 |
| Laufender Ticker (`tk.*`, inkl. Strafart-Zeilen) | 34 | 210 |
| Ergänzungen zu heutigen Schlüsseln | 4 | 22 |
| **Gesamt** | **99** | **824** |

---

## A. Zeitlupe – Scheibengewinn

```ts
  'zl.gewinn.bully': [
    '{AK} gewinnt das Bully gegen {GS} …',
    'Bully – {AK} ist schneller als {GS} und zieht die Scheibe zurück …',
    '{AK} entscheidet das Anspiel für sich …',
    'Sauber gewonnen: {AK} legt das Bully nach hinten ab …',
    '{AK} mit dem schnellen Stock am Bullypunkt …',
    'Das Bully geht an {T} – {AK} setzt sich gegen {GS} durch …',
    '{AK} kämpft das Anspiel heraus, die Scheibe liegt bei {T} …',
    '{AK} tippt die Scheibe am Bullypunkt an {GS} vorbei …',
    { t: 'Bully in der Angriffszone – {AK} gewinnt es, und jetzt wird es gefährlich …', if: ['late'], w: 3 },
    { t: 'Überzahl-Bully: {AK} gewinnt, die Formation steht sofort …', if: ['pp'], w: 3 },
    { t: 'Ganz wichtiges Bully, und {AK} holt es …', if: ['lastMinute'], w: 4 },
  ],
  'zl.gewinn.frei': [
    'Die Scheibe liegt frei – {AK} ist als Erster dran …',
    '{AK} gewinnt das Laufduell gegen {GS} …',
    'Herrenloser Puck, {AK} schnappt ihn sich …',
    '{AK} spritzt dazwischen und erobert die Scheibe …',
    'Gewühl an der Bande – {AK} kommt mit der Scheibe raus …',
    '{AK} gewinnt den Zweikampf um die lose Scheibe …',
    '{AK} stochert die Scheibe frei, {T} hat sie …',
    '{GS} verspringt die Scheibe, {AK} sagt Danke …',
    '{AK} ist hellwach und schnappt sich den Abpraller an der Bande …',
    { t: 'Was für ein Einsatz! {AK} wirft sich in den Zweikampf und holt die Scheibe …', if: ['late'], w: 2 },
  ],
  'zl.gewinn.einwurf': [
    '{T} schießt die Scheibe tief – {AK} jagt hinterher …',
    'Dump and chase: {AK} setzt nach und gewinnt die Scheibe in der Ecke …',
    '{AK} ist zuerst an der reingeschossenen Scheibe …',
    'Die Scheibe rauscht um die Bande, {AK} fängt sie ab …',
    '{AK} geht ins Forecheck, {GS} kommt nicht weg – Scheibe {T} …',
    'Reingechippt, nachgesetzt, erobert: {AK} gegen {GS} …',
    '{AK} drückt {GS} in der Ecke ab und hat die Scheibe …',
    '{T} spielt sie tief, und {AK} holt sie sich zurück …',
  ],
  'zl.gewinn.aufbau': [
    'Fehlpass im Aufbau! {AK} fängt die Scheibe ab …',
    '{GS} will raus, aber {AK} steht im Passweg …',
    '{AK} liest den Aufbaupass und geht dazwischen …',
    'Scheibenverlust bei {O} – {AK} ist zur Stelle …',
    '{AK} presst {GS} hinter dem Tor, und die Scheibe ist weg …',
    'Der lange Pass von {GS} kommt nicht an – {AK} ist dazwischen …',
    '{AK} erwischt den Pass an der blauen Linie …',
    '{O} bekommt die Scheibe nicht aus dem Drittel – {AK} hält sie drin …',
    '{AK} mit dem Stock im richtigen Moment – abgefangen …',
    { t: 'Das Forecheck von {T} zahlt sich aus: {AK} erobert die Scheibe tief im Drittel …', w: 2 },
  ],
  'zl.gewinn.falle': [
    '{O} stellt die Falle in der neutralen Zone – aber {AK} findet die Lücke …',
    '{AK} läuft gegen die Falle an und kommt durch …',
    'Die Falle steht, doch {AK} spielt den Pass genau durch …',
    '{AK} nimmt Tempo auf und überläuft die Falle …',
    'Geduldig gegen die Falle – dann zieht {AK} an und ist durch …',
    '{AK} lässt {GS} an der roten Linie stehen – die Falle ist geknackt …',
    'Kontrollierter Einstieg gegen die Falle: {AK} trägt die Scheibe ins Drittel …',
  ],
```

## B. Zeitlupe – Konter-Beginn

```ts
  'zl.konter.aufbau_ueberspielt': [
    'Und jetzt schnell! {ST} spielt den Aufbau direkt nach vorn – Konter {T} …',
    '{ST} mit dem Stretch-Pass, die ganze Reihe von {O} ist überspielt …',
    'Ein Pass, und {T} ist durch – Konter über {ST} …',
    '{ST} schickt die Scheibe steil, {T} läuft los …',
    'Blitzschnell umgeschaltet: {ST} leitet den Konter ein …',
    '{O} steht zu hoch – {ST} sieht es und spielt sofort nach vorn …',
    { t: 'Zwei gegen eins! {ST} hat den Aufbau perfekt überspielt …', w: 2 },
  ],
  'zl.konter.einstieg_abgefangen': [
    '{ST} fängt den Einstieg ab – und {T} kontert …',
    'An der blauen Linie gestoppt! {ST} erobert die Scheibe und es geht in die andere Richtung …',
    '{ST} steht richtig, {O} verliert die Scheibe beim Einstieg – Konter …',
    'Scheibe weg an der Linie, {ST} schaltet um, {T} hat Überzahl im Angriff …',
    '{ST} nimmt {O} die Scheibe an der Linie ab und zieht los …',
    '{O} will rein, {ST} sagt nein – und jetzt läuft {T} …',
    { t: 'Break! {ST} hat die Scheibe abgefangen und ist auf und davon …', w: 2 },
  ],
  'zl.konter.angriffsdrittel': [
    '{O} verliert die Scheibe im Angriff – {ST} nimmt sie mit nach vorn …',
    'Ballverlust tief im Drittel, {ST} macht sofort das Spiel schnell …',
    '{ST} gewinnt die Scheibe vor dem eigenen Tor und schaltet um …',
    'Aus der Abwehr heraus: {ST} sieht die Lücke und {T} kontert …',
    '{O} hatte zu viele Leute vorne – {ST} bestraft das sofort …',
    'Gegenzug! {ST} schickt den Puck über das ganze Eis …',
    { t: 'In Unterzahl! {ST} erobert die Scheibe und es gibt einen Konter …', if: ['sh'], w: 4 },
    { t: 'Drei gegen drei – {ST} gewinnt die Scheibe, und jetzt ist Platz ohne Ende …', if: ['3v3'], w: 4 },
  ],
```

## C. Zeitlupe – Szenen in der Kette

Satz aus Sicht des angreifenden Teams {T}: {AK} greift an, {GS} verteidigt.
`klar_gewonnen` heißt deutlicher Vorteil, `gewonnen` heißt knapp durch.
`verloren` / `klar_verloren` kommen nur in der Zeitlupe vor, wenn danach der Gegner kontert. Diese Sätze stehen aus Sicht des Verlierers. `klar_verloren` = Scheibe ganz weg.

### Ecke (Zweikampf in der Ecke/an der Bande)

```ts
  'zl.szene.ecke.klar_gewonnen': [
    '{AK} gewinnt den Zweikampf in der Ecke klar gegen {GS} …',
    '{AK} schiebt {GS} an der Bande einfach weg …',
    'In der Ecke ist {AK} der Chef – {GS} hat keine Chance …',
    '{AK} schirmt die Scheibe an der Bande ab und dreht sich frei …',
    'Starke Arbeit an der Bande: {AK} gegen {GS}, klare Sache …',
    '{AK} holt die Scheibe aus der Ecke, {GS} kommt nicht hinterher …',
    '{AK} mit Kraft und Übersicht in der Ecke – und raus damit …',
    'Bandenduell {AK} gegen {GS} – {AK} geht als klarer Sieger raus …',
    '{AK} nagelt {GS} an der Bande fest und spitzelt die Scheibe raus …',
    '{AK} kurvt mit der Scheibe hinter dem Tor herum, {GS} läuft ins Leere …',
    'Puck gesichert! {AK} lässt {GS} in der Ecke stehen …',
    '{AK} macht in der Ecke kurzen Prozess …',
    { t: '{AK} wühlt sich auch hier wieder durch – der wird heute nicht müde …', if: ['kette3'], w: 2 },
    { t: 'Unterzahlbox hin oder her: {AK} gewinnt die Ecke gegen {GS} …', if: ['pp'], w: 2 },
  ],
  'zl.szene.ecke.gewonnen': [
    '{AK} beißt sich in der Ecke durch …',
    'Zähes Duell an der Bande, am Ende hat {AK} die Scheibe …',
    '{AK} und {GS} an der Bande – {AK} kommt knapp vorn raus …',
    '{AK} kratzt die Scheibe aus der Ecke …',
    'Arbeitssieg in der Ecke für {AK} …',
    '{AK} hält dagegen, {GS} drückt – aber die Scheibe bleibt bei {T} …',
    'Mit dem letzten Stockschlag spitzelt {AK} die Scheibe frei …',
    'Hin und her an der Bande, dann setzt sich {AK} durch …',
    '{AK} zieht die Scheibe zwischen den Schlittschuhen von {GS} hervor …',
    '{AK} gewinnt die Ecke mit viel Einsatz …',
    'Nicht schön, aber wirksam: {AK} behauptet die Scheibe an der Bande …',
    '{AK} kämpft, {GS} stochert – Scheibe {T} …',
  ],
  'zl.szene.ecke.verloren': [
    '{AK} verliert den Zweikampf in der Ecke gegen {GS} …',
    '{GS} ist an der Bande stärker als {AK} …',
    '{AK} bekommt die Scheibe nicht aus der Ecke …',
    'In der Ecke gibt es nichts zu holen – {GS} gewinnt gegen {AK} …',
    '{AK} bleibt an {GS} hängen, die Scheibe geht verloren …',
    '{GS} drückt {AK} an die Bande und sichert die Scheibe …',
  ],
  'zl.szene.ecke.klar_verloren': [
    '{GS} räumt {AK} in der Ecke ab – und die Scheibe ist weg …',
    '{AK} verliert die Scheibe an der Bande, {GS} spielt sofort raus …',
    'Bitter für {T}: {AK} wird in der Ecke abgekocht …',
    '{GS} klaut {AK} die Scheibe und macht das Spiel schnell …',
    '{AK} geht zu zaghaft in die Ecke – {GS} sagt Danke …',
    'Komplett weg: {GS} gewinnt den Zweikampf gegen {AK} deutlich …',
  ],
```

### Kreisen (Scheibe kreisen lassen, Puckführung)

```ts
  'zl.szene.kreisen.klar_gewonnen': [
    '{AK} lässt die Scheibe laufen, {O} kommt nicht hinterher …',
    '{T} kreist die Scheibe – {AK} zieht die Fäden …',
    '{AK} kurvt durch die Zone, {GS} schaut nur zu …',
    'Die Scheibe läuft wie auf Schienen – {AK} hat alles im Griff …',
    '{AK} mit der Puckkontrolle, {GS} greift ins Leere …',
    'Geduld bei {T}: {AK} spielt Katz und Maus mit {GS} …',
    '{AK} zieht {GS} auf sich und schafft Platz …',
    '{T} spielt {O} schwindelig – {AK} immer wieder im Zentrum …',
    'Ruhig, ruhig – {AK} wartet auf die Lücke, und die kommt …',
    '{AK} dreht eine Runde mit der Scheibe, {O} ist völlig ausgespielt …',
    '{AK} hält die Scheibe, bis {GS} den falschen Schritt macht …',
    'Sicher im Angriffsdrittel: {AK} lässt {O} hinterherlaufen …',
    { t: 'Das Powerplay läuft rund – {AK} lässt die Scheibe zirkulieren …', if: ['pp'], w: 3 },
    { t: 'Schönes Passspiel im Powerplay, {O} ist nur noch Statist …', if: ['pp'], w: 2 },
  ],
  'zl.szene.kreisen.gewonnen': [
    '{AK} behält die Ruhe und die Scheibe …',
    '{T} lässt die Scheibe laufen, {AK} hält sie im Drittel …',
    '{AK} schüttelt {GS} ab, die Scheibe bleibt bei {T} …',
    '{AK} dreht ab und sucht eine Anspielstation …',
    'Die Scheibe zirkuliert – {AK} hält den Druck aufrecht …',
    '{AK} rettet die Scheibe gerade noch vor {GS} …',
    '{AK} kurvt hinter dem Tor herum und behält die Scheibe …',
    '{T} spielt sich fest, {AK} bringt die Scheibe in Bewegung …',
    '{AK} schützt die Scheibe mit dem Körper, {GS} kommt nicht ran …',
    'Viel Bewegung im Angriffsdrittel, {AK} immer anspielbar …',
    '{AK} lässt {GS} kurz aussteigen und spielt weiter …',
    '{T} behält die Geduld – {AK} hat die Scheibe …',
  ],
  'zl.szene.kreisen.verloren': [
    '{AK} will die Scheibe kreisen lassen, {GS} geht dazwischen …',
    'Der Pass von {AK} ist zu ungenau, {GS} hat ihn …',
    '{GS} stört {AK} beim Kreisen, die Scheibe ist weg …',
    '{AK} verliert die Kontrolle, {GS} spitzelt dazwischen …',
    'Zu verspielt von {AK} – {GS} schnappt sich die Scheibe …',
    '{GS} liest den Pass von {AK} und fängt ihn ab …',
  ],
  'zl.szene.kreisen.klar_verloren': [
    'Fehlpass {AK}! {GS} fängt die Scheibe ab und es geht in die andere Richtung …',
    '{AK} verdribbelt sich, {GS} ist auf und davon …',
    'Scheibenverlust {AK} – und {O} hat plötzlich viel Platz …',
    '{GS} nimmt {AK} die Scheibe einfach ab …',
    'Zu viel gewollt von {AK}: {GS} klaut die Scheibe …',
    '{AK} spielt quer – genau auf den Schläger von {GS} …',
  ],
```

### Linie (Pass zur blauen Linie, Schuss von der Linie)

```ts
  'zl.szene.linie.klar_gewonnen': [
    'Die Scheibe geht an die blaue Linie – {AK} hat alle Zeit der Welt …',
    '{AK} an der Linie, niemand stört ihn …',
    'Zurück an die Linie zu {AK}, {GS} kommt zu spät …',
    '{AK} nimmt die Scheibe an der Linie an und schaut sich um …',
    '{AK} wartet an der blauen Linie – Verkehr vor dem Tor …',
    '{AK} täuscht den Schuss an, {GS} wirft sich hin – ins Leere …',
    'Freier Weg für {AK} an der Linie …',
    '{AK} rückt von der Linie ein, {GS} lässt ihn ziehen …',
    '{AK} mit Platz an der Point-Position …',
    'An der Linie steht {AK} ganz allein – das riecht nach Schuss …',
    '{AK} zieht an der Linie entlang und holt sich den besseren Winkel …',
    '{AK} hält die Scheibe an der Linie im Drittel und hat freie Bahn …',
    { t: 'Powerplay, {AK} an der Linie, vor dem Tor stehen gleich zwei …', if: ['pp'], w: 3 },
  ],
  'zl.szene.linie.gewonnen': [
    '{AK} rettet die Scheibe an der Linie gerade so im Drittel …',
    'Die Scheibe springt an der Linie – {AK} stoppt sie noch …',
    '{AK} an der blauen Linie, {GS} läuft an, aber zu spät …',
    '{AK} behauptet sich an der Linie gegen {GS} …',
    'Pass zur Linie, {AK} nimmt ihn mit der Rückhand mit …',
    '{AK} verzögert an der Linie, {GS} ist schon da – trotzdem Platz …',
    '{AK} hält die Scheibe gerade noch im Drittel …',
    'Knapp an der Linie: {AK} bringt die Scheibe unter Kontrolle …',
    '{AK} kurz an der Linie, dann wieder nach außen …',
    '{AK} stoppt die Scheibe mit dem Schlittschuh an der Linie …',
    '{AK} entkommt {GS} an der Linie mit einem Haken …',
  ],
  'zl.szene.linie.verloren': [
    'Der Pass zur Linie springt {AK} vom Schläger …',
    '{GS} ist vor {AK} an der Linie …',
    '{AK} bekommt die Scheibe an der Linie nicht unter Kontrolle …',
    '{GS} blockt den Pass zur Linie ab …',
    'Die Scheibe rutscht {AK} über die blaue Linie – Abseits droht, {GS} klärt …',
    '{AK} zögert an der Linie zu lange, {GS} ist da …',
  ],
  'zl.szene.linie.klar_verloren': [
    'Der Pass zur Linie geht durch! {GS} nimmt ihn auf und rennt los …',
    '{AK} verpasst die Scheibe an der Linie – und {GS} ist durch …',
    'Gefährlich: {GS} schnappt {AK} die Scheibe an der Linie weg …',
    'An der blauen Linie verloren – {GS} hat freie Bahn …',
    '{AK} fällt an der Linie, {GS} zieht davon …',
    'Der Albtraum jedes Verteidigers: {AK} verliert an der Linie, {GS} ist weg …',
  ],
```

### Slotpass (Pass in den Slot)

```ts
  'zl.szene.slotpass.klar_gewonnen': [
    '{AK} spielt in den Slot – und da steht einer völlig frei …',
    'Der Pass in den Slot sitzt, {GS} ist ausgespielt …',
    '{AK} mit dem tödlichen Pass in die Mitte …',
    'Genial! {AK} findet die Lücke durch die ganze Abwehr …',
    '{AK} sieht die Lücke vor {GS} und spielt in den Slot …',
    'Ein Pass, alle Mann von {O} geschlagen – {AK} spielt in die Gefahrenzone …',
    '{AK} spielt flach in den Slot, {GS} streckt sich vergebens …',
    '{AK} legt quer vor das Tor, {GS} kommt nicht mehr ran …',
    'Durch die Beine von {GS} in den Slot – {AK}, was für ein Auge …',
    '{AK} wartet eine Sekunde zu lang für {GS} – und spielt in den Slot …',
    'Die Abwehr von {O} öffnet sich, {AK} nutzt das sofort …',
    'Zuckerpass von {AK} in die Mitte …',
    { t: 'Überzahl, Slotpass {AK} – {O} hat die Mitte nicht zu …', if: ['pp'], w: 3 },
  ],
  'zl.szene.slotpass.gewonnen': [
    '{AK} bringt die Scheibe in den Slot …',
    'Der Pass von {AK} geht gerade so an {GS} vorbei in die Mitte …',
    '{AK} spielt den Puck vors Tor …',
    'Halbhoch in den Slot, die Scheibe kommt an …',
    '{AK} findet den Weg in die Mitte, knapp an {GS} vorbei …',
    '{AK} spielt durch den Verkehr in den Slot …',
    'Die Scheibe springt, aber sie landet im Slot …',
    '{GS} hat den Stock dran, doch die Scheibe geht trotzdem durch …',
    '{AK} legt den Puck in den Slot, wo es eng wird …',
    'Nicht perfekt, aber er kommt an: Pass von {AK} in die Mitte …',
    '{AK} spielt gegen die Laufrichtung von {GS} in den Slot …',
  ],
  'zl.szene.slotpass.verloren': [
    '{GS} hat den Schläger im Passweg …',
    'Der Pass von {AK} in den Slot ist zu ungenau …',
    '{GS} fängt den Pass in den Slot ab …',
    'Zu viel Verkehr in der Mitte – {AK} findet keinen Abnehmer …',
    '{AK} will in den Slot spielen, {GS} macht die Mitte zu …',
    '{GS} lenkt den Pass von {AK} ab …',
  ],
  'zl.szene.slotpass.klar_verloren': [
    'Abgefangen! {GS} liest den Pass von {AK} und startet durch …',
    '{AK} spielt in den Slot – direkt in die Füße von {GS} …',
    'Der Pass in die Mitte geht schief, und {GS} ist weg …',
    '{GS} spekuliert richtig, {AK} spielt genau auf ihn …',
    'Der Slotpass von {AK} wird zur Einladung für {GS} …',
    'Zu riskant von {AK} – {GS} nimmt den Pass auf und kontert …',
  ],
```

### Quer (Querpass)

```ts
  'zl.szene.quer.klar_gewonnen': [
    '{AK} spielt quer – und der Torhüter muss die ganze Breite gehen …',
    'Querpass {AK}, {GS} ist zu spät …',
    '{AK} legt die Scheibe von einem Bullykreis zum anderen …',
    'Der Querpass von {AK} kommt perfekt – der Torhüter ist auf der falschen Seite …',
    'Über das ganze Drittel quer: {AK} reißt die Abwehr auf …',
    '{AK} zieht {GS} auf sich und spielt quer zum freien Mann …',
    'Seitenwechsel durch {AK}, {O} verschiebt viel zu langsam …',
    'Saubere Ablage quer von {AK} – die Seite ist offen …',
    '{AK} spielt den Pass durch die Torraumgrenze, {GS} kommt nicht hin …',
    'Querpass wie gemalt von {AK} …',
    '{AK} spielt quer auf den One-Timer …',
    '{AK} sieht den freien Mitspieler auf der anderen Seite und bedient ihn …',
    { t: 'Powerplay, Querpass {AK} – das lange Eck ist frei …', if: ['pp'], w: 3 },
  ],
  'zl.szene.quer.gewonnen': [
    '{AK} spielt quer, die Scheibe kommt an …',
    'Querpass {AK} – knapp an {GS} vorbei …',
    '{AK} bringt die Scheibe auf die andere Seite …',
    'Der Querpass ist nicht ganz genau, aber er kommt an …',
    '{AK} spielt quer, {GS} hat noch den Stock dran – aber durch …',
    '{AK} verlagert das Spiel quer …',
    'Halbhoher Querpass von {AK}, der Mitspieler stoppt ihn …',
    '{AK} zieht nach außen und spielt quer …',
    '{AK} findet über die Bande den Mitspieler auf der anderen Seite …',
    '{AK} legt quer, das Tempo stimmt …',
    '{AK} spielt quer, {GS} ist einen Schritt zu spät …',
  ],
  'zl.szene.quer.verloren': [
    'Der Querpass von {AK} ist zu lang …',
    '{GS} steht im Weg – der Querpass von {AK} prallt ab …',
    '{AK} spielt quer, aber hinter den Mitspieler …',
    '{GS} hat den Querpass geahnt und hält den Stock rein …',
    'Querpass {AK} – zu ungenau, die Scheibe ist frei …',
    '{AK} findet keine Anspielstation, {GS} drängt ihn ab …',
  ],
  'zl.szene.quer.klar_verloren': [
    'Querpass {AK} – und {GS} fängt ihn ab! Das wird gefährlich …',
    '{GS} spritzt in den Querpass von {AK} und zieht davon …',
    'Der Querpass von {AK} landet beim Gegner – {GS} hat freie Fahrt …',
    'Fehler im Spielaufbau: {AK} spielt quer, {GS} nimmt dankend an …',
    '{GS} liest den Querpass von {AK} und ist durch …',
    'Riskanter Querpass {AK} – {GS} bestraft das …',
  ],
```

### Torraum (Kampf vor dem Tor, Abfälscher)

```ts
  'zl.szene.torraum.klar_gewonnen': [
    '{AK} steht vor dem Tor wie ein Fels – {GS} bekommt ihn nicht weg …',
    '{AK} stellt sich vor den Torhüter, die Sicht ist weg …',
    '{AK} gewinnt den Kampf vor dem Tor gegen {GS} klar …',
    'Netfront-Arbeit vom Feinsten: {AK} gegen {GS} …',
    '{AK} drängt sich vor den Torhüter, {GS} schiebt vergeblich …',
    '{AK} postiert sich im Torraum, der Power Forward macht seinen Job …',
    'Vor dem Tor ist {AK} nicht zu bewegen …',
    '{AK} bekommt die Scheibe im Gewühl vor dem Tor …',
    '{AK} setzt sich vor dem Tor durch, {GS} liegt auf dem Eis …',
    'Der Torhüter sieht nichts – {AK} steht genau in der Schusslinie …',
    '{AK} dreht sich vor dem Tor frei …',
    '{AK} lauert am langen Pfosten, {GS} hat ihn aus den Augen verloren …',
    { t: '{AK} mit der Rückhand vor dem Tor, {GS} kommt nicht hinterher …', if: ['kette3'], w: 2 },
  ],
  'zl.szene.torraum.gewonnen': [
    'Gewühl vor dem Tor – {AK} hält dagegen …',
    '{AK} kämpft sich vor das Tor …',
    'Vor dem Tor wird gerangelt, {AK} behauptet seinen Platz …',
    '{AK} drückt sich an {GS} vorbei Richtung Torraum …',
    '{AK} stochert im Gewühl und kommt an die Scheibe …',
    'Viel Betrieb vor dem Tor, {AK} mittendrin …',
    '{AK} lässt sich von {GS} nicht wegschieben …',
    '{AK} findet einen halben Meter Platz vor dem Torhüter …',
    'Hart umkämpft vor dem Tor – {AK} bleibt stehen …',
    '{AK} nimmt den Crosscheck von {GS} hin und bleibt vor dem Tor …',
    '{AK} schafft sich vor dem Tor mit dem Ellbogen etwas Luft …',
  ],
  'zl.szene.torraum.verloren': [
    '{GS} räumt den Torraum und schiebt {AK} weg …',
    '{AK} kommt nicht vor das Tor, {GS} steht im Weg …',
    '{GS} gewinnt den Kampf vor dem Tor gegen {AK} …',
    'Vor dem Tor ist kein Durchkommen für {AK} …',
    '{GS} schiebt {AK} aus dem Sichtfeld des Torhüters …',
    '{AK} wird vor dem Tor abgedrängt …',
  ],
  'zl.szene.torraum.klar_verloren': [
    '{GS} holt sich vor dem Tor die Scheibe und klärt …',
    '{AK} geht vor dem Tor zu Boden, {GS} spielt sofort nach vorn …',
    '{GS} räumt vor dem eigenen Tor auf und hat die Scheibe …',
    'Vor dem Tor alles abgeräumt – {GS} gegen {AK}, klare Sache …',
    '{GS} hebt {AK} den Stock aus und hat die Scheibe …',
    '{GS} löst das Gewühl vor dem Tor auf und startet den Gegenzug …',
  ],
```

## D. Zeitlupe – Unterschied statt „Mismatch“

Diese Sätze ersetzen den normalen Szenensatz, wenn `mismatch: true` ist. Sie sind meist gewonnene Szenen.

```ts
  'zl.unterschied.tempo': [
    '{AK} ist einfach schneller als {GS} …',
    '{AK} zieht an – {GS} sieht nur noch die Rückennummer …',
    '{AK} nimmt {GS} das Tempo und ist vorbei …',
    'Ein Antritt, und {AK} hat {GS} abgehängt …',
    'Gegen diese Beine hat {GS} keine Chance – {AK} ist weg …',
    '{AK} mit dem Turbo, {GS} kommt nicht hinterher …',
    '{AK} geht außen vorbei, als stünde {GS} still …',
    'Zwei schnelle Schritte von {AK}, {GS} ist geschlagen …',
    '{AK} fliegt an {GS} vorbei …',
    { t: 'Drei gegen drei ist das Eis groß – und {AK} viel zu schnell für {GS} …', if: ['3v3'], w: 3 },
  ],
  'zl.unterschied.kraft': [
    '{AK} setzt sich an der Bande gegen {GS} durch – das ist pure Kraft …',
    '{AK} schiebt {GS} weg wie nichts …',
    '{GS} prallt an {AK} ab …',
    '{AK} nimmt den Körper rein, und {GS} liegt …',
    'Mann gegen Mann – {AK} ist eine Nummer zu groß für {GS} …',
    '{AK} drückt {GS} an die Bande und hat die Scheibe …',
    '{AK} wühlt sich durch, {GS} hängt nur noch dran …',
    '{GS} versucht es mit dem Körper – keine gute Idee gegen {AK} …',
    '{AK} schüttelt {GS} ab wie eine lästige Fliege …',
  ],
  'zl.unterschied.technik': [
    '{AK} tanzt {GS} aus …',
    'Was für ein Deke! {AK} lässt {GS} ins Leere laufen …',
    '{AK} schiebt die Scheibe durch die Beine von {GS} …',
    '{AK} mit dem Kabinettstückchen gegen {GS} …',
    'Feine Hände von {AK} – {GS} weiß nicht, wo die Scheibe ist …',
    '{AK} zieht die Scheibe um {GS} herum …',
    '{AK} täuscht links an, geht rechts vorbei – {GS} steht im Wald …',
    '{AK} mit dem Toe-Drag, {GS} greift ins Leere …',
    'Technisch eine Klasse besser: {AK} lässt {GS} alt aussehen …',
    '{AK} spielt mit {GS} Katz und Maus …',
  ],
  'zl.unterschied.uebersicht': [
    '{AK} liest das Spiel besser als {GS} …',
    '{AK} sieht den Pass, den {GS} nicht kommen sieht …',
    '{AK} ist {GS} gedanklich einen Schritt voraus …',
    '{AK} steht genau da, wo die Scheibe hinkommt – {GS} nicht …',
    'Spielverständnis pur: {AK} ahnt, was {GS} vorhat …',
    '{AK} findet die Lücke, die {GS} offengelassen hat …',
    '{AK} hat den Überblick, {GS} läuft hinterher …',
    '{AK} sieht das Loch in der Abwehr, bevor es aufgeht …',
    '{AK} lockt {GS} aus der Position und spielt dahin, wo er war …',
  ],
```

## E. Zeitlupe – Schuss

`hart` / `platziert` und der Ort (`linie`, `slot`, `torraum`, `quer` …) kommen als Kennzeichen dazu.

```ts
  'zl.schuss.handgelenk': [
    '{S} mit dem Handgelenkschuss …',
    '{S} zieht aus dem Handgelenk ab …',
    '{S} – schneller Wrister …',
    '{S} lässt den Handgelenkschuss los …',
    '{S} nimmt die Scheibe an und schießt sofort …',
    '{S} zieht nach innen und schießt …',
    '{S} schießt im Fallen …',
    '{S} sucht die Lücke und drückt ab …',
    '{S} schließt ab …',
    '{S} mit dem Schuss durch die Beine des Verteidigers …',
    { t: '{S} zieht an und versucht es platziert …', if: ['platziert'], w: 2 },
    { t: '{S} nimmt Maß – präzise aufs Eck …', if: ['platziert'], w: 2 },
    { t: '{S} mit einem scharfen Handgelenkschuss …', if: ['hart'], w: 2 },
    { t: '{S} schnappt sich die Scheibe und schießt aus der Drehung …', if: ['torraum'], w: 2 },
    { t: '{S} ganz frei im Slot – und schießt …', if: ['slot'], w: 3 },
    { t: '{S} versucht es mit der Rückhand …', if: ['torraum'], w: 2 },
    { t: '{S} umkurvt das Tor – Bauerntrick …', if: ['ecke'], w: 2 },
  ],
  'zl.schuss.schlagschuss': [
    '{S} holt aus – Schlagschuss …',
    '{S} mit dem Hammer von der blauen Linie …',
    '{S} legt alles in diesen Schuss …',
    'Slapshot {S} …',
    '{S} zieht voll durch …',
    '{S} mit der Kanone von der Linie …',
    '{S} – volle Kraft auf das Tor …',
    '{S} lässt es von der Linie krachen …',
    { t: '{S} mit einem Geschoss von der blauen Linie …', if: ['hart'], w: 3 },
    { t: '{S} schießt flach, Richtung Schoner – Abfälscher gewollt …', if: ['platziert'], w: 2 },
    { t: 'Powerplay, {S} von der Linie, vor dem Tor ist Verkehr …', if: ['pp'], w: 3 },
  ],
  'zl.schuss.direkt': [
    '{S} nimmt die Scheibe direkt …',
    'One-Timer {S} …',
    'Direktabnahme von {S} …',
    '{S} zieht ohne Annahme ab …',
    '{S} wartet nicht lange – direkt …',
    '{S} trifft die Scheibe voll aus der Luft …',
    'Ohne zu zögern: {S} mit dem Direktschuss …',
    '{S} am langen Pfosten – direkt …',
    { t: 'Querpass, One-Timer {S} – das Tor ist offen …', if: ['quer'], w: 3 },
    { t: '{S} hält einfach den Schläger hin …', if: ['torraum'], w: 3 },
    { t: '{S} mit dem Hammer vom Bullykreis, direkt …', if: ['hart'], w: 2 },
  ],
```

## F. Zeitlupe – Ausgang

### Tor

Dramatisch. Die Lage (Ausgleich, Führung …) kommt über die heutigen Kennzeichen. Danach folgt `tk.goalAdd` bzw. `zl.eigenschaft.*`.

```ts
  'zl.tor': [
    'TOR! {S} trifft – {SC}!',
    'Und da ist er drin! {S} – {SC}!',
    'Die Scheibe zappelt im Netz! {S} zum {SC}!',
    'Der sitzt! {S} – {SC}!',
    'Drin, drin, drin! {S} zum {SC}!',
    'Da ist nichts zu machen für {G} – {S} trifft zum {SC}!',
    'Die Halle explodiert! {S} – {SC}!',
    'Eiskalt verwandelt – {S} zum {SC}!',
    'Und das Licht geht an! {S} – {SC}!',
    'Was für ein Tor! {S} zum {SC}!',
    '{G} ist geschlagen – {S} trifft zum {SC}!',
    'Volltreffer! {S} – {SC}!',
    { t: 'Hoch in den Winkel! {S} – {SC}!', if: ['hoch'], w: 3 },
    { t: 'Unter die Latte! {G} hat keine Chance – {S} zum {SC}!', if: ['hoch'], w: 3 },
    { t: 'Über die Fanghand von {G} hinweg – TOR! {S}, {SC}!', if: ['hoch', 'fanghand'], w: 5 },
    { t: 'Oben über die Fanghand ins Kreuzeck! {S} – {SC}!', if: ['hoch', 'fanghand'], w: 5 },
    { t: 'Hoch auf die Stockhand – {G} kommt nicht hoch. {S} zum {SC}!', if: ['hoch', 'stockhand'], w: 5 },
    { t: 'Über die Schulter von {G}, Stockhandseite – drin! {S}, {SC}!', if: ['hoch', 'stockhand'], w: 5 },
    { t: 'Flach ins lange Eck! {S} – {SC}!', if: ['flach'], w: 3 },
    { t: 'Flach durch die Schoner! {G} macht die Beine zu spät zu – {S}, {SC}!', if: ['flach'], w: 3 },
    { t: 'Fünf-Loch! Zwischen den Schonern durch – {S} zum {SC}!', if: ['flach'], w: 3 },
    { t: 'Flach am Schoner vorbei, ganz knapp am Pfosten rein – {S}, {SC}!', if: ['flach'], w: 2 },
    { t: 'Ein Strich! Der Schlagschuss von {S} schlägt ein – {SC}!', if: ['hart'], w: 3 },
    { t: 'Was für ein Hammer! {G} sieht die Scheibe erst im Netz – {S}, {SC}!', if: ['hart'], w: 3 },
    { t: 'Perfekt platziert, genau in die Lücke – {S} zum {SC}!', if: ['platziert'], w: 3 },
    { t: 'Den hält er einfach rein! {S} vor dem Tor – {SC}!', if: ['torraum'], w: 3 },
    { t: 'Der Bauerntrick klappt! {S} umkurvt das Tor und stopft ein – {SC}!', if: ['ecke'], w: 2 },
    { t: 'Der One-Timer sitzt! {G} kam nicht mehr rüber – {S}, {SC}!', if: ['quer'], w: 3 },
    { t: 'TOR im Konter! {S} vollendet eiskalt – {SC}!', if: ['konter'], w: 4 },
    { t: 'Konter, Abschluss, Tor – {S} bestraft {O} sofort! {SC}!', if: ['konter'], w: 4 },
    { t: 'AUSGLEICH! {S} – {SC}! Alles wieder offen!', if: ['equalizer'], w: 4 },
    { t: 'Er gleicht aus! {S} bringt die {H} zum Beben – {SC}!', if: ['equalizer', 'home'], w: 4 },
    { t: 'DER AUSGLEICH! In letzter Minute! {S} – {SC}!', if: ['equalizer', 'lastMinute'], w: 8 },
    { t: 'FÜHRUNG! {S} dreht das Ding – {SC}!', if: ['goAhead'], w: 4 },
    { t: 'Die Führung so spät im Spiel! {S} – {SC}! Ist das die Entscheidung?', if: ['goAhead', 'late'], w: 6 },
    { t: 'Das Powerplay schlägt zu! {S} – {SC}!', if: ['ppGoal'], w: 4 },
    { t: 'Überzahl genutzt! {S} zum {SC}!', if: ['ppGoal'], w: 3 },
    { t: 'SHORTHANDER! In Unterzahl! {S} – {SC}!', if: ['shGoal'], w: 6 },
    { t: 'Ins leere Tor! {S} macht den Deckel drauf – {SC}.', if: ['en'], w: 10 },
    { t: 'Mit dem sechsten Feldspieler! {S} – {SC}! Wahnsinn!', if: ['extraAttacker'], not: ['en'], w: 8 },
    { t: 'DAS SPIEL IST AUS! {S} trifft in der Overtime – {SC}!', if: ['otWinner'], w: 12 },
    { t: 'SUDDEN DEATH! {S} – und {T} jubelt! {SC}!', if: ['otWinner'], w: 12 },
    { t: 'HATTRICK! {S} – {SC}! Die Kappen fliegen aufs Eis!', if: ['hattrick'], w: 10 },
    { t: 'Mit der Sirene! {S} trifft Sekunden vor der Pause – {SC}!', if: ['buzzer'], w: 8 },
    { t: 'Das Derby hat seinen Treffer! {S} – {SC}!', if: ['derby'], w: 2 },
  ],
  'zl.nachschuss': [
    'Abpraller! {S} steht genau richtig …',
    '{G} lässt prallen – {S} ist da …',
    'Die Scheibe springt vom Schoner – {S} setzt nach …',
    'Nachschuss {S} …',
    'Gewühl vor dem Tor, {S} stochert …',
    '{G} hat ihn nicht festgehalten! {S} …',
    'Die Scheibe liegt frei vor dem Tor – {S} drückt nach …',
    'Zweite Chance! {S} …',
  ],
```

### Parade (auch Glanzparade bei Großchance)

```ts
  'zl.parade': [
    '{G} ist da! Stark gehalten!',
    'Was für eine Parade von {G}!',
    'Nein! {G} hält!',
    '{G} macht sich ganz breit – gehalten!',
    'Glanztat von {G}!',
    '{G} hat was dagegen!',
    'Gehalten! {S} schlägt die Hände vors Gesicht.',
    '{G} mit dem Reflex des Abends!',
    '{G} bleibt lange stehen – und gewinnt das Duell gegen {S}.',
    'Wie macht er das? {G} pariert!',
    { t: 'Die Fanghand! {G} pflückt die Scheibe aus der Luft.', if: ['fanghand'], w: 4 },
    { t: 'Fanghand raus – und weg ist die Scheibe. {G}!', if: ['fanghand'], w: 4 },
    { t: '{G} reißt die Fanghand hoch – unglaublich!', if: ['hoch', 'fanghand'], w: 5 },
    { t: 'Mit dem Blocker! {G} lenkt die Scheibe über das Tor.', if: ['stockhand'], w: 4 },
    { t: 'Stockhandseite – {G} wehrt mit dem Blocker ab!', if: ['stockhand'], w: 4 },
    { t: 'Mit dem Schoner! {G} macht die Ecke zu.', if: ['flach'], w: 4 },
    { t: 'Spagat! {G} kratzt die Scheibe mit dem Schoner von der Linie!', if: ['flach'], w: 4 },
    { t: '{G} rutscht rüber und ist mit dem Schoner da!', if: ['quer'], w: 4 },
    { t: 'Sicht verdeckt, aber {G} hat die Scheibe!', if: ['torraum'], w: 3 },
    { t: 'Den hat er gesehen: {G} schluckt den Schlagschuss.', if: ['linie'], w: 3 },
    { t: '{G} rettet in höchster Not! Das war die Riesenchance!', if: ['hugeChance'], w: 5 },
    { t: 'Unglaublich! {S} hatte das Tor schon vor Augen – {G} sagt nein!', if: ['hugeChance'], w: 5 },
    { t: 'Das muss ein Tor sein – aber {G} hat etwas dagegen! Weltklasse!', if: ['hugeChance'], w: 5 },
    { t: '{G} hält im Konter, Mann gegen Mann – riesige Parade!', if: ['konter'], w: 5 },
    { t: '{G} bewahrt sein Team vor dem Rückstand!', if: ['tied', 'late'], w: 4 },
    { t: '{G} rettet die knappe Führung!', if: ['leading', 'late'], w: 4 },
    { t: 'Wieder {G}! Er hat heute einen Sahnetag.', if: ['wall'], w: 4 },
    { t: '{G} ist der Fels in der Brandung – {SV} Paraden schon!', if: ['busyGoalie'], w: 3 },
    { t: 'Die Fans skandieren den Namen von {G}!', if: ['home', 'hugeChance'], w: 3 },
    { t: '{G} hält sein Team im Spiel – Penaltykilling vom Feinsten.', if: ['sh'], w: 3 },
  ],
```

### Vorbei

```ts
  'zl.vorbei': [
    'Knapp vorbei!',
    'Am Tor vorbei – das war eng!',
    'Drüber! Die Chance ist vertan.',
    'Daneben – {S} schaut ungläubig hinterher.',
    'PFOSTEN! Das klingelt!',
    'An die Latte! {S} hat nur das Gestänge getroffen!',
    'Um Zentimeter vorbei!',
    'Der Schuss landet im Fangnetz.',
    'Am langen Pfosten vorbei …',
    'Zu hoch angesetzt – die Scheibe fliegt über die Querlatte.',
    { t: 'Das muss er machen! {S} vergibt die Riesenchance!', if: ['hugeChance'], w: 4 },
    { t: 'Freistehend – und vorbei! {S} rauft sich die Haare.', if: ['hugeChance'], w: 4 },
    { t: 'Das wäre die Entscheidung gewesen … vorbei!', if: ['late', 'leading'], w: 3 },
    { t: 'Der Ausgleich lag in der Luft – Pfosten!', if: ['late', 'trailing'], w: 4 },
    { t: 'Am leeren Tor vorbei!', if: ['en'], w: 8 },
    { t: 'Der Konter verpufft – vorbei.', if: ['konter'], w: 3 },
  ],
```

### Geblockt

```ts
  'zl.geblockt': [
    '{BL} wirft sich in den Schuss!',
    'Geblockt von {BL}!',
    '{BL} geht dazwischen – der Schuss kommt nicht durch.',
    '{BL} blockt mit dem Körper – das tut weh!',
    '{BL} steht im Weg, Endstation.',
    'Kein Durchkommen – {BL} blockt.',
    '{BL} wirft sich todesmutig in die Schussbahn.',
    'Der Schuss bleibt an {BL} hängen.',
    { t: 'Schon wieder {BL}! Der opfert sich für sein Team.', if: ['blocked2'], w: 4 },
    { t: '{BL} blockt in Unterzahl – die Bank klopft mit den Schlägern aufs Eis.', if: ['sh'], w: 3 },
    { t: '{BL} wirft sich mit allem rein, was er hat – so spät im Spiel zählt jeder Block!', if: ['late'], w: 3 },
  ],
```

### Torhüter-Patzer (nur bei `patzer: true`, statt `zl.tor`)

```ts
  'zl.patzer': [
    'Oh nein! Der Schuss rutscht {G} durch – {S}, {SC}.',
    'Den muss {G} haben … und er ist drin! {S} zum {SC}.',
    'Ein Geschenk! {G} lässt die Scheibe durch – {SC}.',
    'Haltbar, absolut haltbar – aber drin! {S}, {SC}.',
    '{G} greift daneben – {S} sagt Danke, {SC}.',
    'Das wird {G} nicht gefallen: harmloser Schuss, aber Tor. {SC}.',
    'Unter dem Arm durch! {G} ärgert sich schwarz – {S}, {SC}.',
    'Ein Tor der Kategorie „ärgerlich“ für {G}. {S} zum {SC}.',
    { t: 'Ausgerechnet jetzt! {G} patzt, {S} trifft zum {SC}.', if: ['late'], w: 3 },
  ],
```

## F2. Abgefälschte Schüsse (Auslöser im Erzähler)

**Entscheidung (Matthias 06.12.2026):** Weg 1 – reine Darstellung im Erzähler, keine Änderung an Engine oder Kalibrierung. Torschütze, xG und Statistik bleiben genau so, wie die Engine sie liefert.

**Auslöser – beim Bau von A-12 Teil e im Erzähler (`commentary/narrator.ts`) einbauen:**

1. Zwei Fälle prüft der Erzähler nur in einer Zeitlupe, beim Eintrag `schuss`:
   - **Fall „abgefälscht“:** `schuss.szene` ist `linie`, und in derselben Kette (seit dem Scheibengewinn) hat dieselbe Seite eine Szene `torraum` gewonnen (`gewonnen` oder `klar_gewonnen`). Das heißt: Jemand stand vor dem Tor, als von der Linie geschossen wurde. Wer abfälscht, wird **nicht genannt**. Die Sätze sagen nur „noch abgefälscht“, damit sie nicht dem Torschützen der Engine widersprechen.
   - **Fall „Tip“:** `schuss.szene` ist `torraum` und `schuss.passer` ist gesetzt. Der Schütze {S} hält den Schläger in den Schuss des Passgebers {P}. Hier passt der Name, denn wer abfälscht, ist auch der Torschütze.
2. Trifft ein Fall zu, würfelt der Erzähler mit dem Zufall des Spiels (`Rng` mit Startwert, also bei Wiederholung gleich). Die Wahrscheinlichkeiten stehen als Stellschrauben in einer neuen Datei `config/commentary.ts` (mit Kommentar, Spanne 0–1, Eintrag in `docs/parameter.md`):
   - `DEFLECT_CHANCE_POINT` = 0,35 (Fall „abgefälscht“)
   - `DEFLECT_CHANCE_TIP` = 0,30 (Fall „Tip“)
3. Bei Treffer setzt der Erzähler für diesen Schuss die Kennzeichen:
   - Fall „abgefälscht“: `abgefaelscht`
   - Fall „Tip“: `abgefaelscht` + `tip`
4. Danach wählt er die Sätze:
   - Fall „Tip“: Schuss-Satz aus `zl.schuss.tip` statt `zl.schuss.<art>`
   - Fall „abgefälscht“: normaler Schuss-Satz (meist Schlagschuss)
   - Bei beiden Fällen bevorzugen `zl.tor` / `zl.parade` / `zl.vorbei` und `tk.goalAdd` die Sätze mit `if: ['abgefaelscht']` (hohes Gewicht).
5. Nicht betroffen: der Ticker-Balken („Tor durch XY, Assistenten …“), die Statistik und das gespeicherte Spielprotokoll.
6. Die alten Sätze im heutigen Katalog mit Kennzeichen `point` („Abgefälscht? Egal – zählt!“, „Noch abgefälscht! …“ in `tk.goalAdd` und `sc.goal`) beim Umbau auf `if: ['abgefaelscht']` umstellen. Ohne Auslöser behaupten sie sonst einen Abfälscher, den es nicht gab.
7. Test (`tests/commentary`): Gleicher Startwert ergibt gleiche Abfälscher. Ohne gewonnene Torraum-Szene bzw. ohne Passgeber kommt nie ein Abfälscher-Satz.

**Texte:**

```ts
  'zl.schuss.tip': [
    '{P} zieht von der Linie ab – {S} hält vor dem Tor den Schläger rein …',
    'Schuss {P}, und {S} steht genau in der Bahn …',
    '{P} schießt flach, {S} fälscht im Slot ab …',
    '{S} lenkt den Schuss von {P} vor dem Tor ab …',
    '{P} mit dem Schuss, {S} mit der Kelle dazwischen …',
    'Tip-in-Versuch: {S} fälscht den Schuss von {P} ab …',
    '{P} von der blauen Linie, {S} dreht den Schläger rein …',
    '{S} steht dem Torhüter auf den Füßen und fälscht den Schuss von {P} ab …',
    '{P} hält drauf – {S} gibt der Scheibe noch eine neue Richtung …',
  ],

  // an 'zl.tor' anhängen
    { t: 'Abgefälscht – und drin! {S} – {SC}!', if: ['abgefaelscht'], w: 5 },
    { t: 'Unhaltbar abgefälscht! {G} war schon unterwegs – {S} zum {SC}!', if: ['abgefaelscht'], w: 5 },
    { t: 'Die Scheibe ändert die Richtung – und schlägt ein! {S}, {SC}!', if: ['abgefaelscht'], w: 5 },
    { t: 'Noch abgefälscht! {G} ist völlig verladen – {S} zum {SC}!', if: ['abgefaelscht'], w: 5 },
    { t: 'Da hatte noch einer den Schläger dran – TOR! {S}, {SC}!', if: ['abgefaelscht'], not: ['tip'], w: 5 },
    { t: 'Abgefälscht ins Netz – da ist jeder Torhüter machtlos! {S}, {SC}!', if: ['abgefaelscht'], w: 4 },
    { t: 'Der Schuss wird noch abgefälscht und kullert über die Linie – {S}, {SC}!', if: ['abgefaelscht'], w: 4 },
    { t: 'Der Tip-in sitzt! {S} lenkt ab, {G} ohne Chance – {SC}!', if: ['tip'], w: 6 },
    { t: 'Feine Kelle von {S}! Abgefälscht zum {SC}!', if: ['tip'], w: 6 },
    { t: 'Schuss {P}, Kelle {S} – TOR! {SC}!', if: ['tip'], w: 6 },
    { t: '{S} hält einfach den Schläger rein – und die Halle explodiert! {SC}!', if: ['tip', 'home'], w: 4 },

  // an 'zl.parade' anhängen
    { t: 'Abgefälscht, aber {G} reagiert blitzschnell!', if: ['abgefaelscht'], w: 5 },
    { t: 'Die Scheibe ändert die Richtung – {G} ist trotzdem da! Unglaublich!', if: ['abgefaelscht'], w: 5 },
    { t: '{G} war schon in der falschen Ecke – und reißt noch den Schoner rüber!', if: ['abgefaelscht'], w: 5 },
    { t: 'Abgefälscht, {G} bekommt noch irgendwie die Schulter dran!', if: ['abgefaelscht'], w: 4 },
    { t: 'Weltklasse-Reflex! {G} hält den abgefälschten Schuss.', if: ['abgefaelscht'], w: 4 },
    { t: '{G} sieht die Scheibe erst im letzten Moment – und hält!', if: ['abgefaelscht'], w: 4 },

  // an 'zl.vorbei' anhängen
    { t: 'Abgefälscht – knapp am Pfosten vorbei!', if: ['abgefaelscht'], w: 5 },
    { t: 'Die Scheibe wird noch abgefälscht und fliegt über das Tor.', if: ['abgefaelscht'], w: 4 },
    { t: 'Abgefälscht, aber an den Außenpfosten.', if: ['abgefaelscht'], w: 4 },
    { t: '{S} bekommt den Schläger dran – die Scheibe trudelt am Tor vorbei.', if: ['tip'], w: 5 },
    { t: 'Die Richtungsänderung bringt nichts – vorbei.', if: ['abgefaelscht'], w: 3 },

  // an 'tk.goalAdd' anhängen
    { t: 'Entscheidend abgefälscht – da war für {G} nichts zu machen.', if: ['abgefaelscht'], w: 4 },
    { t: 'Ein Tor mit etwas Glück – aber es zählt genauso.', if: ['abgefaelscht'], not: ['tip'], w: 3 },
```

## G. Zeitlupe – Eigenschaften im Moment (Zusatzsatz, selten)

Jeder Satz hat `once: true`. Der Erzähler zeigt höchstens einen Eigenschaftssatz je Spieler und Spiel. {AK} ist der Spieler mit der Eigenschaft.

```ts
  'zl.eigenschaft.bigGame': [
    { t: 'Wenn es zählt, ist {AK} da – ein Mann für die großen Spiele.', once: true },
    { t: 'Großes Spiel, großer Auftritt von {AK}.', once: true },
    { t: '{AK} liebt diese Abende. Je größer die Bühne, desto besser.', once: true },
    { t: 'Typisch {AK}: In den wichtigen Momenten wächst er über sich hinaus.', once: true },
    { t: 'Playoff-Eishockey ist sein Ding – {AK} zeigt es wieder.', if: ['playoff'], once: true, w: 3 },
  ],
  'zl.eigenschaft.kaempfer': [
    { t: '{AK} gibt keinen Zentimeter Eis her – ein echter Kämpfer.', once: true },
    { t: 'So ist {AK}: Er wirft alles rein, was er hat.', once: true },
    { t: 'Aufgeben gibt es bei {AK} nicht.', once: true },
    { t: 'Das ist die Mentalität von {AK} – ackern bis zum Schluss.', once: true },
    { t: 'Rückstand? Das macht {AK} nur noch wütender.', if: ['trailing'], once: true, w: 3 },
  ],
  'zl.eigenschaft.nervenbuendel': [
    { t: '{AK} wirkt heute nervös – die Scheibe springt ihm vom Schläger.', once: true },
    { t: 'Man merkt {AK} die Anspannung an.', once: true },
    { t: '{AK} verkrampft in dieser Situation sichtlich.', once: true },
    { t: 'Die Nerven spielen {AK} gerade einen Streich.', once: true },
    { t: 'So eng, so spät – nicht die Lage, in der {AK} sich wohlfühlt.', if: ['late'], once: true, w: 3 },
  ],
  'zl.eigenschaft.schoenwetter': [
    { t: 'Wenn es läuft, dann läuft es bei {AK}.', if: ['leading'], once: true },
    { t: 'Mit Rückenwind spielt {AK} wie befreit.', if: ['leading'], once: true },
    { t: 'Bei Führung blüht {AK} richtig auf.', if: ['leading'], once: true },
    { t: 'Im Rückstand ist von {AK} heute wenig zu sehen.', if: ['trailing'], once: true },
    { t: '{AK} taucht ab, wenn es eng wird.', if: ['trailing'], once: true },
  ],
  'zl.eigenschaft.heimstark': [
    { t: 'Vor eigenem Publikum ist {AK} ein anderer Spieler.', if: ['home'], once: true },
    { t: 'Die {H} trägt {AK} – zu Hause ist er eine Macht.', if: ['home'], once: true },
    { t: '{AK} und die Heimfans – das passt einfach.', if: ['home'], once: true },
    { t: 'Auswärts tut sich {AK} schwer – heute wieder zu sehen.', if: ['away'], once: true },
  ],
  'zl.eigenschaft.leader': [
    { t: '{AK} geht voran – genau das braucht die Mannschaft jetzt.', once: true },
    { t: 'Ein Leader, wie er im Buche steht: {AK}.', once: true },
    { t: '{AK} nimmt die Sache in die Hand, die anderen ziehen mit.', once: true },
    { t: 'Wenn {AK} so vorangeht, folgt ihm das ganze Team.', once: true },
  ],
  'zl.eigenschaft.hitzkopf': [
    { t: '{AK} ist geladen – das kann noch Ärger geben.', once: true },
    { t: '{AK} hat sich heute nicht im Griff.', once: true },
    { t: 'Das Temperament von {AK} kocht über.', once: true },
    { t: 'Typisch {AK} – erst handeln, dann denken.', once: true },
    { t: 'Die Emotionen gehen mit {AK} durch – im Derby erst recht.', if: ['derby'], once: true, w: 3 },
  ],
```

## H. Strafen

### Kurze Szene vor dem Pfiff (`zl.foul.<gruppe>`)

Gruppen: `halten` (Halten, Haken) · `behinderung` (Behinderung, Beinstellen) · `stock` (Stockschlag, Hoher Stock, Hoher Stock 2+2, Crosscheck) · `check` (Ellbogencheck, Check von hinten, Check gegen die Bande) · `schwer` (5-Minuten-Strafen) · `torhueter` (Torhüterbehinderung). {X} ist der Sünder, {GF} der Gefoulte.

```ts
  'zl.foul.halten': [
    '{GF} zieht Richtung Tor, {X} hängt an ihm dran …',
    '{GF} ist einen Schritt vorbei – {X} hält ihn mit dem Arm fest …',
    '{X} kommt nicht mehr hinterher und hakt {GF} …',
    '{GF} will durch, {X} zieht am Trikot …',
    '{X} legt {GF} den Schläger um die Hüfte …',
    '{GF} mit Tempo – {X} hilft sich mit dem Stock …',
  ],
  'zl.foul.behinderung': [
    '{GF} jagt der Scheibe nach, {X} stellt sich ihm in den Weg …',
    '{X} stört {GF} ohne Scheibe …',
    '{GF} läuft an, {X} bringt ihn mit dem Schläger zu Fall …',
    '{X} stellt {GF} das Bein …',
    '{GF} kommt mit Tempo, {X} geht in die Beine …',
    '{X} blockt {GF} weg, die Scheibe ist längst woanders …',
  ],
  'zl.foul.stock': [
    '{X} schlägt {GF} auf die Handschuhe …',
    '{X} mit dem Stock zu hoch gegen {GF} …',
    'Der Schläger von {X} trifft {GF} im Gesicht …',
    '{X} drückt {GF} mit dem Schaft weg – Crosscheck …',
    '{X} holt aus und trifft {GF} am Schläger …',
    '{GF} vor dem Tor, {X} räumt mit dem Stock ab …',
  ],
  'zl.foul.check': [
    '{X} kommt mit vollem Tempo auf {GF} zu …',
    '{GF} dreht sich weg – und {X} checkt von hinten …',
    '{X} fährt den Ellbogen aus gegen {GF} …',
    '{GF} an der Bande, {X} schiebt nach …',
    '{X} sucht den Check gegen {GF} – viel zu spät …',
    '{X} nimmt Anlauf gegen {GF} an der Bande …',
  ],
  'zl.foul.schwer': [
    'Oh, das sieht übel aus! {X} trifft {GF} mit voller Wucht …',
    '{X} checkt {GF} kopfüber in die Bande – {GF} bleibt liegen …',
    'Das ist gefährlich! {X} gegen den Kopf von {GF} …',
    'Die Halle hält den Atem an – {GF} liegt auf dem Eis nach dem Check von {X} …',
    '{X} kommt ungebremst gegen {GF} – das wird teuer …',
    'Ganz hässliche Szene: {X} checkt {GF} von hinten in die Bande …',
  ],
  'zl.foul.torhueter': [
    '{X} fährt in den Torraum und rempelt {GF} an …',
    '{X} steht {GF} auf dem Schlittschuh …',
    '{GF} will zur Scheibe, {X} ist im Weg – im Torraum …',
    '{X} rauscht in {GF} hinein …',
  ],
  'zl.pfiff.fuenf': [
    'Der Schiedsrichter zögert nicht: fünf Minuten für {X} – {INF}!',
    'Große Strafe! {X} muss für fünf Minuten raus – {INF}.',
    'Das gibt fünf Minuten! {X}, {INF} – und der Gefoulte wird behandelt.',
    'Fünf Minuten plus Spieldauer? Nein, aber fünf Minuten gegen {X} – {INF}.',
    'Pfiff, Arm oben, fünf Finger gezeigt – {X}, {INF}.',
  ],
  'zl.pfiff.doppel': [
    'Blut! Das gibt zweimal zwei Minuten für {X} – hoher Stock.',
    'Der Gefoulte blutet – 2+2 für {X}.',
    'Hoher Stock mit Verletzung: {X} muss für vier Minuten raus.',
    'Doppelte kleine Strafe für {X} – das wird ein langes Powerplay.',
    '2+2 Minuten! {X} hat {GF} mit dem Stock erwischt.',
  ],
```

### Tickerzeile je Strafart (`tk.penalty.<art>`)

Schlüssel aus der Strafart (`kind_`): halten · haken · behinderung · beinstellen · stockschlag · hoherStock · hoherStock22 (Hoher Stock 2+2) · crosscheck · ellbogencheck · checkVonHinten · bandencheck · bandencheck5 (Check gegen die Bande 5 Min) · kopfcheck5 (Check gegen Kopf und Nacken 5 Min) · torhueterbehinderung.

```ts
  'tk.penalty.halten': [
    '{XF} hält {GF} fest – zwei Minuten wegen Haltens.',
    'Halten gegen {GF}: {XF} muss in die Kühlbox.',
    '{XF} kommt nicht mehr hinterher und greift zu. Zwei Minuten, {PT} in Überzahl.',
    'Der Schiedsrichter sieht das Halten von {XF} an {GF} – zwei Minuten.',
    { t: 'Unnötig: {XF} hält {GF} tief im gegnerischen Drittel. Zwei Minuten.', if: ['unnoetig'], w: 3 },
  ],
  'tk.penalty.haken': [
    '{XF} hakt {GF} – zwei Minuten.',
    'Haken von {XF} gegen {GF}, {PT} darf in Überzahl ran.',
    '{XF} muss wegen Hakens auf die Strafbank.',
    '{GF} war vorbei, {XF} hilft mit dem Stock nach – Haken, zwei Minuten.',
  ],
  'tk.penalty.behinderung': [
    'Behinderung: {XF} stört {GF} ohne Scheibe – zwei Minuten.',
    '{XF} stellt sich {GF} in den Weg und muss raus. Behinderung.',
    'Zwei Minuten wegen Behinderung gegen {XF}.',
    '{XF} blockt {GF} weg, als die Scheibe längst weg ist – Behinderung.',
  ],
  'tk.penalty.beinstellen': [
    '{XF} bringt {GF} zu Fall – Beinstellen, zwei Minuten.',
    'Beinstellen gegen {GF}: {XF} wandert in die Kühlbox.',
    '{GF} geht zu Boden, der Arm des Schiedsrichters geht hoch. {XF}, Beinstellen.',
    '{XF} erwischt {GF} an den Beinen – zwei Minuten.',
  ],
  'tk.penalty.stockschlag': [
    'Stockschlag von {XF} gegen {GF} – zwei Minuten.',
    '{XF} schlägt {GF} auf die Hände. Zwei Minuten wegen Stockschlags.',
    '{XF} muss wegen Stockschlags raus, {PT} in Überzahl.',
    'Der Stock von {XF} trifft {GF} – das gibt zwei Minuten.',
  ],
  'tk.penalty.hoherStock': [
    'Hoher Stock: {XF} erwischt {GF} – zwei Minuten.',
    '{XF} mit dem Schläger zu hoch gegen {GF}. Zwei Minuten.',
    '{GF} hält sich das Gesicht – hoher Stock von {XF}.',
    '{XF} muss wegen hohen Stocks auf die Strafbank.',
  ],
  'tk.penalty.hoherStock22': [
    '{GF} blutet nach dem hohen Stock von {XF} – das gibt 2+2 Minuten!',
    'Vier Minuten Überzahl für {PT}! {XF} trifft {GF} mit dem Stock im Gesicht.',
    'Hoher Stock mit Folgen: 2+2 für {XF}, {GF} muss kurz behandelt werden.',
    'Doppelte kleine Strafe gegen {XF} – {PT} hat jetzt vier Minuten lang einen Mann mehr.',
    'Das kann teuer werden für {T}: 2+2 gegen {XF} wegen hohen Stocks.',
    { t: 'Ausgerechnet jetzt! {XF} kassiert 2+2 – {T} liegt doch schon hinten.', if: ['trailing', 'late'], w: 4 },
  ],
  'tk.penalty.crosscheck': [
    'Crosscheck von {XF} gegen {GF} – zwei Minuten.',
    '{XF} räumt {GF} vor dem Tor mit dem Schaft ab. Crosscheck, zwei Minuten.',
    '{XF} muss wegen Crosschecks raus.',
    'Zu hart vor dem Tor: {XF} gegen {GF}, Crosscheck.',
  ],
  'tk.penalty.ellbogencheck': [
    'Ellbogen von {XF} gegen {GF} – zwei Minuten.',
    '{XF} fährt den Ellbogen aus, {GF} geht zu Boden. Zwei Minuten.',
    'Ellbogencheck: {XF} wandert in die Kühlbox.',
    '{XF} erwischt {GF} mit dem Ellbogen – das sieht der Schiedsrichter.',
  ],
  'tk.penalty.checkVonHinten': [
    'Check von hinten! {XF} gegen {GF} – zwei Minuten.',
    '{GF} dreht sich weg, {XF} checkt trotzdem – von hinten, zwei Minuten.',
    'Gefährliche Aktion von {XF}: Check von hinten gegen {GF}.',
    '{XF} muss wegen Checks von hinten raus, {GF} rappelt sich auf.',
  ],
  'tk.penalty.bandencheck': [
    'Check gegen die Bande: {XF} gegen {GF}, zwei Minuten.',
    '{XF} schiebt {GF} in die Bande – das war zu viel. Zwei Minuten.',
    '{XF} checkt {GF} gegen die Bande und muss raus.',
    'Zu hart an der Bande: zwei Minuten für {XF}.',
  ],
  'tk.penalty.bandencheck5': [
    'Große Strafe! {XF} checkt {GF} mit voller Wucht gegen die Bande – fünf Minuten.',
    'Fünf Minuten für {XF}! {GF} bleibt nach dem Bandencheck lange liegen.',
    '{XF} muss für fünf Minuten raus – Check gegen die Bande. Ein langes Powerplay für {PT}.',
    'Harte Strafe, aber vertretbar: fünf Minuten gegen {XF} nach dem Bandencheck an {GF}.',
    'Die Halle tobt: {XF} checkt {GF} in die Bande und bekommt fünf Minuten.',
    { t: 'Rudelbildung nach dem Bandencheck von {XF} – am Ende bleibt es bei fünf Minuten für ihn.', if: ['derby'], w: 3 },
  ],
  'tk.penalty.kopfcheck5': [
    'Check gegen den Kopf! {XF} trifft {GF} – fünf Minuten.',
    'Das war gefährlich: {XF} gegen den Kopf von {GF}, große Strafe.',
    '{GF} muss behandelt werden. {XF} bekommt fünf Minuten wegen Checks gegen Kopf und Nacken.',
    'Fünf Minuten für {XF} – solche Checks will niemand sehen.',
    '{XF} erwischt {GF} am Kopf. Der Schiedsrichter greift durch: fünf Minuten.',
    { t: 'Die Fans pfeifen {XF} gnadenlos aus – fünf Minuten nach dem Check gegen {GF}.', if: ['away'], w: 2 },
  ],
  'tk.penalty.torhueterbehinderung': [
    'Torhüterbehinderung: {XF} rempelt {GF} an. Zwei Minuten.',
    '{XF} fährt in {GF} hinein – Torhüterbehinderung.',
    '{XF} lässt {GF} im Torraum keine Luft. Der Schiedsrichter pfeift.',
    'Finger weg vom Goalie: zwei Minuten für {XF}.',
  ],
```

## I. Laufender Ticker – Überzahl, Auszeit, Trainer, Torhüter

```ts
  'tk.ppStart': [
    'Powerplay für {PT}.',
    '{PN} dürfen in Überzahl ran.',
    'Zwei Minuten mit einem Mann mehr für {PT}.',
    'Die Special Teams sind gefragt – {PT} in Überzahl.',
    '{PT} stellt die Powerplay-Formation aufs Eis.',
    'Jetzt muss das Überzahlspiel von {PT} zünden.',
    'Bully im Angriffsdrittel, {PT} im Powerplay.',
    'Fünf gegen vier – {PT} hat die Chance.',
    { t: 'Fünf gegen drei für {PT}! Das ist die Gelegenheit.', if: ['twoDown'], w: 10 },
    { t: 'Langes Powerplay für {PT}!', if: ['fuenf'], w: 6 },
    { t: 'Vier Minuten Überzahl für {PT} – da muss etwas gehen.', if: ['doppel'], w: 6 },
    { t: 'Die Chance zum Ausgleich: {PT} in Überzahl.', if: ['trailing', 'late'], w: 3 },
  ],
  'tk.timeout': [
    '{TR} nimmt die Auszeit.',
    'Auszeit {T}. {TR} hat genug gesehen.',
    '{TR} ruft seine Spieler zur Bank – Auszeit.',
    'Timeout {T}! {TR} muss die Mannschaft wieder ordnen.',
    { t: 'Nach zwei schnellen Gegentoren zieht {TR} die Notbremse: Auszeit.', if: ['zwei_schnelle_gegentore'], w: 4 },
    { t: 'Zwei Gegentore in kurzer Zeit – {TR} nimmt die Auszeit und redet Klartext.', if: ['zwei_schnelle_gegentore'], w: 4 },
    { t: '{TR} unterbricht den Lauf von {O} mit einer Auszeit.', if: ['zwei_schnelle_gegentore'], w: 3 },
    { t: 'Auszeit in der Schlussphase: {TR} zeichnet den letzten Angriff auf.', if: ['late'], w: 3 },
    { t: 'Das Momentum ist komplett bei {O} – {TR} reagiert mit einer Auszeit.', w: 1 },
  ],
  'tk.coach.forecheck_aggressiv': [
    '{TR} stellt um: {T} läuft jetzt früh an.',
    '{T} geht ins aggressive Forecheck – {TR} will die Wende.',
    'Jetzt wird früh gestört: {T} attackiert schon hinter dem gegnerischen Tor.',
    '{TR} riskiert mehr – zwei Mann im Forecheck.',
    { t: 'Rückstand, also volles Risiko: {TR} lässt sein Team hoch pressen.', if: ['rueckstand'], w: 3 },
    { t: 'Nach der Pause sieht man es sofort: {T} läuft viel früher an. {TR} hat reagiert.', if: ['drittelpause'], w: 3 },
  ],
  'tk.coach.forecheck_zurueck': [
    '{T} zieht sich zurück und wartet in der neutralen Zone.',
    '{TR} nimmt Tempo raus: {T} steht jetzt tiefer.',
    '{T} verwaltet – nur noch ein Mann im Forecheck.',
    '{TR} lässt sein Team abwartend spielen.',
    { t: 'Führung im Rücken – {T} stellt hinten dicht.', if: ['ausgleich_oder_fuehrung'], w: 3 },
    { t: 'Die Pausenansprache wirkt: {T} steht kompakter, {TR} spielt auf Konter.', if: ['drittelpause'], w: 3 },
  ],
  'tk.coach.abwehrform': [
    '{TR} stellt die Abwehr um.',
    '{T} verteidigt jetzt anders – {TR} hat reagiert.',
    'Neue Ordnung in der Defensive von {T}.',
    '{TR} zieht die Abwehr enger zusammen, die Mitte ist jetzt zu.',
    { t: 'Ein Kniff in der Pause: {TR} hat die Abwehr umgebaut, {O} findet kaum noch Lücken.', if: ['drittelpause'], w: 3 },
  ],
  'tk.pull': [
    '{G} verlässt das Eis – {T} bringt den sechsten Feldspieler!',
    'Alles oder nichts: {TR} nimmt den Torhüter raus.',
    'Das Tor von {T} ist leer, sechs gegen fünf!',
    '{G} fährt zur Bank, ein Angreifer mehr für {T}.',
    'Volles Risiko bei {T}: Torhüter raus.',
    'Noch {REST} – {TR} zieht {G}. Jetzt oder nie.',
    { t: 'Zwei Tore hinten, und {TR} nimmt den Torhüter schon früh raus. Mutig!', if: ['trail2'], w: 4 },
    { t: 'Bully im Angriffsdrittel, {G} geht vom Eis – sechs gegen fünf.', w: 2 },
  ],
  'tk.goalieBack': [
    '{G} ist zurück im Tor.',
    'Unterbrechung – {G} kehrt zurück zwischen die Pfosten.',
    '{T} bringt {G} wieder, das Tor ist nicht mehr leer.',
    'Der sechste Feldspieler geht runter, {G} kommt zurück.',
    'Das Experiment ist vorbei: {G} wieder im Kasten.',
  ],
  'tk.emptyNet': [
    'Das leere Tor lockt – {O} versucht es von weit hinten.',
    '{O} schießt aus dem eigenen Drittel auf das leere Tor … vorbei!',
    'Befreiungsschlag Richtung leeres Tor – knapp daneben.',
    'Icing! {O} wollte das leere Tor treffen, die Scheibe rutscht vorbei.',
    '{T} drückt mit sechs Mann, hinten ist das Tor sperrangelweit offen.',
    'Jeder Scheibenverlust kann jetzt das Ende sein – das Tor von {T} ist leer.',
    'Hochspannung in der {H}: sechs gegen fünf, noch {REST} auf der Uhr.',
    '{O} bekommt die Scheibe nicht raus – {T} schnürt sie mit dem sechsten Mann ein.',
  ],
```

## J. Laufender Ticker – Momentum, Serien, Checks, Bully

```ts
  'tk.momentum.50': [
    '{T} übernimmt jetzt das Kommando.',
    'Das Spiel kippt Richtung {T}.',
    '{T} kommt immer besser rein.',
    '{T} hat jetzt mehr vom Spiel.',
    '{N} machen Druck, {O} kommt kaum noch raus.',
    'Die Schusszahlen sprechen jetzt für {T}.',
    '{T} spielt sich im Angriffsdrittel fest.',
    { t: 'Die Halle merkt es: {T} drückt jetzt.', if: ['home'], w: 2 },
    { t: '{T} wird stärker – die Heimfans werden leiser.', if: ['away'], w: 2 },
  ],
  'tk.momentum.80': [
    'Sturmlauf von {T}!',
    'Einbahnstraßen-Eishockey: {T} rennt an, {O} wirft sich in alles.',
    '{O} wankt – {T} schnürt den Gegner im eigenen Drittel ein.',
    '{T} ist jetzt drückend überlegen.',
    '{O} kommt kaum noch über die rote Linie.',
    'Jetzt brennt es lichterloh vor dem Tor von {O}!',
    'Welle um Welle rollt auf das Tor von {O} zu.',
    { t: 'Die {H} steht – {T} wird von den Rängen nach vorn gepeitscht!', if: ['home'], w: 3 },
    { t: '{T} wirft jetzt alles nach vorn – der Ausgleich liegt in der Luft.', if: ['trailing', 'late'], w: 4 },
  ],
  'tk.shotSeries.geblockt': [
    'Schon der {NS} geblockte Schuss in Folge – {O} wirft sich in alles.',
    '{O} blockt und blockt – {T} kommt nicht durch.',
    'Wieder geblockt! {O} verteidigt mit allem, was es hat.',
    'Kein Schuss kommt durch: {O} macht die Schussbahnen zu.',
    '{T} schießt, {O} blockt – das geht jetzt minutenlang so.',
  ],
  'tk.shotSeries.vorbei': [
    '{T} schießt fleißig, aber das Tor treffen sie nicht.',
    'Wieder vorbei – {T} fehlt die Präzision.',
    'Das Visier ist bei {T} gerade verstellt.',
    '{T} trifft den Kasten nicht. Der {NS} Fehlschuss in kurzer Zeit.',
    'Viele Abschlüsse, wenig Gefahr: {T} zielt daneben.',
  ],
  'tk.shotSeries.paraden': [
    '{G} pariert alles, was auf ihn zukommt.',
    'Schuss um Schuss – {G} hat sie alle.',
    '{T} schnürt die Gäste ein, aber {G} ist nicht zu überwinden.',
    'Die {NS} Parade in kurzer Zeit für {G}.',
    '{G} muss jetzt richtig arbeiten.',
    { t: '{T} schnürt {O} ein, aber {G} hält den Laden zusammen.', if: ['pp'], w: 2 },
  ],
  'tk.hardHit': [
    '{HT} mit dem krachenden Check – das hat gesessen.',
    'Bumm! {HT} räumt an der Bande auf.',
    '{HT} nimmt seinen Gegenspieler mit voller Wucht aus dem Spiel.',
    'Harter, aber fairer Check von {HT}. Die Halle raunt.',
    '{HT} checkt, die Plexiglasscheibe wackelt.',
    '{HT} macht klar, wer hier in den Ecken das Sagen hat.',
    'Eishockey ist kein Ballett: {HT} teilt kräftig aus.',
    'Da kracht es an der Bande – {HT} mit dem Hit.',
    '{HT} erwischt seinen Gegner im Torraum – sauber, aber hart.',
    { t: 'Schon der {NS} harte Check von {HT} heute – der hat Lust auf Körperspiel.', if: ['serie'], w: 4 },
    { t: '{T} geht jetzt richtig auf den Körper – Check um Check.', if: ['serie'], w: 3 },
    { t: 'Derby-Stimmung! {HT} mit dem Check, die Fans fordern mehr.', if: ['derby'], w: 3 },
  ],
  'tk.faceoffLate': [
    'Bully im Angriffsdrittel – {AK} gewinnt es für {T}. Jetzt wird es heiß.',
    'Wichtiges Bully geholt: {AK} legt zurück, {T} hat die Scheibe in der Angriffszone.',
    '{AK} gewinnt das Anspiel vor dem Tor von {O} – noch {REST}.',
    'Das Bully geht an {T}! {AK} macht das wichtig.',
    'Gewonnenes Bully in der Schlussphase: {AK} gegen {GS}, Vorteil {T}.',
    { t: 'Sechs gegen fünf und das Bully gewonnen – {AK} gibt {T} die Chance!', if: ['extraAttacker'], w: 4 },
  ],
```

## K. Laufender Ticker – Drittelfazit, Statistik, Overtime

`tk.periodSummary` steht nach `tk.periodEnd` und ist ausführlicher. {PSH} = Schüsse im Drittel (Heim:Gast), {D} = das bessere Team.

```ts
  'tk.periodSummary': [
    'Zwischenfazit: {SC} nach diesem Abschnitt, die Schüsse {PSH}. {D} hatte mehr vom Spiel.',
    '{D} war das aktivere Team, die Schussbilanz {PSH} unterstreicht das. Auf der Anzeigetafel: {SC}.',
    'Ein Drittel mit viel Tempo und Zweikämpfen. {D} etwas zwingender – Schüsse {PSH}, Stand {SC}.',
    'Ausgeglichener Abschnitt, Schüsse {PSH}. Noch hat keiner das Spiel im Griff – {SC}.',
    { t: 'Viel Kampf, wenig Chancen. Schüsse {PSH} – beide Abwehrreihen stehen sicher.', if: ['shotsEven'], w: 2 },
    { t: 'Das Ergebnis passt nicht zum Spiel: {D} hat {PSH} geschossen, steht aber bei {SC}.', if: ['againstRun'], w: 4 },
    { t: '{D} hat diesen Abschnitt dominiert – {PSH} Schüsse. Für {B} wird es jetzt schwer.', if: ['dominant', 'someoneLeads'], w: 3 },
    { t: 'Der Mann des Drittels steht im Tor: {G} hält {B} mit vielen Paraden im Spiel.', if: ['goalieStar'], w: 4 },
    { t: 'Die Special Teams haben den Unterschied gemacht – das Powerplay-Tor bringt {L} das {SC}.', if: ['ppDecides'], w: 3 },
    { t: 'Torlos, aber nicht langweilig: Schüsse {PSH}, beide Torhüter mit starken Szenen.', if: ['goalless'], w: 3 },
    { t: 'Nach vierzig Minuten führt {L} {SC}. {B} muss im Schlussdrittel mehr Druck aufs Tor bringen.', if: ['p2', 'someoneLeads'], w: 2 },
    { t: '{SC} nach vierzig Minuten – uns erwartet ein hochspannendes Schlussdrittel.', if: ['p2', 'tied'], w: 3 },
    { t: 'Die Gäste haben sich hier mehr als gut verkauft: {SC}, Schüsse {PSH}.', if: ['away'], w: 1 },
    { t: 'Der Derbycharakter war in jeder Sekunde zu spüren. Stand {SC}, Schüsse {PSH}.', if: ['derby'], w: 2 },
    { t: '{L} hat die Overtime verhindert – oder doch nicht? {SC} nach sechzig Minuten.', if: ['toOT'], w: 3 },
  ],
  'tk.stat.paraden': [
    '{G} steht schon bei {SV} Paraden.',
    '{SV} Paraden für {G} – er hält sein Team im Spiel.',
    'Was für ein Abend für {G}: {SV} Schüsse pariert.',
    'Die Statistik lügt nicht: {SV} Paraden von {G}.',
  ],
  'tk.stat.dritteStrafe': [
    'Schon die dritte Strafe für {X} heute – das kostet {T} Kraft.',
    '{X} sammelt Strafminuten: zum dritten Mal in der Kühlbox.',
    'Dritte Strafe gegen {X}. Sein Trainer wird nicht begeistert sein.',
    'Disziplin ist heute nicht die Stärke von {X} – Strafe Nummer drei.',
  ],
  'tk.stat.torserie': [
    'Das {NS} Spiel in Folge mit einem Tor für {S}.',
    '{S} ist nicht zu stoppen – trifft im {NS} Spiel in Folge.',
    'Seine Serie hält: {S} hat jetzt im {NS} Spiel nacheinander getroffen.',
    '{S} hat einen Lauf – der {NS} Treffer in Serie.',
  ],
  'tk.ot3v3': [
    'Drei gegen drei – jetzt ist das Eis plötzlich riesig.',
    'Overtime mit drei Feldspielern je Team: Platz ohne Ende, Konter ohne Ende.',
    'Wer jetzt die Scheibe verliert, hat sofort ein Problem. Drei gegen drei!',
    '{T} lässt die Scheibe laufen und wartet auf die Lücke – typisches Overtime-Eishockey.',
    'Hin und her in der Verlängerung – beide Teams suchen den Lucky Punch.',
    'Viel Geduld bei {T}: Bloß nicht die Scheibe herschenken.',
    'Zwei gegen eins in der Overtime! Das wird gefährlich …',
    'Die Torhüter stehen jetzt im Mittelpunkt – Chancen im Minutentakt.',
    { t: 'Die Kraft lässt nach, die Wechsel werden kürzer. Noch {REST} in der Verlängerung.', if: ['late'], w: 3 },
  ],
```

## L. Ergänzungen zu heutigen Schlüsseln

Sie kommen an das Ende der vorhandenen Listen in `catalog.ts`. Die Füllsätze bleiben selten (höchstens einer je 3–4 Minuten).

```ts
  // an 'tk.quiet' anhängen
    'Taktisch geprägte Minuten – beide Teams warten auf den Fehler des anderen.',
    'Viel Hin und Her in der neutralen Zone, Torszenen bleiben aus.',
    'Eine Unterbrechung jagt die nächste – Icing, Abseits, Bully.',
    'Die Abwehrreihen haben gerade alles im Griff.',
    'Beide Torhüter verleben ruhige Minuten.',
    'Durchschnaufen auf beiden Seiten – das Tempo ist raus.',
    'Kaum Abschlüsse in den letzten Minuten, viel Arbeit an den Banden.',
    { t: 'Das Spiel plätschert dahin – {T} verwaltet das {SC}.', if: ['leading'], w: 2 },
    { t: 'Die Uhr läuft für {T}, und genau so spielen sie auch.', if: ['leading', 'p3'], w: 2 },
    { t: 'Die Fans werden ungeduldig – auf dem Eis tut sich wenig.', if: ['home'] },

  // an 'tk.soAttempt' anhängen
    { t: '{S} fährt langsam an, wartet … und schiebt ein! {SC}.', if: ['scored'] },
    { t: '{S} mit dem Schuss in den Winkel – keine Chance für {G}. {SC}.', if: ['scored'] },
    { t: '{S} zieht zur Rückhand – {G} macht den Spagat und hält. {SC}.', if: ['failed'] },
    { t: '{S} trifft nur den Pfosten! {SC}.', if: ['failed'] },
    { t: 'Die ganze {H} hält den Atem an … {S} – TOR! {SC}.', if: ['scored', 'sudden'], w: 3 },
    { t: '{G} fährt raus, verkürzt den Winkel – und {S} findet keine Lücke. {SC}.', if: ['failed'] },

  // an 'tk.ppKilled' anhängen (nur bei überstandener Unterzahl)
    'Ohne Gegentor überstanden – Applaus für die Unterzahl-Formation.',
    { t: 'Fünf Minuten Unterzahl, und {T} hat sie schadlos überstanden! Was für eine Leistung.', if: ['fuenf'], w: 6 },
    { t: 'Vier Minuten in Unterzahl ohne Gegentor – {T} feiert das wie einen Sieg.', if: ['doppel'], w: 6 },
    { t: 'Fünf gegen drei überstanden! {T} hat geblockt, was zu blocken war.', if: ['twoDown'], w: 6 },
```
