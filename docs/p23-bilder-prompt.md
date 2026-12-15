# P-23 Bilder für ChatGPT: Vereinsgelände

Stand 15.12.2026 · Entscheidung Matthias 15.12.2026 (V27): ein Bild je Bauschritt, je Baufläche ein eigenes Verfallsbild, dazu das Gelände als nahtloses Bild, in das die Bauten eingesetzt werden. **49 Bilder:** 1 Geländebild, 40 Bauschritte, 8 Verfallsbilder. Konzept `docs/p23-vereinsprestige.md`, Einbau `docs/p23-bauanleitung.md` Schritt 6.

**Versuch mit Rückfall (V28, Matthias 15.12.2026):** Das isometrische Geländebild wird ausprobiert; überzeugt es im Spiel nicht, wird auf Kacheln mit Bildern im bisherigen fotografischen Stil umgeschwenkt (eigene Prompt-Liste, erst dann). Die Bauanleitung hält die Darstellung dafür austauschbar.

**Zuerst das Probe-Paket 45** (Geländebild, Geschäftsstelle mit allen sechs Stufen und Verfallsbild). Erst wenn die Probe im Spiel sitzt – Blickwinkel, Licht, Freistellung, Lage auf dem Gelände –, folgen die Pakete 46 bis 49. So fallen Fehler nach 8 Bildern auf und nicht nach 49.

**Stil:** bewusst anders als die fotografischen Event-Bilder. Damit sich freigestellte Bauten sauber in ein Gelände einsetzen lassen, sind alle Bilder ein einheitliches isometrisches Architekturmodell bei Dämmerung: dunkler Grund, warme Fenster, eisfarbene Akzentbeleuchtung im TV-Look des Spiels. Ob dieser Stil gefällt, entscheidet Matthias an der Probe.

Einbau: Dateien nach `apps/web/public/images/grounds/`, Eintrag in `FILES` in `apps/web/src/images.ts`, Zeilen aus `manifest.csv` an `docs/bilder-manifest.csv` anhängen. Die Lage jeder Baufläche auf dem Geländebild steht als Prozentwert in der Ansicht und wird nach der Probe eingestellt.

## Übersicht

| Paket | Inhalt | Bilder |
|---|---|---|
| 45 (Probe) | Geländebild · Geschäftsstelle Stufe 1–6 · Geschäftsstelle verfallen | 8 |
| 46 | Vereinsmuseum und Ruhmeshalle Stufe 1–6 + verfallen · Präsidentenlounge Stufe 1–5 + verfallen | 13 |
| 47 | Vorplatz und Eingangsportal Stufe 1–5 + verfallen · Players Lounge Stufe 1–5 + verfallen | 12 |
| 48 | Kunstsammlung Stufe 1–5 + verfallen · Busdepot Stufe 1–3 + verfallen | 10 |
| 49 | Statuenallee mit 1–5 Statuen + verfallen | 6 |

Dateinamen: `gelaende-grund`, `gelaende-<bauflaeche>-<stufe>`, `gelaende-<bauflaeche>-verfall`. Bauflächen: `office`, `museum`, `lounge`, `forecourt`, `players`, `art`, `bus`, `statues`.

Jede Stufe zeigt das **ganze Bauwerk im Zustand dieser Stufe** (Stufe 4 enthält alles aus Stufe 1 bis 3), nicht nur den Zubau.

## Prompt für ChatGPT (komplett kopieren)

```
Du erzeugst Bilder für ein Browserspiel: einen Eishockey-Manager nach dem Vorbild des deutschen Eishockeys, Look wie TV-Sportgrafik. Alle Vereine, Personen und Gebäude sind erfunden. Arbeite Paket für Paket: erst Paket 45, dann warte auf mein „weiter“. Ist ein Paket zu groß, teile es in Hälften.

Es geht um das Vereinsgelände eines Eishockeyvereins. Ein Geländebild dient als Hintergrund. Alle anderen Bilder sind einzelne Bauwerke, freigestellt auf transparentem Grund, die später im Spiel auf das Geländebild gesetzt werden. Deshalb müssen ALLE Bilder exakt denselben Blickwinkel, dasselbe Licht und denselben Maßstab haben.

STIL (für jedes Bild in den englischen Bild-Prompt übernehmen):
"Isometric architectural scale model, clean stylized 3D render, true isometric camera (30 degree elevation, 45 degree rotation, viewed from the south-east, no perspective distortion), dusk lighting, deep navy night-blue ground tone #070d1c, warm glowing windows, subtle ice turquoise #3ee6f2 accent lighting on edges and paths, soft ambient occlusion, crisp edges, slight broadcast-graphic polish, modern German sports club architecture, no people, no vehicles unless stated, no text, no logos, no crests, no numbers, no signs, no flags with symbols."

GELÄNDEBILD (nur die Datei gelaende-grund):
An den Stil anhängen: "Wide establishing view of a fictional ice hockey club campus as one continuous scene filling the whole frame. A large modern ice arena with a softly rounded roof stands in the upper centre. A straight tree-lined avenue runs left to right across the lower third. Around the arena and along the avenue there are eight clearly separated EMPTY flat building plots, each a plain paved rectangle with a thin turquoise outline and nothing built on it: one large plot left of the arena, two medium plots stacked right of the arena, one large plot lower left below the avenue, two wide plots lower centre stacked above each other, two medium plots lower right stacked above each other. Between the plots: lawns, small trees, paths, a few lamp posts. Dark calm surroundings fading to night at the edges. Nothing stands on the plots."

BAUWERKE (alle anderen Dateien):
An den Stil anhängen: "Single isolated building or object as described, centred, complete and uncropped, standing on a thin paved base plate with a turquoise edge line, fully transparent background (PNG with alpha channel), no ground beyond the base plate, no sky, no cast shadow outside the base plate. Same camera, same scale and same lighting as every other building of this series."
Maßstab und Grundplatte wie in der Serie der Geschäftsstelle aus Paket 45 (nimm gelaende-office-3 als Vorlage für Kamera, Licht und Größe): Die Grundplatte ist bei jedem Bauwerk dasselbe längliche Rechteck (etwa 2:1, lange Seite von links oben nach rechts unten) und füllt das Bild in der Breite gleich aus; nur die Höhe der Bauten wächst.
Jede Stufe zeigt das ganze Bauwerk in diesem Ausbauzustand: Höhere Stufen sind sichtbar größer, heller und aufwendiger als niedrigere, der Kern des Gebäudes bleibt erkennbar derselbe. Erzeuge die Stufen einer Baufläche nacheinander in derselben Unterhaltung und nimm jeweils das vorige Bild als Vorlage.

VERFALLSBILDER (Dateien mit -verfall):
Das Bauwerk im mittleren Ausbauzustand, aber heruntergekommen: "the same building in a neglected, decaying state: dark unlit windows, some boarded up, stained and peeling facade, overgrown weeds on the base plate, a temporary construction fence around it, accent lighting switched off, muted desaturated colours". Gleicher Blickwinkel, transparenter Grund.

VERBOTE (alle Pakete):
- keine lesbare Schrift, keine Zahlen, keine Logos, keine Wappen, keine Werbung, keine Schilder, keine Bildschirminhalte
- keine echten Gebäude, keine erkennbaren realen Arenen oder Vereinsanlagen, keine echten Kunstwerke
- Statuen zeigen einen namenlosen Eishockeyspieler ohne Gesichtszüge einer realen Person, ohne Rückennummer, ohne Vereinsabzeichen
- keine Menschen
Prüfe jedes Bild vor dem Speichern. Ist Schrift, eine Zahl oder ein Logo zu sehen, ist der Hintergrund nicht transparent oder weicht der Blickwinkel ab, erzeuge es neu.

FORMAT UND TECHNIK (Python/Pillow, nach jedem Bild):
- gelaende-grund: erzeugen im Querformat 1536x1024, mittig auf 16:9 zuschneiden, mit LANCZOS auf 1920x1080 skalieren, WebP quality=84, method=6. Ablage im ZIP: images/grounds/gelaende-grund.webp
- alle Bauwerke: erzeugen 1024x1024 mit transparentem Hintergrund, Transparenz prüfen (Ecken müssen Alpha 0 haben), leeren Rand bis auf 24 Pixel abschneiden, längere Seite mit LANCZOS auf 768 Pixel skalieren, WebP mit Alpha, quality=86, method=6, alpha_quality=100, exact=True (deckende Flächen müssen Alpha 255 haben – nach dem Speichern prüfen). Ablage im ZIP: images/grounds/<datei>.webp
- Dazu manifest.csv (Semikolon, UTF-8): datei;ordner;format;typ;breite;hoehe;paket;prompt  (Geländebild: format H, typ F; Bauwerke: format Q, typ T; prompt = der vollständige englische Bild-Prompt)
- ZIP-Name: paket-45-p23-gelaende-probe.zip, paket-46-p23-gelaende.zip, paket-47-p23-gelaende.zip, paket-48-p23-gelaende.zip, paket-49-p23-gelaende.zip. Am Ende Download-Link und kurze Liste.

PAKET 45 – PROBE (Datei: Motiv)
- gelaende-grund: das Geländebild wie oben beschrieben
- gelaende-office-1: a modest two-storey club office building with a new bright glass reception entrance
- gelaende-office-2: the same office building, now with an added wing with large meeting room windows
- gelaende-office-3: the same building with a renewed elegant facade, vertical light strips and a blank illuminated emblem plate above the entrance
- gelaende-office-4: the same building with an added glazed top floor executive level and a small roof terrace
- gelaende-office-5: the same building extended by a tall glass atrium connecting two wings
- gelaende-office-6: a prestigious new club headquarters grown from the same building: sweeping glass front, atrium, executive level, landscaped entrance, clearly the most impressive stage
- gelaende-office-verfall: Verfallsbild der Geschäftsstelle (Ausbauzustand wie Stufe 3)

PAKET 46
- gelaende-museum-1: a small club museum pavilion with one illuminated display case visible through the glass foyer
- gelaende-museum-2: the same pavilion enlarged by a trophy room with a glowing glass front
- gelaende-museum-3: the same building with a long gallery hall, hockey jerseys without numbers hanging in a row behind tall windows
- gelaende-museum-4: the same building with an added wing whose facade is a large softly glowing blank media wall
- gelaende-museum-5: the same building with a curved glass walkway and a second exhibition level
- gelaende-museum-6: a grand hall of fame complex grown from the same building, with a domed cinema hall and a wide illuminated entrance
- gelaende-museum-verfall: Verfallsbild des Museums (Ausbauzustand wie Stufe 3)
- gelaende-lounge-1: a small elevated honorary seating pavilion with a canopy
- gelaende-lounge-2: the same pavilion enclosed as a glass honorary box with warm interior light
- gelaende-lounge-3: the same building with an added fireside room, a chimney and a warm glow
- gelaende-lounge-4: the same building enlarged into an elegant president's lounge with a visible bar behind panoramic windows
- gelaende-lounge-5: the same lounge with a furnished roof terrace, glass balustrade and subtle lighting
- gelaende-lounge-verfall: Verfallsbild der Präsidentenlounge (Ausbauzustand wie Stufe 3)

PAKET 47
- gelaende-forecourt-1: a neatly paved entrance plaza with benches and low lights
- gelaende-forecourt-2: the same plaza with an avenue of tall flagpoles carrying plain single-colour flags
- gelaende-forecourt-3: the same plaza with a monumental entrance portal arch
- gelaende-forecourt-4: the same plaza with a fountain and atmospheric ground lighting
- gelaende-forecourt-5: the same plaza as a fan mile with a large blank softly glowing LED wall and food kiosks without signage
- gelaende-forecourt-verfall: Verfallsbild des Vorplatzes (Ausbauzustand wie Stufe 3)
- gelaende-players-1: a simple single-storey players' lounge building with a cosy lit common room
- gelaende-players-2: the same building with an added kitchen wing and a small terrace
- gelaende-players-3: the same building with a windowless cinema cube and a games room with large windows
- gelaende-players-4: the same building with a wellness wing, pool glow visible through frosted glass
- gelaende-players-5: the same building with a family area, a small playground and a garden
- gelaende-players-verfall: Verfallsbild der Players Lounge (Ausbauzustand wie Stufe 3)

PAKET 48
- gelaende-art-1: a small glass gallery pavilion with framed blank photographs on its inner walls
- gelaende-art-2: the same gallery with larger abstract paintings visible inside
- gelaende-art-3: the same gallery with a large abstract sculpture in a glass foyer
- gelaende-art-4: the same gallery extended by a second exhibition hall with skylights
- gelaende-art-5: a refined art collection building grown from the same gallery, with a sculpture garden in front
- gelaende-art-verfall: Verfallsbild der Kunstsammlung (Ausbauzustand wie Stufe 3)
- gelaende-bus-1: a bus shelter with one modern team coach in a plain single-colour livery with turquoise stripes
- gelaende-bus-2: a proper bus depot with one luxury double-decker team coach in the same plain livery
- gelaende-bus-3: the same depot with the luxury coach and a row of matching vans and cars in the same plain livery
- gelaende-bus-verfall: Verfallsbild des Busdepots (Ausbauzustand wie Stufe 2, Bus fehlt)

PAKET 49
- gelaende-statues-1: a short statue avenue with five stone pedestals, one bronze statue of an anonymous ice hockey player on the first pedestal, four pedestals empty
- gelaende-statues-2: the same avenue with two bronze player statues in different poses, three pedestals empty
- gelaende-statues-3: the same avenue with three bronze player statues, two pedestals empty
- gelaende-statues-4: the same avenue with four bronze player statues, one pedestal empty
- gelaende-statues-5: the same avenue with five bronze player statues, each softly lit from below
- gelaende-statues-verfall: Verfallsbild der Statuenallee (drei Statuen, grün angelaufen, Sockel bemoost)
```

## Ergebnis der Probe (Paket 45, geprüft 15.12.2026)

Blickwinkel, Licht und Maßstab von Geländebild und Geschäftsstelle passen zusammen; die Grundplatte hat dieselbe Ausrichtung wie die Bauflächen. Die sechs Stufen sind als dasselbe Gebäude erkennbar und wachsen sichtbar. Hintergrund transparent ohne Saum. Keine Schrift, keine Logos. Einzige Auffälligkeit: Deckende Flächen haben Alpha 245–254 statt 255 (verlustbehaftete Transparenz) – im Bild nicht sichtbar; im Prompt für die Folgepakete korrigiert, beim Einbau der Probe auf 255 setzen. Dazu im Prompt ergänzt: gleiche Grundplatte wie die Geschäftsstelle als Vorlage. Zuordnung der acht Flächen: links der Halle Geschäftsstelle · rechts oben Präsidentenlounge, darunter Players Lounge · unten links Museum · unten Mitte Vorplatz (oben) und Statuenallee (unten) · unten rechts Kunstsammlung (oben) und Busdepot (unten).

### Einsetzen auf die Baufläche (geprüft 15.12.2026)

Mit einer einzigen Größe für alle Bilder deckt die Grundplatte die Baufläche nicht genau: Die Platten unterscheiden sich von Stufe zu Stufe leicht (senkrechter Maßstab 0,54–0,58 bei waagrecht 0,52), dann schaut die türkise Umrandung des Geländebilds heraus. **Lösung:** je Bild die drei Ecken der Grundplatte (links, rechts, unten) aus der Transparenz ablesen und auf die drei Ecken der Baufläche abbilden (affin, 2,5 % größer, damit die Umrandung verdeckt ist). Geprüft für alle sieben Bilder der Geschäftsstelle – jede Stufe deckt die Fläche. Für den Einbau: ein Skript liest die Ecken beim Einspielen der Bilder einmal aus und legt sie als Tabelle ab; die Ansicht setzt das Bild darüber (CSS-Matrix). Ecken der Baufläche links der Halle im Geländebild 1920 × 1080: links (217, 366), rechts (597, 415), unten (444, 501), oben (364, 282).

## Nach der Probe prüfen

1. Sitzt die Geschäftsstelle auf der großen Fläche links der Halle, ohne dass Blickwinkel oder Maßstab kippen?
2. Sind die sechs Stufen als dasselbe Gebäude erkennbar und wachsen sichtbar?
3. Ist der Hintergrund wirklich transparent, ohne hellen Saum?
4. Gefällt der Stil neben den vorhandenen Bildern des Spiels? Wenn nicht: Stilblock ändern, bevor Paket 46 beginnt.
