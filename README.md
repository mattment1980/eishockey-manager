# Eishockey-Manager

Browserbasierter Eishockey-Manager mit Fokus auf deutsches/europäisches Eishockey.
Fantasienamen, ereignisbasierte Match-Engine mit Text-Ticker und Live-Statistiken.

## Stand

V1.0 online (vier Ligen mit Auf-/Abstieg). Einstieg, nächste Schritte und Wegweiser: [docs/uebergabe.md](docs/uebergabe.md) · Verlauf: [CHANGELOG.md](CHANGELOG.md) · Stellschrauben: [docs/parameter.md](docs/parameter.md)

## Schnellstart

```bash
pnpm install
pnpm test                 # Tests
pnpm typecheck            # Typprüfung
pnpm sim generate         # Welt erzeugen (welt-2026.json)
pnpm sim match 3          # Ein Spiel mit Ticker und Statistik
pnpm sim season 2026      # Komplette Saison inkl. Playoffs und Playdowns
pnpm sim calibrate 10     # Massensimulation mit Richtwerten
pnpm sim seasons 3        # Mehrere Saisons inkl. Markt und Saisonwechsel
pnpm dev                  # Web-App lokal starten (http://localhost:5173)
pnpm build                # Web-App bauen (apps/web/dist)
```

Die Web-App wird bei jedem Push auf `main` per GitHub Actions auf GitHub Pages veröffentlicht
(einmalig in den Repository-Einstellungen unter Pages die Quelle „GitHub Actions“ wählen).

## Struktur

```
packages/schema   Datenschemas (Zod) und Typen – Welt → Land → Liga → Verein
packages/core     Spiellogik ohne UI/DB: Engine, Aufstellung, Spielplan, Tabelle
packages/data     Weltgenerator, DEL2-Modell-Konfiguration, Import/Export
apps/sim-cli      Kommandozeile für Simulation und Kalibrierung
apps/web          Browser-Oberfläche (React + Vite), Simulation im Web Worker
docs/             Übergabe, Parameter-Karte, Backlog, Fachdokumente
tests/            Vitest-Tests
```

## Engine in Kürze

Jeder Puckbesitz läuft als Ereigniskette: Bully → Breakout → neutrale Zone/Zoneneintritt
→ Angriffszone (Zyklus) → Schuss (geblockt, vorbei, gehalten, Rebound, Tor).
Jede Aktion ist ein Duell gewichteter Attribute (inkl. Frische, Form, Moral, Heimvorteil,
Tagesform, Taktik, personeller Überlegenheit). Die Stellschrauben liegen in
`packages/core/src/config/` (Übersicht `docs/parameter.md`). Der Zufall ist deterministisch
(Startwert): gleicher Ausgangszustand → gleiches Ergebnis.
