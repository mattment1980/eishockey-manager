# T-11 Gegenprobe Manager (am Code, 11.12.2026)

Frage: Kann ein Spieler die heute in P-21 geänderten Regeln ausnutzen? Geprüft am Code, ohne Lauf. Gerechnet wird die Gegenprobe (Strategie-Vereine) im Bestätigungslauf T-10 Stufe G.

| Regel | Möglicher Kniff | Ergebnis |
|---|---|---|
| Nachwuchsförderung: Sterne (O-36) | Akademie kurz vor dem Saisonwechsel aufrüsten (Ausrüstung, Übungsleiter wirken sofort), danach wieder abbauen | **Lücke, behoben:** Sterne aus dem Saisonmittel der Monatsabschlüsse (`Club.youthWork`, `sampleYouthWork`), Test in `tests/youthFund.test.ts` |
| Nachwuchsförderung: Abgabe je Ausländer (O-36) | Ausländer vor dem Stichtag abgeben, danach neu holen | **Lücke, behoben:** Zahl der Ausländer ebenfalls im Saisonmittel |
| Nachwuchsförderung: Eiszeit (O-36) | junge Deutsche nur aufs Eis stellen | gewollt – kostet Stärke im Spiel |
| Ersatzlizenz (B-12) | Spieler mit langem Ausfall halten, um über die Kadergrenze zu verpflichten | begrenzt: nur je Ausfall ab 30 Tagen, nur Vertrag bis Saisonende, Kosten voll |
| Vorvertrag mit Vereinslosen (B-12) | – | gleiche Regel wie KI, keine Lücke erkennbar |
| Aufbaujahr (B-13) | Plan knapp über der Untergrenze ansetzen, um Stufe 1 zu vermeiden | der Plan ist die echte Rechnung des Vorstands (gleiche für KI und Manager); wer weniger plant, als er hat, landet im Aufbaujahr |
| Ausbildungsentschädigung (O-38) | Eigengewächs auslaufen lassen und selbst neu verpflichten | keine Entschädigung beim Ausbildungsverein selbst, kein Vorteil |
| Gehaltsanteil des Partners (O-40) | als Partner günstige Förderspieler aufnehmen | gewollt – Partner zahlt nach seinem Gehaltsniveau |
| Talent bei vollem Kader (O-40 d) | – | nur KI |
