# P-25 Symbole und Bild für ChatGPT (Paket 41)

Stand 15.12.2026 · Symbole für Kondition, Frische und Belastungssteuerung im TV-Look, passend zu Paket 40 (P-12). Die Oberfläche hat die Bildplätze schon; solange eine Datei fehlt, zeigt sie eine eckige Kachel mit Kürzel.

Einbau: Dateien nach `apps/web/public/images/icons/` (Symbole) bzw. `apps/web/public/images/events/` (Bild), Eintrag in `FILES` in `apps/web/src/images.ts`, Zeilen aus `manifest.csv` an `docs/bilder-manifest.csv` anhängen. Symbole lädt `loadIcon` (`icons/p25-<name>`).

## 41a – Symbole (16)

| Datei | Bedeutung | wo |
|---|---|---|
| p25-kondition | Kondition (Höchstniveau über Wochen) | Kader, Spielerprofil |
| p25-nicht-austrainiert | Kondition unter dem Grundniveau | Kader, Spielerprofil |
| p25-phase-build | Phase Aufbau | Training, Saisonleiste |
| p25-phase-hold | Phase Halten | Training, Saisonleiste |
| p25-phase-peak | Phase Zuspitzen | Training, Saisonleiste |
| p25-phase-recover | Phase Erholen | Training, Saisonleiste |
| p25-gebremst | Co-Trainer bremst die Woche | Training, Meldung |
| p25-rotation | Rotation | Training, Aufstellung, Meldung |
| p25-diagnostik | Leistungsdiagnostik | Training |
| p25-kurzlager | Kurz-Trainingslager | Training |
| p25-stufe-full | Belastungsstufe voll | Aufstellung |
| p25-stufe-dosed | Belastungsstufe dosiert | Aufstellung |
| p25-stufe-rest | Belastungsstufe Pause | Aufstellung |
| p25-stufe-protected | Belastungsstufe geschützt | Aufstellung |
| p25-aufbau | Aufbau mit dem Physio | Spielerprofil, Lazarett |
| p25-klinik | Spezialklinik | Spielerprofil, Lazarett |

### Prompt 41a (komplett kopieren)

```
Du erzeugst Symbole (Icons) für ein Browserspiel: einen Eishockey-Manager im Look einer TV-Sportgrafik. Dies ist Paket 41a mit 16 Symbolen für Kondition, Frische und Belastungssteuerung. Die Symbole müssen genau zu den früheren Paketen 40a–40c passen (gleicher Stil, gleiche Strichstärke). Ist das Paket zu groß, teile es in zwei Hälften zu je 8 und warte nach der ersten auf mein „weiter“.

STIL (für jedes Symbol wörtlich in den englischen Bild-Prompt übernehmen):
"A single bold sports broadcast pictogram icon on a fully transparent background, modern TV sports graphics style, clean geometric shapes with slightly angled cuts, crisp white main shape with one icy turquoise (#3ee6f2) accent element, subtle inner bevel and soft glow, centered with generous padding, readable at 48 pixels, no text, no letters, no digits, no logos, no frame, no background, no drop shadow outside the shape."
Alle 16 Symbole sollen wie aus einem Guss wirken: gleiche Strichstärke, gleiche Perspektive (frontal, flach), gleiche Größe im Bild, nur Weiß und Türkis.

VERBOTE:
- keine Schrift, Buchstaben, Zahlen, Logos, Wappen
- keine Gesichter mit Details (höchstens stilisierte Köpfe oder Silhouetten)
- kein Hintergrund, keine Kachel, kein Rahmen (den legt das Spiel selbst darum)
Prüfe jedes Symbol vor dem Speichern: Hintergrund wirklich transparent, keine Schrift. Sonst neu erzeugen.

FORMAT UND TECHNIK (Python/Pillow, nach jedem Symbol):
1. Erzeugen 1024x1024 als PNG mit Transparenz (RGBA).
2. Leerraum an den Rändern auf etwa 8 % angleichen, mittig ausrichten, mit LANCZOS auf 256x256 skalieren.
3. Als WebP mit Alpha speichern: quality=90, method=6, lossless=False (Transparenz erhalten).
4. Ablage im ZIP: images/icons/<datei>.webp
5. Dazu manifest.csv (Semikolon, UTF-8): datei;ordner;format;typ;breite;hoehe;paket;prompt  (ordner=icons, format=I, typ=F, breite=256, hoehe=256, paket=41a)
6. ZIP-Name: paket-41a-p25-symbole.zip. Am Ende Download-Link und Liste.

PAKET 41a (Datei: Motiv)
- p25-kondition: a stylized lung shape combined with a rising bar, endurance capacity
- p25-nicht-austrainiert: a battery outline that is only one third filled, with a small downward chevron
- p25-phase-build: three ascending angular blocks like a staircase with an upward arrow, building up
- p25-phase-hold: two equal horizontal bars with a small steady diamond between them, holding level
- p25-phase-peak: a sharp mountain peak with a small spark at the tip, peaking for the big game
- p25-phase-recover: a crescent moon above a calm wave line, rest and recovery
- p25-gebremst: a coach's whistle with a hand-brake lever shape, slowing down
- p25-rotation: two curved arrows forming a circle around a small hockey helmet silhouette
- p25-diagnostik: a pulse line running across a simple monitor screen shape
- p25-kurzlager: a small cabin roof with a hockey stick leaning on it, short training camp
- p25-stufe-full: a fully filled angular gauge segment, full load
- p25-stufe-dosed: the same gauge half filled, reduced load
- p25-stufe-rest: a bench seen from the front with a pause symbol made of two bars above it
- p25-stufe-protected: a shield with a small hockey helmet silhouette inside
- p25-aufbau: a physiotherapist's hands supporting a bent knee, stylized
- p25-klinik: a medical cross inside an angular building silhouette
```

## 41b – Bild für das Fenster „Physio-Kapazität voll“ (1 Bild, Format K 1200 × 675, Typ F farbig)

| Datei | Motiv | für |
|---|---|---|
| p25-physio-voll | Behandlungsraum einer Eishalle: zwei Liegen belegt, der Physio arbeitet an einem Spieler, ein dritter Spieler wartet mit Eisbeutel am Knie in der Tür | Fenster bei voller Kapazität des Physios |

### Prompt 41b (komplett kopieren)

```
Du erzeugst ein Bild für ein Browserspiel: einen Eishockey-Manager. Dies ist Paket 41b mit einem Bild.

STIL (in den englischen Bild-Prompt übernehmen):
"Photorealistic sports documentary photograph, European ice hockey club, behind the scenes, natural indoor lighting, shallow depth of field, muted cool colour palette with dark blue tones, no text, no logos, no readable signs, no brand names, generic team clothing in dark neutral colours."

MOTIV:
"The medical treatment room of an ice hockey arena: two treatment tables are occupied by players, a physiotherapist is working on one player's leg, a third player in a team tracksuit stands waiting in the doorway holding an ice pack to his knee."

VERBOTE: keine Schrift, keine Logos, keine erkennbaren realen Personen, Vereine oder Marken.

FORMAT UND TECHNIK (Python/Pillow):
1. Erzeugen im Querformat 16:9, auf 1200x675 zuschneiden und skalieren (LANCZOS).
2. Als WebP speichern: quality=82, method=6.
3. Ablage im ZIP: images/events/p25-physio-voll.webp
4. Dazu manifest.csv (Semikolon, UTF-8): datei;ordner;format;typ;breite;hoehe;paket;prompt  (ordner=events, format=K, typ=F, breite=1200, hoehe=675, paket=41b)
5. ZIP-Name: paket-41b-p25-bild.zip. Am Ende Download-Link.
```
