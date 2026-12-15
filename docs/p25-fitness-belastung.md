# P-25 Fitness und Belastung – Konzept (in Arbeit)

Stand: 15.12.2026 · Backlog P-25 (I-48, A-49) · Entscheidungen Schritt für Schritt mit Matthias. Letztes Paket mit neuem Gameplay vor R1, danach nur Konfiguration und Kalibrierung.

## Fahrplan

1. Zweck und Zielbild ✔
2. Bestand und Lücken ✔
3. Hebel des Managers (Liste ✔, Einzelheiten je Hebel)
4. Preis jedes Hebels
5. Staff und KI
6. Bedienung und Anzeige
7. Zielwerte, Abgrenzung, Größe

## Entscheidungen

| Nr. | Thema | Entscheidung (Matthias) |
|---|---|---|
| F1 | Zweck | **Belastung über die Saison steuern** (Option A). Der Manager steuert die Frische seiner Mannschaft über die Saison; jede Entscheidung kostet etwas – Entwicklung, Verletzungsrisiko oder Geld –, und gutes Personal macht die Steuerung besser. Kaderbreite und Gesundheit folgen daraus. Leitlinien: (1) Entscheidungen je Woche oder Saisonphase, nicht je Spieler und Tag; der Staff schlägt vor, der Manager greift ein. (2) Kein Hebel ist gratis, keine Hilfsgrößen. (3) Staffqualität zählt, für Manager und KI gleich. **Zusatz:** Die Hebel sollen auch Geldsenken für große Vereine bieten (Bezug P-23): Geld kauft Frische, mit sinkendem Nutzen (15.12.2026) |
| F2 | Modell | **Kondition und Frische, Fitness nur Rechengröße.** **Kondition** (0–100) = Höchstniveau, Trainingszustand über Wochen; Training und Ereignisse bauen sie auf, Nichtstun baut sie ab. **Frische** (0–100 %) = Erholung über Tage; im Kern die heutigen Mechaniken der Fitness (Verbrauch nach Eiszeit und Überlastung, Kosten des Trainings, Erholung je Tag). **Fitness = Kondition × Frische**, wird nicht gespeichert und nicht angezeigt; nur sie liest die Engine (Engine-Logik unverändert). Weites Band: „normal“ der Engine deutlich unter 95 (Vorschlag Matthias ≈ 80 als „gut“, Zahlen in Schritt 4); alle festen Fitness-Schwellen (Tank, Verletzung, Co-Trainer, Symbole, Torhüter) wandern mit; Neueichung und Würfeltabelle am Ende von P-25. Der Spieler sieht nur Kondition und Frische. Begründung: „voll / nicht voll“ gibt keinen Handlungsspielraum; Reserve nach oben entsteht durch Ursache (Kondition), Fitness als schwächstes Glied wird so fair wie die Moral (normal 60) (15.12.2026) |
| F3 | Ausdauer | **Ausdauer → Kondition → Frische.** Ausdauer ist die Anlage (statisch, ändert sich höchstens über die Entwicklung). Kondition strebt über Wochen zu einem Zielwert aus Grundniveau (Ausdauer) und Trainingsniveau der letzten Wochen; hohe Ausdauer = höheres Grundniveau und schnellerer Aufbau, braucht weniger hartes Training für dasselbe Niveau. Die Ausdauer wirkt **nur über die Kondition**; die Dynamik der Frische (Verlust, Erholung) hängt an der Kondition, nicht mehr direkt an der Ausdauer (kein doppelter Weg) (15.12.2026) |
| F4 | Lücken | Durch F2 gelöst: L1 (Kondition gezielt aufbauen), L7 (Niveau). P-25 schließt: L2 Aufbautraining nach Verletzungen, L3 Schonen/Belastungsplan und Trainerqualität (A-49), L4 Staff wirkt auf Frische/Kondition, L5 Geld kauft Kondition/Frische (Geldsenke), L6 Vorausschau. Mitzunehmen: Verletzungsrisiko künftig vor allem an niedriger Frische (Schritt 4) (15.12.2026) |
| F5 | Hebel | Sieben Hebel auf drei Ebenen: **H1** Belastungsphase je Saisonabschnitt (Aufbau / Halten / Zuspitzen / Erholen, Co-Trainer setzt in Wocheneinheiten um) · **H2** Schwerpunkt Athletik baut zusätzlich Kondition · **H3** Einzeltraining Kondition · **H4** Aufbauprogramm nach Verletzung (später zurück, mehr Kondition, weniger Rückfall) · **H5** Belastungsstufe je Spieler (voll / dosiert / Pause) plus Teamregel „Rotation ab Frische X“, ausgeführt je nach Qualität des Co-Trainers (A-49) · **H6** Athletiktrainer (Kondition) und Physio (Frische, Aufbau) · **H7** Geld kauft Kondition/Frische (z. B. Regenerationszentrum auf dem Gelände K-19, Leistungsdiagnostik, Spezialisten auf Zeit), sinkender Nutzen. Nicht dabei: Reisen, Taktik im Spiel (I-46), Ernährung/Schlaf je Spieler (15.12.2026) |
| F6 | H1 Belastungsphase | Vier Phasen: **Aufbau** (viel hart: Kondition ↑↑, Frische ↓, Entwicklung hoch, Verletzungsrisiko höher) · **Halten** (Mischung wie heute) · **Zuspitzen** (wenig Umfang: Frische ↑ schnell, Kondition hält 2–3 Wochen, dann ↓, Entwicklung niedrig) · **Erholen** (fast nur Regeneration: Frische max., Kondition ↓). Die Phase legt nur die Intensität fest (mit Rücksicht auf die Spiele der Woche); Schwerpunkte bleiben getrennt wählbar. **Saisonplan** im Kalender: der Co-Trainer schlägt einen Plan vor (Qualität des Vorschlags je nach Co-Trainer), der Manager verschiebt Grenzen; einzelne Einheiten bleiben von Hand änderbar; die KI nutzt denselben Plan (15.12.2026) |
