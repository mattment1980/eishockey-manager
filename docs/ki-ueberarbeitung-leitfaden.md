# KI-Überarbeitung – Leitfaden (K-22)

Festgelegt von Matthias am 23.12.2026. **Dieses Dokument führt durch die Überarbeitung von Budget, Kader und Markt der KI.**
Ziel: Die Logiken werden hier neu gebaut, danach prüft und kalibriert T-14 Schicht 5 das Ergebnis. **T-14 Schicht 5 ist bis dahin pausiert.**

Grundlagen: `ki-ueberarbeitung-bestand.md` (Ist) · `ki-ueberarbeitung-ueberlegungen.md` (Idee von Matthias, Prüfung, Fragen Ü1–Ü8) · `ki-ueberarbeitung-analyse.md` (Befunde S4-L2).

## Reihenfolge

| Schritt | Inhalt | Offene Fragen | Stand |
|---|---|---|---|
| **1 Preise aus Verhandlungen** | Preisformel durch Einzelverhandlungen ersetzen (L2), Abgang unter dem Basispreis (L3); B-39 beheben | – | gebaut auf `k22-ki`, Tests grün, nicht simuliert, nicht online |
| **2 Planungsprozess** | drei Phasen mit je fünf Schritten, Platzplan (L8); Fixkosten nur in Klassen einteilen, Höhe bleibt | – | gebaut auf `k22-ki` (L8, L10 bis L14, L16 bis L19), noch nicht simuliert |
| **3 Einnahmen und Fixkosten** | Schere zwischen Arm und Reich (`ki-ueberarbeitung-schere.md`) | Ü6 | gebaut auf `k22-ki` (L15, L20 bis L23), noch nicht simuliert; Zuschauer und Fixkosten bleiben |
| **4 Markt** | Aufhebungsvertrag zum Saisonende (L25, L26), Talente ohne Vertrag (L27), Verträge und Planung bei Abstieg (L28, L29) | Ü8 | gebaut auf `k22-ki`, Tests grün, nicht simuliert, nicht online |
| danach | T-14 Schicht 5: Abdeckungsliste, prüfen, kalibrieren (`t14-daten/abdeckung-schicht5.md`) | E1–E13 der Abdeckungsliste | Liste angepasst (Fassung 2, 24.12.2026), wartet auf Freigabe |

**Warum so:** Der Bedarf in Schritt 2 rechnet mit Marktpreisen, die müssen vorher stimmen. Fixkosten vergrößern die Schere und gehören zu den Einnahmen. Den Markt zu öffnen, bevor die Schere begrenzt ist, würde sie vergrößern.

## Arbeitsweise

- Je Schritt: Entscheidungen nach Schema (Situation, Complication, Solution, Recommendation), dann bauen, dann der nächste Schritt.
- Bau auf einem eigenen Zweig. **Veröffentlicht wird alles zusammen**, nur auf „Deploy“.
- Beim Bauen nur Tests und Rechnungen am Code. Simuliert wird erst, wenn mehrere Schritte stehen, und nur nach Rückfrage. Damit die Wirkung einzelner Schritte trennbar bleibt, ist jeder Schritt einzeln schaltbar; die Schalter werden nach dem Deploy abgebaut.
- Keine Hilfsgrößen, keine Regel nur für eine Liga, gleiche Regeln für KI und Manager-Verein.

## Entscheidungen

| Kennung | Entscheidung | Datum |
|---|---|---|
| Ü1 | Zielbild: Planung in drei Phasen mit fünf Schritten, mit den Änderungen aus `ki-ueberarbeitung-ueberlegungen.md` Abschnitt 4 | 23.12.2026 |
| L1 | Reihenfolge und Arbeitsweise wie oben; T-14 Schicht 5 pausiert | 23.12.2026 |
| L2 | **Preise entstehen aus einzelnen Verhandlungen** (Idee Matthias): Basispreis aus Stärke, Alter, Position und Potenzial = Forderung des Spielers; mehrere Bieter treiben hoch, ohne Angebot sinkt die Forderung; Marktpreis = Durchschnitt echter Abschlüsse, nur zur Planung. Ersetzt die monatliche Preisformel aus P-08 | 23.12.2026 |
| L3 | **Der Markt reguliert sich über Abgänge** (Idee Matthias): Wer nicht mindestens Basispreis −25 % erzielt, beendet die Karriere (kommt nie wieder) oder geht ins Ausland (kommt nach 1 bis 3 Jahren zurück) | 23.12.2026 |
| L4 | Ab 31 Karriereende, bis 30 Ausland. Abgänge werden nicht automatisch ersetzt: neue Spieler nur bei echten Lücken, Rückkehrer zuerst. Liegen die Abschlüsse dauerhaft unter dem Basispreis, kommen weniger nach | 23.12.2026 |
| L5 | **Der Basispreis passt sich langsam an die echten Abschlüsse an** (Matthias; ändert „fest“ aus L2): über 12 Monate stetig nach oben, wenn dauerhaft über Basispreis abgeschlossen wird, und ebenso wieder nach unten | 23.12.2026 |
| L6 | Kleinster Basispreis so, dass er bei −25 % das Mindestgehalt ergibt: 16 T€ (16 × 0,75 = 12) | 23.12.2026 |
| L7 | **Kaderbau in Reihenfolge** (Matthias): früh das Gerüst aus Topspielern, später die Ergänzungsspieler. Wer erst im Juli plant, findet noch Spieler, aber keine besonders guten. Warten auf Rabatt ist erlaubt und hat diesen Preis | 23.12.2026 |
| L8 | **Platzplan** (Idee Matthias): Aus dem Saisonziel folgt die nötige Stärke, daraus Stärke und Budget je Platz (z. B. 1. Reihe LW, C, RW) als Spanne „von/bis“. Der Verein bietet bis zur Obergrenze des Platzes. Nach jedem Abschluss sinkt das verfügbare Budget. Für einen besonders wichtigen Spieler darf er darüber gehen und muss dann andere Plätze kürzen. Ersetzt S1.5; Bau in Schritt 2 | 23.12.2026 |
| L9 | Aus dem Ausland kommt nur zurück, wer hier wieder mindestens seinen Basispreis bekäme (S1.6) | 23.12.2026 |
| L10 | **Planziel (Ü4, Variante C):** Der Verein startet mit Anspruch und letzter Platzierung und prüft mit dem Platzplan, ob er es bezahlen kann. Reicht das Geld nicht für alle „von“-Werte, senkt er das Ziel um eine Stufe und rechnet neu. Das offizielle Saisonziel Ende August bleibt | 23.12.2026 |
| L11 | **Grenze beim Kürzen:** Geht ein Verein für einen Spieler über das Budget des Platzes, sinken die anderen Plätze höchstens auf ihr „von“ | 23.12.2026 |
| L12 | **Profil nach Vereinscharakter:** Mäzen Stars, Konzern und Tradition ausgewogen (Verteilung der Startwelt), Ausbildungsverein und Aufsteiger Breite. Zielstärke je Platz aus Planziel und Profil; „von“ = Basispreis eines halben Punkts schwächer, „bis“ = eines halben Punkts stärker. Überschlag Liga 1 bei gleicher Mannschaftsstärke: Stars +5 %, Breite −3 % Kosten. Später messen: kein Profil klar überlegen, Stars finden Abnehmer | 23.12.2026 |
| L13 | **Riskante Einnahmen (Ü2, Variante C):** weitere Playoffs und Erfolgsboni der Sponsoren mit ihrer Eintrittschance einplanen, abzüglich der Prämien, die im selben Fall fällig werden; nur für Ausgaben, die nach einem Jahr enden. Ändert E25 | 23.12.2026 |
| L14 | **Reserve (Ü3, Variante C):** Untergrenze aus dem Stresstest je Verein, der einzige Puffer; keine zusätzlichen Abschläge. Er schrumpft, sobald Liga, Playoffs und Sponsoren feststehen. Was über der Obergrenze liegt, fließt über drei Jahre verteilt in den Plan, als eigene Zeile | 23.12.2026 |
| L15 | **Vorgabe für Schritt 3** (Matthias): Bei den Vereinen oben vor allem an der Einnahmenseite arbeiten, nicht nur an der Verwendung | 23.12.2026 |
| L16 | **Verwendung des Überschusses (Ü5, B und C kombiniert):** Erst prüft der Verein, ob das nächsthöhere Ziel bezahlbar ist. Danach bestimmt die Lage die Reihenfolge der Töpfe, im Topf entscheidet der Nutzen je Euro. Weiter zum nächsten Topf, sobald sich nichts mehr lohnt (Kader: über dem „bis“; Halle und Geschäftsstelle: Rückzahlung länger als die Geduld; Nachwuchs: Niveau passt). Kein Nutzenvergleich über Töpfe hinweg. Win now: Kader → Halle/Geschäftsstelle → Nachwuchs · Win tomorrow: Nachwuchs/Talente → Halle → Kader · Build: Halle/Geschäftsstelle → Nachwuchs → Kader · Survive: Reserve → Kader → Rest. Zuletzt Prestige-Bauten | 23.12.2026 |
| L17 | **Personal neben der Mannschaft bekommt ein eigenes Budget (Ü7):** Pflichtrollen sind Fixkosten, zusätzliches Personal konkurriert in den Töpfen | 23.12.2026 |
| L18 | **Bauplan Schritt 2 freigegeben.** Für den Manager-Verein zunächst nur getrennte Budgets anzeigen; Platzplan im Kaderplaner später (I-72) | 23.12.2026 |
| L19 | **Ziel erhöhen über mehrere Stufen (B):** Ein Verein plant so viele Stufen über seinem Wunschziel, wie Geld (Mitte der Spannen) und Markt hergeben. Bekannter Nachteil: reiche Vereine ziehen sportlich eher davon | 23.12.2026 |
| L20 | **Standort zählt bei den Sponsoren halb** (0,88–1,18 statt 0,76–1,35, `MARKET_VALUE.SPREAD` 0,5), bei den Zuschauern weiter voll. Messwert für die Spitze der Liga 1: Einnahmen etwa so hoch, wie ein Titelkader kostet (rund 20 Mio.), keine Grenze im Spiel | 24.12.2026 |
| L21 | **Mäzen zahlt nur nach Bedarf** („kein Festgeldkonto“): was laut Finanzplan bis zum Wunschziel fehlt, höchstens der bisherige Betrag. Auf Bitten nichts, solange das Konto über dem Polster liegt | 24.12.2026 |
| L22 | **Erfolg bei Sponsoren relativ zum Saisonziel** (Idee Matthias): Ziel erreicht = gleich, je Stufe darüber oder darunter ±4,5 %, höchstens ±18 %, letzte drei Jahre 50/30/20 %. Meister mindestens +1 Stufe. Maßstab ist das Ziel des Vereins ohne Zielverschiebung. Bewusste Folge (Prüfbericht Fund 6): Der Meister zählt immer mindestens +1, ein Gegenstück unten fehlt; wird mit K15 gemessen | 24.12.2026 |
| L23 | **Sponsorenboni nach den Verträgen planen:** jeder Bonus mal seiner Chance beim Planziel statt fester Aufschlag je Ziel; dazu 10 % aus Terminen und Aktionen | 24.12.2026 |
| L24 | **Mäzen zahlt überteuerte Verträge nicht mit:** Bei seinem Bedarf zählt jeder Spieler höchstens mit dem „bis“ seines Platzes, Spieler über die 25 Plätze hinaus gar nicht | 24.12.2026 |
| L25 | **KI ersetzt laufende Verträge** nur zum Saisonende (nach der Saisonbilanz): Ersatz am Markt mindestens 1,0 Punkte stärker und im Budget, Abfindung (80 % der übrigen Saisons) nur aus Geld über der Reserve | 24.12.2026 |
| L26 | **Aufhebungsvertrag zum Saisonende** ist für Manager und KI jederzeit möglich. Abfindung sofort fällig und vom Konto gedeckt; der Spieler zählt danach wie auslaufend und kann nicht zum selben Verein zurück | 24.12.2026 |
| L27 | **Talente ohne Vertrag hören Ende August auf** (Deutsche bis Saisonalter 20, auch aus der Akademie des Managers); nur 5-Sterne-Talente bleiben auf dem Markt | 24.12.2026 |
| L28 | **Nach feststehendem Auf- oder Abstieg zählt nur, wer bleibt:** Wer durch Ligavertrag oder Abstiegsklausel geht, gilt ab dann wie auslaufend (Plan, Markt, Kaderplaner, Kadergrenze, Sanierung), Gehälter mit der vereinbarten Kürzung. Vorverträge mit Abstiegsklausel verfallen ebenfalls. Regel an einer Stelle: `contractAfterMove` | 24.12.2026 |
| L29 | **Abstiegsbedrohte Vereine verpflichten nur noch mit Ligavertrag** (Idee Matthias): ab November (Beginn der Verhandlungen für die nächste Saison, vorher ab Februar) auf den letzten drei Plätzen, bis die Saison entschieden ist. Der Etat bleibt der der heutigen Liga | 24.12.2026 |
| L30 | **Erst Zusage, dann Aufhebung** (ergänzt L25, entschieden im Prüf-Chat): Die KI hebt einen Vertrag erst auf, wenn der Ersatz fest zugesagt hat; die Abfindung ist schon beim Gebot zurückgelegt. Gebaut 24.12. (`settleSwaps`, `club/endContract.ts`) | 24.12.2026 |
| L31 | **Mäzen springt ein, wenn das Ziel deutlich sinkt** (ändert L21, entschieden im Prüf-Chat): Fiele das Planziel um zwei oder mehr Stufen oder auf Klassenerhalt, zahlt er bis eine Stufe unter dem Wunschziel (Wunsch Pre-Playoffs: bis Pre-Playoffs). Reicht der Höchstbetrag nicht, zahlt er für so viele Stufen, wie es reicht, sonst nichts. L24 und Höchstbetrag bleiben. Gebaut 24.12. (`club/clubPlan.ts`) | 24.12.2026 |
| L32 | **Ziel sinkt nur, wenn das Geld spart** (ergänzt L10, Prüfbericht Fund 1, Variante A): Trägt das Geld kein Ziel, gilt das mit der kleinsten Lücke. Der Fehlbetrag bleibt offen im Plan; ihn decken Reserve, Mäzen oder Aufhebungsverträge | 24.12.2026 |
| L33 | **Bedenkzeit endet vor dem Saisonwechsel** (Fehlerbehebung): Offene Angebote verfallen am 1. August, Spieler ließen sich aber teils bis September Zeit. Jetzt entscheidet jeder bis Ende Juli; die volle Bedenkzeit kürzt sich im gleichen Verhältnis. Gilt auch für Angebote des Managers | 24.12.2026 |
| L34 | **Eine Formel für das Saisonziel: Anspruch, Geld und Kader** (Idee Matthias; ändert L10): je Teil der Rang in der eigenen Liga, gewichtet und neu durchgereiht, die Zahl der Titelkandidaten je Liga bleibt. Planziel: Anspruch 40 %, Geld 40 %, Kader 20 %. Vorläufiges Ziel am 1. August und endgültiges Ende August: Kader 60 %, Anspruch 20 %, Geld 20 % (Richtung Matthias, Zahlen Startwerte). `GOAL_WEIGHTS`, `lead/goalRank.ts` | 24.12.2026 |
| L35 | **Verfehltes Planziel kostet Vertrauen** (Idee Matthias): Liegt das endgültige Ziel unter dem Planziel vom Saisonende, verliert der Vorstand 3 Punkte Vertrauen je Stufe (Startwert, `LEAD.PLAN_MISS`). Für KI und Manager gleich, ohne das Paket der Vorstandssitzung; der Manager sieht das Planziel dort | 24.12.2026 |
| L36 | **Austausch im Plan** (Prüfbericht Fund 2, Variante B): Ist das Wunschziel mit den laufenden Verträgen nicht erreichbar, plant die KI zum Saisonende Austausche ein – nur Spieler, für die der Platz einen mindestens 1,0 Stärkeren zulässt, nur mit Geld über der Reserve, ohne die U23-Regel zu verschlechtern. Er hält das Wunschziel, begründet aber kein höheres. Dazu: Eine Lücke im Kader liegt dort, wo die Stärke fehlt, nicht in der vierten Reihe (`assignSlots`) | 24.12.2026 |
| L37 | **Nachbessern, bis der Spieler überzeugt ist** (Fehlerbehebung zu L8): Nennt der Berater eine Forderung, die in den Platz passt, geht die KI darauf ein. Überzeugt ihr Gebot nicht, bessert sie wöchentlich nach bis zum „bis“, auch ohne Mitbieter; geht es nicht mehr, zieht sie zurück und fragt den Spieler `DECISION.AGAIN` Tage nicht wieder. Vorher blieben fast alle Sommergebote bis zum Verfall am 1. August liegen | 24.12.2026 |
| L38 | **Pflichtplätze ab Juli selbst füllen** (Verdacht Prüfbericht): Unter der Mindestbesetzung nimmt der Verein ab 1. Juli den besten Spieler, der in den Plan passt, statt weiter zu warten (`SLOT_PLAN.MUST_FROM`). Der Automatismus am 1. August bleibt nur für Notfälle und zahlt nie mehr als das „bis“ der offenen Plätze | 24.12.2026 |
| L39 | **Anträge laufen neben der Planung weiter** (bestätigt K-14 E1): Ersatz bei langem Ausfall und sportliche Chance auch nach Beginn der Planung im Oktober, bis zum Wechselschluss; Regeln unverändert (ab 30 Tagen, Vereinslose, Vertrag bis Saisonende, nur Geld über der Untergrenze). Ein Ersatz je Ausfall, nicht jede Woche einer | 24.12.2026 |
| L40 | **Vereinsführung gibt Geld, Kaderplanung wählt Spieler** (Prüfbericht Fund 8): `club/clubPlan.ts` gibt Stärke und Höchstbetrag für Abfindungen vor und gibt den benötigten Betrag frei (`plan.severance`); `club/squadPlan.ts` macht den Platzplan, wählt die Austausche und meldet, ob das Ziel erreichbar ist. Die Kaderplanung sieht kein Konto. Leitlinie Kaderbreite entfällt. Pläne auf 162 Startvereinen unverändert | 24.12.2026 |
| L41 | **Drei Bietertypen** (Prüfbericht Fund 8, ersetzt die Leitlinie Zahlungsbereitschaft): nüchtern (vorsichtig) steigt bei „bis“ aus, normal (mittel) geht für höchstens 1 Spieler 0,5 Punkte darüber, hitzig (risikofreudig) für höchstens 2 Spieler 1,0 Punkte. Nur Gerüstplätze, nur im Wettbewerb. Vertrauen unter 45: eine Stufe hoch; ab Sparstufe 1 nüchtern. Risikofreude = Vereinstyp mit fester Eigenart (`bidderOf`, `SLOT_PLAN.BID_*`) | 24.12.2026 |
| L42 | **Auf- und Absteiger: Sponsoren nach der neuen Liga** (Fehlerbehebung zu L28): Der Sommerplan rechnet Ligaklauseln und Ausstiege der Sponsoren schon mit, und Angebote für die kommende Saison bemessen sich an der Liga, in der der Verein dann spielt (vorher an der alten, auch beim Manager). Verträge, die erst ab der neuen Saison laufen, werden beim Wechsel nicht noch einmal angepasst (`dealsAfterMove`, `deal.from`) | 24.12.2026 |
| L43 | **Mindestkader mit kleinem Puffer** (Prüfbericht Fund 9): nötige Stärke für das Planziel plus 0,2 Punkte (`SLOT_PLAN.GOAL_BUFFER`), weil im Sommer alle aufrüsten. Reicht das Geld nur ohne Puffer, bleibt das Ziel und der Puffer entfällt. Ersetzt das stufenweise Hochplanen aus L19: Das Ziel kommt allein aus L34 | 24.12.2026 |
| L44 | **Übriges Geld in Anteilen nach Lage** (ändert L16; Kader / Halle und Geschäftsstelle / Nachwuchs): Win now 70/20/10, Win tomorrow 30/20/50, Build 30/50/20, Survive erst Reserve, dann Kader, Dynastie 100/0/0 (`SURPLUS_SHARE`). Was ein Topf nicht lohnend ausgibt, geht in den Kader. Sporträume zahlt der Topf Halle; Reisen, Ausrüstung und Prestige nur, was der Kader nicht mehr ausgeben kann | 24.12.2026 |
| L45 | **Maximum aus dem Kadergeld** (Idee Matthias): Die Kaderplanung plant so stark, wie Geld und Markt es hergeben, auch über das Ziel hinaus und mit Austausch (ergänzt L36). Über dem Mindestkader nimmt sie das Beste, was der Markt hat, statt auf das Maximum zu warten. Ausländer werden an ihrem eigenen Basispreis gemessen, nicht an dem für Deutsche. Einmalgeld weiter nur in einjährige Verträge | 24.12.2026 |
| L46 | **Dynastie** (Idee Matthias): eigener Zustand am Verein, das Saisonziel heißt weiter „Titel“. Beginn: Mäzen nach 1 Titel, Tradition und Konzern nach 2 Titeln in 3 Jahren, Ausbildung und Aufsteiger nie; nur Titel der heutigen Liga, nur mit bezahlbarem Mindestkader. Der Vorstand verlangt jedes Jahr den Titel. Bleibt er aus: Vertrauen −4, je weiterem Titel −2 mehr, höchstens −12 (Startwerte Bau-Chat). Finale verpasst: vorbei, danach zählen nur neue Titel. Stil fest: Mäzen Stars und hitzig, Tradition ausgewogen und normal, Konzern Breite und nüchtern. Gilt für KI und Manager; Fenster bei Beginn, Fortsetzung und Ende (`club/dynasty.ts`, `DYNASTY`) | 24.12.2026 |
| L47 | **Gebote nach Mehrwert für die Mannschaft** (Prüfbericht Fund 10; ändert L8, L41): Höchstgebot = Preis der besten verfügbaren Alternative + was derselbe Zugewinn an Mannschaftsstärke auf anderen offenen Plätzen kosten würde, mindestens das „bis“ (Auslegung Bau-Chat). Bringt Geld anderswo keine Stärke, begrenzt nur das freie Geld, und bei der Auswahl zählt dann nur der Spieler, nicht sein Preis. Alle übrigen Plätze behalten ihr „von“. Bietertyp = Anteil am Mehrwert 80 / 100 / 120 % (`SLOT_PLAN.BID_SHARE`), feste Zahl von Spielern und Bindung ans Gerüst entfallen. Grenze je Vertrag 20 / 17,5 / 15 % des Spielerbudgets (`SQUAD.MAX_CONTRACT`). Nachbessern gleich bis zur Führung; wer nicht mithalten kann, steigt aus und macht den Platz frei. Einmalgeld trägt auch beim Nachbessern nur Einjahresverträge. `AI_MONEY.MAX_CONTRACT_SHARE` (12 %) wirkt mit K-22 nicht mehr (`club/bid.ts`) | 24.12.2026 |
| L48 | **Niemand sagt zu, bevor alle bieten durften** (Prüfbericht Fund 11, Punkte 1 und 2; ändert L8): Mit laufendem Vertrag frühestens nach der ersten gemeinsamen Marktrunde (erster Montag ab 1. November). „Klar vorne“ vor dem Stichtag zählt nur mit mindestens zwei Angeboten. Ausnahme bei beidem: Eigengewächs, solange nur sein Ausbildungsverein verhandeln darf. Auslegung Bau-Chat: Vereinslose unterschreiben mitten in der Saison weiter sofort, sonst fände ein Verein bei Verletzungen nicht rechtzeitig Ersatz | 24.12.2026 |
| L49 | **Letzte Runde** (Fund 11, Punkt 3): Am letzten Montag vor dem Stichtag bleiben die drei besten Angebote, neue kommen nicht dazu. Die KI gibt ihr letztes Gebot verdeckt ab, es gilt erst am Stichtag, bindet aber sofort ihr Geld. Wer nichts tut, dessen Angebot gilt weiter. Überzeugt keines, ist der Markt für den Spieler wieder offen, neue Frist 21 Tage. Liegt zwischen erstem Angebot und Stichtag kein Montag (nur bei sehr kurzen Fristen Ende Juli), entscheidet er ohne letzte Runde. Code `market/finalRound.ts` | 24.12.2026 |
| L50 | **Fünf Stufen und Fenster** (Fund 11, Punkte 4 und 6): klar vorne ab 0,3, vorne ab 0,08, knapp bis −0,08, hinten bis −0,3, sonst klar hinten. Manager: eigenes Fenster und Halt bei „Weiter“ nur bei eigenen Spielern, um die ein anderer Verein mitbietet und für die sein Angebot in der Runde ist; ohne eigenes Angebot nur eine Meldung. Fremde Spieler: Stand auf der Marktseite. Frist statt Warten (Multiplayer), kein Überbieten nach dem Stichtag | 24.12.2026 |
| L51 | **Letztes Gebot der KI** (Fund 11, Punkt 5): Anteil der Luft bis zum Höchstgebot (L47) je Bietertyp und Stufe, `SLOT_PLAN.FINAL_RAISE`, vorläufige Werte. Angebote außerhalb des Kaderplans (Anträge in der Saison) bleiben, wie sie sind | 24.12.2026 |
| L52 | **Ab der Saisonbilanz planen mit Spielern, die zu haben sind** (Fund 11, Punkt 7; ändert L45): Jeder Verfügbare zählt für einen Platz, der stärkste für den stärksten. Was der Kader nicht braucht, geht im selben Sommer im Verhältnis der Anteile (L44) an Halle und Nachwuchs, dann Reisen und Ausrüstung, dann Prestige. Phase I bleibt beim stärksten Spieler der Liga. Auslegungen Bau-Chat: Das Ziel selbst misst weiter am stärksten Spieler der Liga, sonst plante im Mai niemand mehr den Titel und keine Dynastie begänne; gibt der Markt die nötige Stärke nicht her, plant der Verein die höchste erreichbare. In der Dynastie, die für Halle und Nachwuchs keinen Anteil nennt, zählt das Verhältnis von „Win now“; im Abstiegskampf bleibt es beim alten Weg. Grenze: Jeder Verein zählt alle Verfügbaren, auch wenn mehrere denselben wollen | 24.12.2026 |
| L53 | **Zweite Verteilung Mitte August** (Matthias, ergänzt L44, L52): Am 1. und 15. August steigt das Spielerbudget oft noch (Sponsoren und Dauerkarten im Mai vorsichtig gerechnet, volleres Konto), der Kader ist dann voll. Der endgültige Plan bezahlt zuerst offene Plätze, der Rest geht im Verhältnis der Anteile an Halle und Nachwuchs, dann Reisen und Ausrüstung, dann Prestige; bezahlte Stufen gelten sofort. Höchstzahl Bauten gilt für Mai und August zusammen. Auslegungen Bau-Chat: Eskalation bekommt nichts, Abstiegskampf erst nach gefüllter Reserve; nur KI-Vereine. Code `spendLate` in `club/surplus.ts` | 24.12.2026 |
| L54 | **Nachwuchs schrittweise stilllegen, echte Baukosten** (Matthias, Prüfbericht 2 Fund 1; ergänzt L16, L44, L53): Fehlt der KI am 1. August Geld, spart sie im Nachwuchs nur, bis die Lücke im Plan geschlossen ist. Reihenfolge: Ausrüstung eine Stufe runter, dann Leistungszentrum, Internat, zuletzt Eisfläche; höchstens eine Baustufe je Sommer, nie unter den Mindeststandard der Liga. Stilllegen statt streichen (`VENUE.MOTHBALL`), Kreditraten laufen weiter. Ist wieder Geld da: erst wieder öffnen, dann neu bauen. Beim Bauen rechnet sie mit den echten Jahreskosten nach Fertigstellung (Rate, Unterhalt, Teams, Übungsleiter), auch gegen die Obergrenze. **Ausnahme von L13:** Einjahresgeld darf weiter in den Nachwuchs fließen. Bekannter Nachteil: im ersten Jahr spart der Verein weniger | 24.12.2026 |
| L55 | **Das verkündete Ziel passt zur geplanten Stärke** (Matthias, Prüfbericht 2 Fund 2; ergänzt L32, L35): Trägt das Geld kein Ziel und plant der Verein deshalb schwächer, verkündet er das höchste Ziel, das zur geplanten Stärke passt, mindestens Klassenerhalt. Die Geldrechnung bleibt. Gilt für KI und Manager. Das Rechenziel im Plan ändert sich mit (Variante B, Matthias): Der Verein gilt dann als „Survive“. Eine unbezahlbare Dynastie ist damit ausgeschlossen; in 1.260 gestellten Fällen der Liga 1 kam sie auch vorher nicht vor. Nachteil: Kommt im August überraschend Geld, füllt es offene Plätze und Reserve, dann Reisen und Ausrüstung, nicht Halle und Nachwuchs. Fehlt nicht das Geld, sondern der passende Spieler am Markt, bleibt das Ziel (L52). Bekannter Nachteil: Der Kader des Absteigers bleibt vorerst schwach; ob Absteiger Plätze bis August offen lassen, entscheidet sich nach der Messung (K46) | 24.12.2026 |
| L56 | **Warnung vor der letzten Runde** (Matthias, Prüfbericht 2 Fund 5; ergänzt L49, L50): Eine Woche vor der letzten Runde warnt ein Fenster den Manager, wenn für einen eigenen Spieler ein anderer Verein bietet und er selbst noch nicht; „Weiter“ hält an. Ist keine Woche Vorlauf möglich, kommt die Warnung sofort mit dem ersten fremden Gebot. In der letzten Runde steigt weiter niemand mehr ein, auch nicht der bisherige Verein | 24.12.2026 |
| L57 | **Ersatz für Abgänge in der Saison** (Matthias, T-14 E5 Variante B; ergänzt L39): Geht ein Stammspieler (die stärksten 9 Stürmer, 4 Verteidiger, 1 Torhüter) mitten in der Saison, holt der Verein bis zum Wechselschluss einen Vereinslosen mit Vertrag bis Saisonende, höchstens für das frei gewordene Gehalt. Bis zur Vorplanung im Oktober macht das der Kaderplan. Auslegung Bau-Chat: Der Neue ist höchstens 1,5 Punkte schwächer als der Abgang (`REPLACE_WITHIN`) und stärker als der letzte Stammspieler auf dem Platz; ein Ersatz je Abgang; Vereine in einer Sparstufe und im Sanierungsfall holen keinen; Notverkäufe zählen nicht als Abgang. Nur KI-Vereine. Code `club/leavers.ts` | 24.12.2026 |
| L58 | **Klauseln gelten für künftige Auf- und Abstiege** (Matthias, S5-L1 Befund L1-1 Variante A): Steht der Auf- oder Abstieg des Vereins bei der Unterschrift schon fest, ist der Vertrag für die neue Liga geschlossen. Dieser Wechsel löst weder Abstiegsklausel noch Gehaltsklausel aus, jeder spätere schon. Gilt für KI und Manager. Auslegungen Bau-Chat: Ein Vertrag, der ausdrücklich nur für die alte Liga gilt, endet trotzdem; ebenso alle Verträge, wenn der Verein aus dem Spielbetrieb fällt. Feld `contract.moveKnown`, gesetzt in `sign`, Regel in `contractAfterMove` | 25.12.2026 |
| L59 | **Lücke im Plan zuerst vom Konto decken, Ziel nach wirklicher Stärke** (Matthias, S5-L1 Entscheidung 2, A mit Zusatz; ändert L32, L55): Trägt das laufende Geld kein Ziel, deckt der Verein die Lücke vom Wunschziel abwärts vom Konto: zuerst legt er weniger für die Reserve zurück, dann nimmt er Geld über der Untergrenze, nie darunter. Reicht auch das nicht, plant er offene Plätze nur so lange schwächer, wie die Lücke dadurch kleiner wird; der Rest bleibt offen im Plan. Das Planziel richtet sich dann nach der wirklichen Stärke (Spieler unter Vertrag plus geplante Plätze), höchstens Wunschziel. Auslegung Bau-Chat: Das Konto hilft nur, wenn sonst **kein** Ziel bezahlbar ist, nicht um ein höheres Ziel zu kaufen. `coverGap`, `planStrength`, `club/clubPlan.ts` | 25.12.2026 |
| L60 | **Prämie der Mannschaft und Sommerlager im Finanzplan** (Matthias, S5-L1 Entscheidung 3a): Die Playoff-Prämie des Mannschaftsrats zählt je Runde mit ihrer Chance und mindert die riskanten Einnahmen; wie viel der Verein zusagt, bestimmt dieselbe Regel wie später im Ereignis (`bonusStance`). Das Lager zählt bei Ziel Titel und Halbfinale (zwei Wochen Skandinavien), außer in einer Sparstufe. Strafen und Abfindungen bleiben draußen und werden gemessen. Gilt auch für das Budget und die Hochrechnung des Managers (`teamBonusCost`, `plannedCampCost`, `roundChance`) | 25.12.2026 |
| L61 | **Kein zweiter Puffer** (Matthias, S5-L1 Entscheidungen 3b–3d; bestätigt L14): kein Sparziel über der Untergrenze, kein Griff darunter für Titel oder Klassenerhalt (Risiko steckt im Charakter des Vorstands), keine Aufhebung überbezahlter Verträge zum Sparen (Abfindung 80 %, lohnt sich fast nie) | 25.12.2026 |
| L62 | **Final- und Meisterprämien für die Stars der Titelkandidaten** (Matthias, S5-L1 Entscheidung 4; ändert P-09 F5): Jeder KI-Verein mit Planziel Titel oder Halbfinale tauscht wieder 10 % Gehalt gegen eine Prämie, unabhängig vom Kontostand. Grenze: was Finale und Titel über den Plan hinaus einbringen (Playoff-Heimspiele, Sponsorenboni) minus Mannschaftsprämie. Der Plan zählt die Prämie mit ihrer Chance als Kosten am Platz des Spielers. Auslegungen Bau-Chat: nur Plätze des Gerüsts, stärkster zuerst; Chance nach Stärkerang wie beim Spieler, die Mannschaftsprämie nach dem Saisonziel (dieselbe Tabelle). `forSuccess`, `successRoom`, `bonusCost` | 25.12.2026 |
| L63 | **Höchstgebot: Die eigene Mannschaft rückt auf** (Matthias, S5-L1 Entscheidung 6 A; ergänzt L47): Der Mehrwert eines Spielers ist der Unterschied der ganzen Aufstellung mit und ohne ihn; ohne ihn liegt die Lücke in der letzten Reihe, gefüllt mit jemandem zum kleinsten Preis. Ergänzung Bau-Chat: Derselbe Zugewinn darf sich auf mehrere andere Plätze verteilen, der billigste Schritt zuerst; vorher musste ihn ein einzelner Platz auffangen. `lineupGain`, `costElsewhere` | 25.12.2026 |
| L64 | **Torhüter starten mit 1,6-fachem Preis** (Matthias, S5-L1 Entscheidung 7 A; löst E8 ein): Startgehalt und Startpreis der Torhüter, `SALARY.GOALIE` | 25.12.2026 |
| L65 | **Playoffs so planen, wie sie sind** (Matthias, Geldanalyse S5-L1b, Variante A; ersetzt im Finanzplan `CALC.PLAYOFF_GAME`, `PLAYOFFS` und `PLAYOFF_REACH`, erledigt A-84): Zahl der Heimspiele nach der Hauptrunde = Chance je Runde beim Saisonziel × Spiele einer Serie nach dem Format der Liga. Ertrag je Spiel = Tageskarten (Dauerkarten sind schon bezahlt) und Catering, abzüglich aller Spielkosten samt Schiedsrichter und der eigenen Auswärtsfahrten. Auslegungen Bau-Chat: gleich starke Gegner in jeder Serie; Chance auf Pre-Playoffs und Playdowns folgt aus den vorhandenen Tabellen (`TOP6_CHANCE`, `PLAYOFF_CHANCE`); in der Oberliga gibt es eine Runde mehr, deshalb sind dort Viertel- und Halbfinale schwerer als bisher gerechnet (gilt auch für Sponsorenboni und Mannschaftsprämie); die Annahmen des Managers in der Saisonkalkulation rechnen genauso. `finance/postseason.ts` | 25.12.2026 |
| L66 | **Sponsorenaktionen aus den eigenen Büchern** (Matthias, Variante B; ändert L23): Der Verein plant den Schnitt seiner letzten bis zu drei Saisons im Verhältnis zu den festen Sponsorengeldern. Ohne abgeschlossene Saison gilt der Startwert 10 %. `actionShare`, `SPONSOR_ACTIONS_SEASONS` | 25.12.2026 |
| L67 | **Derbys und volle Hallen** (Matthias; ergänzt L13): Der Plan rechnet bei Spieltag und Ordnern mit dem Derbyzuschlag und mit dem gelernten Zuschauerfaktor der Vorsaison, den er bei den Tickets schon nutzt. `derbyHomes`, `expectedHomeGame` | 25.12.2026 |
| L68 | **Rücklage für Ausgaben in der Saison** (Matthias, dritter Prüfbericht Fund 1, Variante A; ergänzt L60, L66): Anträge (Ersatz, sportliche Chance) und Kurz-Trainingslager stehen im Finanzplan, mit dem Schnitt der letzten bis zu drei Saisons im Verhältnis zum Umsatz. Gezählt wird, was bezahlt ist: Monate der wirklich unterschriebenen Spieler mit Sozialabgaben und gelaufene Lager. Die Rücklage senkt das Spielerbudget und steht im erwarteten Kontostand über der Untergrenze; dort ist sie nach den bisherigen Regeln in der Saison frei. Das Sommerlager darf sie nicht nutzen. Ohne abgeschlossene Saison 0 (Matthias), in einer Sparstufe ebenfalls 0. Beim Manager zählen nur seine Kurz-Trainingslager. Risiko: In guten Jahren gibt der Verein mehr aus und plant danach mehr ein; das zeigt `kmSeason` (höchstens 3 %). `inSeasonCost`, `CALC.IN_SEASON_SEASONS` | 25.12.2026 |
| L69 | **Streichbares Personal** (Matthias, vierter Prüfbericht E1, Variante A; ergänzt L17): Reicht das Geld nicht, streicht der Plan nur, was der Saisonwechsel wirklich streicht: auslaufende Verträge von Sportdirektor, Geschäftsführer, Sponsorenmanager und Zeugwart sowie zweite Besetzungen (die günstigere Person bleibt). Co-Trainer, Scout und Psychologe behält jeder Verein. Eine Liste für beide Stellen: `droppableStaff`; der Plan merkt sich den Verzicht (`plan.staffCut`), gestrichene Stellen bleiben die Saison über unbesetzt. Beim Manager-Verein streicht der Plan nichts, dort entscheidet er selbst. Bekannter Nachteil: arme Vereine haben etwas weniger Geld für Spieler | 25.12.2026 |

## Schritt 1 – Preise aus Verhandlungen

**Vorher im Code:** Vereinslose ab Saisonalter 18 (`YOUNG.LEAVE_AGE`) verlassen am Bodenwert (−20 %) die Welt für immer, die Meldung sagt „ins Ausland“. Eine Rückkehr gibt es nicht. Spieler mit auslaufendem Vertrag senken ihre Forderung nie.
Karriereende: Vereinslose ab 33 mit steigender Chance, ab 31 bei Stärke bis 8.

**Regeln für die Anpassung des Basispreises (L5):**
- Je Gruppe (Stärke, Position, Alter, Herkunft) die mittlere Abweichung der Abschlüsse der letzten 12 Monate vom Basispreis. Der Basispreis bewegt sich in 12 Monaten um die Hälfte davon.
  Beispiel dauerhaft 40 % über dem alten Preis von 100: 120 → 130 → 135 → bleibt unter 140.
- **Wer ohne Angebot geht, zählt als Abschluss bei −25 %.** Sonst zählen nur die Erfolgreichen und der Preis steigt immer.
- Rabatte (Treue, Prämie statt Gehalt) werden herausgerechnet (sonst wieder Fehler B-40).
- Wenige Abschlüsse in einer Gruppe: mit den Nachbarstärken zusammenfassen.
- **Nur zusammen mit dem Nachschub (L4) stabil:** Bei dauerhaftem Überangebot fiele der Preis sonst in zehn Jahren auf rund ein Viertel, wie heute.

**Woher das Überangebot kommt (S4-L2, Überschlag):** Die KI-Vereine der Liga 1 und 2 übernehmen aus ihrem Nachwuchsjahrgang nur 2.253 von 10.111 Kandidaten. Die übrigen, rund 90 je Welt und Sommer, werden vereinslos.
Der Nachwuchs der KI ist also eine größere Quelle als der Nachwuchs des Managers. Dazu kommen mindestens 60 erzeugte Spieler je Sommer.

**Gebaut (23.12.2026, `k22-ki`):** Basispreis mit Anpassung, Preise in Zehntelschritten, sinkende Forderung, Abgang, Ausland, Rückkehr, Nachschub nach Lücken. Schalter `K22.PRICES`, Stellschrauben `config/k22.ts`, Tests `tests/k22-preise.test.ts`.

**Übergang bis Schritt 2:** Die KI bietet zuerst die Forderung (vorher bis 20 % mehr, das hätte den Basispreis jedes Jahr hochgetrieben) und bessert im Wettbewerb wie bisher höchstens dreimal um 7 % nach. Die Obergrenze je Platz kommt mit dem Platzplan (L8).

**Wirkung, Kennzahl für den späteren Lauf:**

| Geändert | Folge im Spiel | Kennzahl |
|---|---|---|
| Basispreis folgt Abschlüssen | Gehaltsniveau je Stärke | Preis je Stärkeband über die Jahre (A20) |
| Forderung sinkt bei auslaufendem Vertrag | späte Verlängerungen billiger, Warten lohnt | Verlängerungen (A14); Zeitpunkt der Abschlüsse: fehlt noch |
| Abgang, Ausland, Rückkehr | Zahl der Vereinslosen, Mittelmaß | Vereinslose (A24), Bestand je Stärke; Zähler Ausland und Karriereende: fehlt noch |
| Nachschub nach Lücken | Kadergröße, Nachwuchs im Kader | Kadergröße (A12), Nachwuchsspieler (O-89) |
| KI bietet die Forderung | Gehälter reicher Vereine eher niedriger bis Schritt 2 | Rahmen-Nutzung (A1) |

**Beim Bauen gefunden:** In einer Testwelt mit drei Ligen sinkt die Zahl neuer Spieler im ersten Sommer nur von 188 auf 162. Bleibt der Überschuss, sind die Nachwuchsjahrgänge der KI der Hebel für Schritt 4.

**Weitere Regeln:**
- Abgang gestaffelt von November bis Januar, damit Ersatz für Verletzte da ist.
- L7 wird in Schritt 2 gebaut: Phase I Gerüst, Phase II Breite, Phase III Ergänzung. Topspieler (ab 13) entscheiden sich schon heute früher (20 bis 60 Tage nach Fensteröffnung), die KI füllt aber nach Position statt nach Wichtigkeit.

**Größenordnung:** Stärke 9 und 10 wuchsen je Welt von 509 auf 777 Spieler in zehn Jahren, also rund 27 je Saison zu viel.

## Schritt 2 – Bauplan (freigegeben 23.12.2026)

Schalter `K22.PLAN`. Der Plan steht je Verein am `Club` (Ziel, Lage, Budgets, Plätze), damit KI und Manager-Verein denselben Plan haben und Multiplayer offen bleibt.

| Block | Inhalt | Wo |
|---|---|---|
| **2a Fundament** | Datenformat des Plans; drei Termine: Phase I 1. bis 31. Oktober (je Verein gezogen), Phase II nach der Saisonbilanz mit der neuen Liga, Phase III Mitte August | `schema/club.ts`, `lead/squad.ts planDates`, `data/summerFlow.ts` |
| **2b Geldplan** | Einnahmen in Klassen, erwartete Prämien, Fixkosten in Klassen, Personalbudget, Reserve, Entnahme als eigene Zeile, einjähriges Geld getrennt | neu `club/seasonPlan.ts`; ersetzt die Rahmenrechnung in `beginSeasonFinances` und `expectedFrameNext` |
| **2c Platzplan** | nötige Stärke aus den Vereinen auf den Zielplätzen der Liga, Profil, „von/bis“, laufende Verträge anrechnen, Ziel senken oder erhöhen | neu `lead/slotPlan.ts` (reine Rechnung) |
| **2d Markt führt aus** | Gerüst zuerst, dann Breite, dann Ergänzung; bieten bis „bis“; übrige Plätze nach jedem Abschluss neu; Aufrüsten auch im August | `club/marketAi.ts`, `data/transition.ts` |
| **2e Überschuss** | Lage bestimmen, Töpfe in Reihenfolge; Halle, Geschäftsstelle, Nachwuchs, zusätzliches Personal und Prestige aus einem Plan | `club/venueAi.ts`, `leadInvest.ts`, `academyAi.ts`, `groundsAi.ts`, `people/staff.ts` |
| **2f Oberfläche** | getrennte Budgets für Spieler und Personal | Finanzseite, Kaderplaner, Vorstandssitzung |
| **2g Prüfung** | alle Leser von `salaryBudget` (23 Dateien in Spiel, Oberfläche und Labor) durchgehen, Wirkungstabelle, alle Tests | – |

**Stand:** 2a bis 2g gebaut (Zweig `k22-ki`). Umsetzung in 2d:
- Phase II (nach der Bilanz) füllt auch die Breite, Phase III (ab 15. August) die Ergänzung. Steht eine Stufe, beginnt die nächste früher.
- Das Angebot ist die Forderung. Nur im Wettbewerb wird nachgebessert: Breite und Ergänzung bis „bis“, Gerüst auch darüber, solange alle anderen Plätze ihr „von“ behalten.
- Steigt die Eskalationsstufe, plant der Verein neu. Ab Stufe 1 füllt er nur bis zur Mindestbesetzung.
- Beim Manager-Verein bleibt der Gehaltsrahmen vom 1. August (Vorstandssitzung); Phase III ändert ihn nicht.

Umsetzung in 2e (`club/surplus.ts`), einmal je Sommer direkt nach dem Plan der Phase II:
- **Lage:** Win now = Planziel Halbfinale oder Titel · Survive = Planziel Klassenerhalt oder Eskalationsstufe ab 1 · dazwischen Win tomorrow, wenn der Kader jünger als der Ligaschnitt ist und in Halle und Geschäftsstelle nichts Lohnendes offen ist, sonst Build.
- **Kader-Topf:** offene Plätze bis „bis“, dann Sporträume, Reisen und Ausrüstung. Halle und Geschäftsstelle: schnellste Rückzahlung zuerst, Grenze ist die Geduld. Nachwuchs: bis zum Doppelten des Kostenziels (`AI_SURPLUS_MAX`, wie bisher). Prestige zuletzt.
- Bau bar, wenn Überschuss und Konto reichen, sonst Kredit mit der Rate aus dem Überschuss. Höchstens zwei Bauten je Sommer (`MAX_ORDERS`, wie bisher).
- Ab Eskalationsstufe 1 nichts Neues. Zusätzliches Personal läuft aus, wenn der Plan kein Geld dafür hat (L17).
- Betriebsstufen und Nachwuchs steigen zum 1. August; Phase II rechnet schon mit den neuen Ticketpreisen.

Umsetzung in 2f: Finanzseite, Kaderplaner und Vorstandssitzung zeigen Spieler- und Staff-Budget getrennt (`finances.staffBudget`). Der Vorstand urteilt weiter nach der Summe. Der Kaderplaner zeigt ab Oktober die voraussichtlichen Budgets der nächsten Saison; das Paket in der Vorstandssitzung verändert nur das Spielerbudget.

### Wirkungstabelle 2g: Wer liest oder setzt den Gehaltsrahmen?

| Stelle | Liest / setzt | Folge im Spiel | Kennzahl oder „nicht geprüft“ |
|---|---|---|---|
| `clubPlan.ts applyFrame` (1. August, KI auch ab 15. August) | setzt Rahmen, Staff-Budget, Etat, erwarteten Kontostand | alles Weitere rechnet mit demselben Plan | Test „Gehaltsrahmen = Spieler- plus Personalbudget“ |
| `planMarket.ts` | liest den Plan, nicht den Rahmen | KI-Angebote | Test „Kader stehen und bleiben im Budget“ |
| `board.ts`, `economy.ts`, `licence.ts` (`frameUse`) | Personal ÷ Rahmen | Vertrauen, Finanznote, Aufstiegslizenz; nur Überziehung zählt | Personal je Rahmen, Jobgefahr, Lizenzen: Schicht 5 |
| `board.ts` Finanznote | Kontostand gegen erwarteten Kontostand | **behoben:** Erwartung war noch die der alten Rahmenrechnung | Finanznote je Verein: Schicht 5 |
| `effects/events.ts` | Ereignis erhöht den Rahmen | **behoben:** kommt jetzt auch im Kaderplan an | Test |
| `lab/policy.ts` | Vereinsstrategien im Labor | **behoben:** Plan wird mit der Strategie neu gerechnet | nicht geprüft: kein Labor-Lauf |
| `boardMeeting.ts` | Paket × Rahmen | Manager-Verein; Staff-Budget bleibt | Bildschirmfoto |
| `people/staff.ts` | Güte neuer Staff-Leute nach Rahmen; Zusatzpersonal nach Plan | Staff der KI | Staff-Güte je Liga: Schicht 5 |
| `restructuring.ts`, `transition.ts` (Notlage) | Sanierungsziel, Auflösen bei Notlage | unverändert, Rahmen aus dem Plan | Sanierungen je Saison: Schicht 5 |
| `generator.ts` | Startwelt: Kader passend zum Rahmen | Rahmen kleiner als vorher, Startkader damit etwas schwächer | Stärke je Liga in der Startwelt: Schicht 5 |
| `leadPoints.ts` (Leitlinien) | freier Anteil | nur noch Zeithorizont, Absicherung; Zahlungsbereitschaft ohne Wirkung | – |
| `businessSurplus.ts` | Winter-Aufstockung | abgeschaltet (`MONTHS` leer) | – |
| `lead.oneOff` | alte Einmalgeld-Regeln | mit Plan ohne Wirkung; Abbau mit dem Schalter | – |

**Bleibt, wie es ist:** monatliche Eskalation bei Geldnot, Anträge in der Saison, offizielles Saisonziel am 31.08., Sanierung.
**Entfällt:** Zahlungsbereitschaft als Leitlinie (ersetzt durch „bis“), Vorgriff 85–95 % des kleineren Rahmens, Kontogeld im Gehaltsrahmen.

## Anhang – Fehler der alten Preisformel (23.12.2026)

Fehler b bis e entfallen mit L2, a wird behoben. Die Optionen zu e sind damit erledigt.

Gelesen in `market/pricing.ts`, `segments.ts`, `valuation.ts`, `stats.ts`. Kein Lauf; der Anteil der einzelnen Fehler am Preisverfall ist nicht gemessen.

| # | Fehler | Beispiel | Korrektur |
|---|---|---|---|
| a | **Preis nur in ganzen Punkten** (B-39): `toDisplay` rundet | 11,4 kostet 56 T€, 11,6 kostet 117 T€ | mit einer Nachkommastelle rechnen (`toDisplay1`, vorhanden) an allen Stellen der Preisbildung |
| b | **Innerer Preis fällt unter das Mindestgehalt** (O-99) | 222 € intern, gezahlt werden 12 T€; Rückweg bei 5 % im Monat rund sieben Jahre | Preis endet beim Mindestgehalt, weil darunter niemand unterschreibt |
| c | **„Stärkere nie billiger“ zieht nur nach unten** (O-99) | fällt Stärke 11 unter Stärke 10, wird 10 mit gesenkt | beide Nachbarn auf ihren gemeinsamen Mittelwert setzen |
| d | **Rabatte senken den Marktpreis** (B-40, neu) | Treuerabatt bis 17 %, Tausch von 10 % Gehalt gegen Prämie und gesenkte Forderung Vereinsloser zählen als billiger Abschluss | Abschluss gegen das vergleichen, was dieser Spieler unter diesen Bedingungen erwarten ließ; nur echtes Über- oder Unterbieten bewegt den Preis |
| e | **Druck vergleicht Monat mit Bestand** (O-99) | siehe unten | Entscheidung S1.2 |

Zu e: Der Preis vergleicht die Angebote **eines Monats** mit **allen** offenen Spielern. Gibt es 1,4-mal so viele offene Spieler wie Angebote, fällt er schon mit dem Höchstwert von 5 %.

| Option | Regel | Vorteil | Nachteil |
|---|---|---|---|
| A | offene Spieler ÷ verbleibende Monate des Fensters gegen die Angebote des Monats | neutral bei einem Angebot je Spieler über das ganze Fenster; Ladenhüter drücken den Preis zum Schluss von selbst | mehrere Bieter je Spieler treiben den Preis, Gefahr von Inflation; Stärke des Ausschlags (`SENS`) neu eichen |
| B | Spieler mit zwei oder mehr Bietern gegen Spieler ohne Angebot | zeigt echten Wettbewerb | im November hat fast niemand ein Angebot, der Preis fiele wieder |
| C | nur Abschlüsse bewegen den Preis | einfach, stabil | Überangebot wirkt erst, wenn Vereinslose billiger abschließen |
