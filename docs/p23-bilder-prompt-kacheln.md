# P-23 Bilder für ChatGPT: Kacheln im fotografischen Stil

Stand 16.12.2026 · Matthias 16.12.2026: Prompts für die Kacheln der Gebäude und Ausbaustufen, eines je Paket. Das ist die Darstellung „Kacheln“ aus V28 (`docs/p23-vereinsprestige.md`): Fotos im Stil der vorhandenen Event-Bilder (Format K 1200 × 675, Typ F), ein Bild je Bauschritt und je Baufläche ein Verfallsbild – **48 Bilder**, kein Geländebild. Die isometrische Fassung steht in `docs/p23-bilder-prompt.md` (Pakete 45–49). Welche Darstellung der große Bildschirm zeigt, entscheidet Matthias nach dem ersten Einbau; die Karten am Handy nutzen diese Kacheln in jedem Fall.

Anders als im Geländebild sind Innenräume möglich: Museum, Präsidentenlounge, Players Lounge und Kunstsammlung zeigen den Raum, die übrigen Bauflächen die Außenansicht.

Einbau: Dateien nach `apps/web/public/images/grounds/`, Zuordnung über `groundsImage(plot, level, decayed)` in `apps/web/src/images.ts`, Zeilen aus `manifest.csv` an `docs/bilder-manifest.csv` anhängen. Dateinamen: `gelaende-kachel-<bauflaeche>-<stufe>` und `gelaende-kachel-<bauflaeche>-verfall`.

Jeder Prompt steht für sich und kann in eine neue Unterhaltung kopiert werden. **Zuerst Paket 50 als Probe.**

| Paket | Inhalt | Bilder |
|---|---|---|
| 50 | Probe: Geschäftsstelle | 7 |
| 51 | Museum und Präsidentenlounge | 13 |
| 52 | Vorplatz und Players Lounge | 12 |
| 53 | Kunstsammlung und Busdepot | 10 |
| 54 | Statuenallee | 6 |

## Ergebnis der Probe (Paket 50, geprüft 16.12.2026)

Sieben Fotos 1200 × 675, 96–154 KB. Alle Stufen zeigen dasselbe Gebäude vom selben Standpunkt (Baum links, Poller, Pflaster bleiben gleich) und wachsen sichtbar: Empfang → Anbau → Lichtleisten und leere Emblemtafel → drittes Geschoss und Dachterrasse → Glas-Atrium → geschwungene Glasfront mit Beeten. Verfallsbild im Zustand der Stufe 3 mit Bauzaun. Keine Schrift, keine Logos, keine Personen. Abweichung vom Prompt: Stufe 4 zeigt ein volles drittes Geschoss statt einer verglasten Vorstandsetage – passt in die Serie, bleibt so. Der Prompt braucht für die Pakete 51–54 keine Änderung.

## Paket 50 – Probe: Geschäftsstelle

```
Du erzeugst Fotos für ein Browserspiel: einen Eishockey-Manager nach dem Vorbild des deutschen Eishockeys, Look wie TV-Sportgrafik. Alle Vereine, Personen und Gebäude sind erfunden. Es geht um das Vereinsgelände: Jedes Bild ist eine Kachel, die ein Bauwerk des Vereins in einer bestimmten Ausbaustufe zeigt. Erzeuge nur das Paket 50 unten.

STIL (für jedes Bild in den englischen Bild-Prompt übernehmen):
"Cinematic architectural and interior photography for a German ice hockey club, dusk or moody evening lighting, warm practical lights against a dark navy base, sparse ice turquoise (#3ee6f2) accent lighting, shallow depth of field, slight film grain, TV broadcast look. One continuous realistic photograph, no montage, no illustration, no 3D render. Wide establishing shot that shows the whole building or room. No text, no logos, no crests, no brand names, no readable letters, no numbers, no signs. All surfaces, screens, plaques, flags, vehicles, bottles and packaging are generic and unmarked. No people unless stated; any person is seen from behind or in soft focus and is entirely fictional. Any hockey jerseys are plain white or dark navy without numbers. Landscape framing, keep all key elements inside the central 16:9 crop."

SERIE: Die Stufen eines Bauwerks zeigen DASSELBE Gebäude bzw. DENSELBEN Raum vom selben Kamerastandpunkt, mit derselben Brennweite und Lichtstimmung. Jede höhere Stufe ist sichtbar größer, heller und aufwendiger; was in der Stufe davor da war, ist weiter zu sehen. Erzeuge die Stufen eines Bauwerks nacheinander und nimm jeweils das vorige Bild als Vorlage. Alle Bilder sollen wie eine Serie wirken.

VERFALLSBILD (Datei mit -verfall): derselbe Ort vom selben Standpunkt, aber aufgegeben: "the same place neglected and decaying: lights switched off, cold grey light, dust, stains, peeling paint, covered or missing furniture, weeds or debris, a temporary construction fence or barrier tape without lettering, muted desaturated colours".

VERBOTE:
- keine lesbare Schrift, keine Zahlen, keine Rückennummern, keine Logos, keine Wappen, keine Werbung, keine Schilder, keine Bildschirminhalte
- keine echten Gebäude, keine erkennbaren realen Arenen, keine echten Kunstwerke, keine echten Personen, keine Ähnlichkeit mit Prominenten
- Statuen zeigen namenlose Eishockeyspieler mit Helm, ohne erkennbare Gesichtszüge, ohne Nummer, ohne Abzeichen
Prüfe jedes Bild vor dem Speichern. Ist Schrift, eine Zahl oder ein Logo zu sehen oder weicht der Kamerastandpunkt innerhalb einer Serie ab, erzeuge es neu.

FORMAT UND TECHNIK (Python/Pillow, nach jedem Bild):
- erzeugen im Querformat 1536x1024, mittig auf 16:9 zuschneiden, mit LANCZOS auf 1200x675 skalieren, WebP quality=82, method=6
- Ablage im ZIP: images/grounds/<datei>.webp
- dazu manifest.csv (Semikolon, UTF-8): datei;ordner;format;typ;breite;hoehe;paket;prompt  (format K, typ F, paket 50; prompt = der vollständige englische Bild-Prompt)
- ZIP-Name: paket-50-p23-kacheln.zip. Am Ende Download-Link und kurze Liste.

PAKET 50 (Datei: Motiv)
Geschäftsstelle – Außenansicht, Dreiviertelblick vom Vorplatz:
- gelaende-kachel-office-1: a modest two-storey club office building at dusk with a new bright glass reception entrance
- gelaende-kachel-office-2: the same building with an added wing whose large meeting-room windows glow warmly
- gelaende-kachel-office-3: the same building with a renewed elegant facade, vertical light strips and a blank illuminated emblem plate above the entrance
- gelaende-kachel-office-4: the same building with an added glazed top-floor executive level and a small roof terrace
- gelaende-kachel-office-5: the same building extended by a tall glass atrium connecting two wings, trees visible inside
- gelaende-kachel-office-6: a prestigious club headquarters grown from the same building: sweeping curved glass front, atrium, executive level, landscaped illuminated entrance
- gelaende-kachel-office-verfall: Verfallsbild (Geschäftsstelle im Ausbauzustand der Stufe 3)
```

## Paket 51 – Museum und Präsidentenlounge

```
Du erzeugst Fotos für ein Browserspiel: einen Eishockey-Manager nach dem Vorbild des deutschen Eishockeys, Look wie TV-Sportgrafik. Alle Vereine, Personen und Gebäude sind erfunden. Es geht um das Vereinsgelände: Jedes Bild ist eine Kachel, die ein Bauwerk des Vereins in einer bestimmten Ausbaustufe zeigt. Erzeuge nur das Paket 51 unten.

STIL (für jedes Bild in den englischen Bild-Prompt übernehmen):
"Cinematic architectural and interior photography for a German ice hockey club, dusk or moody evening lighting, warm practical lights against a dark navy base, sparse ice turquoise (#3ee6f2) accent lighting, shallow depth of field, slight film grain, TV broadcast look. One continuous realistic photograph, no montage, no illustration, no 3D render. Wide establishing shot that shows the whole building or room. No text, no logos, no crests, no brand names, no readable letters, no numbers, no signs. All surfaces, screens, plaques, flags, vehicles, bottles and packaging are generic and unmarked. No people unless stated; any person is seen from behind or in soft focus and is entirely fictional. Any hockey jerseys are plain white or dark navy without numbers. Landscape framing, keep all key elements inside the central 16:9 crop."

SERIE: Die Stufen eines Bauwerks zeigen DASSELBE Gebäude bzw. DENSELBEN Raum vom selben Kamerastandpunkt, mit derselben Brennweite und Lichtstimmung. Jede höhere Stufe ist sichtbar größer, heller und aufwendiger; was in der Stufe davor da war, ist weiter zu sehen. Erzeuge die Stufen eines Bauwerks nacheinander und nimm jeweils das vorige Bild als Vorlage. Alle Bilder sollen wie eine Serie wirken.

VERFALLSBILD (Datei mit -verfall): derselbe Ort vom selben Standpunkt, aber aufgegeben: "the same place neglected and decaying: lights switched off, cold grey light, dust, stains, peeling paint, covered or missing furniture, weeds or debris, a temporary construction fence or barrier tape without lettering, muted desaturated colours".

VERBOTE:
- keine lesbare Schrift, keine Zahlen, keine Rückennummern, keine Logos, keine Wappen, keine Werbung, keine Schilder, keine Bildschirminhalte
- keine echten Gebäude, keine erkennbaren realen Arenen, keine echten Kunstwerke, keine echten Personen, keine Ähnlichkeit mit Prominenten
- Statuen zeigen namenlose Eishockeyspieler mit Helm, ohne erkennbare Gesichtszüge, ohne Nummer, ohne Abzeichen
Prüfe jedes Bild vor dem Speichern. Ist Schrift, eine Zahl oder ein Logo zu sehen oder weicht der Kamerastandpunkt innerhalb einer Serie ab, erzeuge es neu.

FORMAT UND TECHNIK (Python/Pillow, nach jedem Bild):
- erzeugen im Querformat 1536x1024, mittig auf 16:9 zuschneiden, mit LANCZOS auf 1200x675 skalieren, WebP quality=82, method=6
- Ablage im ZIP: images/grounds/<datei>.webp
- dazu manifest.csv (Semikolon, UTF-8): datei;ordner;format;typ;breite;hoehe;paket;prompt  (format K, typ F, paket 51; prompt = der vollständige englische Bild-Prompt)
- ZIP-Name: paket-51-p23-kacheln.zip. Am Ende Download-Link und kurze Liste.

PAKET 51 (Datei: Motiv)
Vereinsmuseum und Ruhmeshalle – Innenansicht, Blick vom Eingang in den Raum:
- gelaende-kachel-museum-1: a modest club foyer with one illuminated glass display case holding an unmarked vintage hockey stick, old leather skates and a puck
- gelaende-kachel-museum-2: the same room enlarged into a small trophy room: several silver cups without engraving in softly lit glass cabinets
- gelaende-kachel-museum-3: the same museum with a long gallery wall of framed plain hockey jerseys in white and dark navy, each lit by a spotlight
- gelaende-kachel-museum-4: the same museum with a large softly glowing blank media wall and rows of small blank brass plaques
- gelaende-kachel-museum-5: the same museum with a curved walkway of blank glowing panels, touch pedestals and immersive lighting
- gelaende-kachel-museum-6: a grand hall of fame grown from the same museum: trophies and jerseys around a small cinema with rows of seats and a blank glowing screen
- gelaende-kachel-museum-verfall: Verfallsbild (Museum im Ausbauzustand der Stufe 3: leere Vitrinen, Tücher über den Rahmen)
Präsidentenlounge – Innenansicht, Blick in den Raum:
- gelaende-kachel-lounge-1: a short row of upholstered leather seats on a small raised platform under a canopy, overlooking an empty ice rink in soft focus
- gelaende-kachel-lounge-2: the same seats now inside an enclosed glass honorary box with leather armchairs and a side table
- gelaende-kachel-lounge-3: the same lounge with an added wood-panelled fireside room, a lit fireplace and club chairs
- gelaende-kachel-lounge-4: the same lounge enlarged into an elegant president's lounge with a long backlit bar, unlabelled bottles and a panoramic window
- gelaende-kachel-lounge-5: the same lounge opening onto a furnished roof terrace at dusk with a glass balustrade, lounge furniture and a fire bowl
- gelaende-kachel-lounge-verfall: Verfallsbild (Präsidentenlounge im Ausbauzustand der Stufe 3)
```

## Paket 52 – Vorplatz und Players Lounge

```
Du erzeugst Fotos für ein Browserspiel: einen Eishockey-Manager nach dem Vorbild des deutschen Eishockeys, Look wie TV-Sportgrafik. Alle Vereine, Personen und Gebäude sind erfunden. Es geht um das Vereinsgelände: Jedes Bild ist eine Kachel, die ein Bauwerk des Vereins in einer bestimmten Ausbaustufe zeigt. Erzeuge nur das Paket 52 unten.

STIL (für jedes Bild in den englischen Bild-Prompt übernehmen):
"Cinematic architectural and interior photography for a German ice hockey club, dusk or moody evening lighting, warm practical lights against a dark navy base, sparse ice turquoise (#3ee6f2) accent lighting, shallow depth of field, slight film grain, TV broadcast look. One continuous realistic photograph, no montage, no illustration, no 3D render. Wide establishing shot that shows the whole building or room. No text, no logos, no crests, no brand names, no readable letters, no numbers, no signs. All surfaces, screens, plaques, flags, vehicles, bottles and packaging are generic and unmarked. No people unless stated; any person is seen from behind or in soft focus and is entirely fictional. Any hockey jerseys are plain white or dark navy without numbers. Landscape framing, keep all key elements inside the central 16:9 crop."

SERIE: Die Stufen eines Bauwerks zeigen DASSELBE Gebäude bzw. DENSELBEN Raum vom selben Kamerastandpunkt, mit derselben Brennweite und Lichtstimmung. Jede höhere Stufe ist sichtbar größer, heller und aufwendiger; was in der Stufe davor da war, ist weiter zu sehen. Erzeuge die Stufen eines Bauwerks nacheinander und nimm jeweils das vorige Bild als Vorlage. Alle Bilder sollen wie eine Serie wirken.

VERFALLSBILD (Datei mit -verfall): derselbe Ort vom selben Standpunkt, aber aufgegeben: "the same place neglected and decaying: lights switched off, cold grey light, dust, stains, peeling paint, covered or missing furniture, weeds or debris, a temporary construction fence or barrier tape without lettering, muted desaturated colours".

VERBOTE:
- keine lesbare Schrift, keine Zahlen, keine Rückennummern, keine Logos, keine Wappen, keine Werbung, keine Schilder, keine Bildschirminhalte
- keine echten Gebäude, keine erkennbaren realen Arenen, keine echten Kunstwerke, keine echten Personen, keine Ähnlichkeit mit Prominenten
- Statuen zeigen namenlose Eishockeyspieler mit Helm, ohne erkennbare Gesichtszüge, ohne Nummer, ohne Abzeichen
Prüfe jedes Bild vor dem Speichern. Ist Schrift, eine Zahl oder ein Logo zu sehen oder weicht der Kamerastandpunkt innerhalb einer Serie ab, erzeuge es neu.

FORMAT UND TECHNIK (Python/Pillow, nach jedem Bild):
- erzeugen im Querformat 1536x1024, mittig auf 16:9 zuschneiden, mit LANCZOS auf 1200x675 skalieren, WebP quality=82, method=6
- Ablage im ZIP: images/grounds/<datei>.webp
- dazu manifest.csv (Semikolon, UTF-8): datei;ordner;format;typ;breite;hoehe;paket;prompt  (format K, typ F, paket 52; prompt = der vollständige englische Bild-Prompt)
- ZIP-Name: paket-52-p23-kacheln.zip. Am Ende Download-Link und kurze Liste.

PAKET 52 (Datei: Motiv)
Vorplatz und Eingangsportal – Außenansicht, Blick über den Platz zur Halle:
- gelaende-kachel-forecourt-1: a neatly paved entrance plaza in front of a modern ice arena at dusk, with benches and low path lights
- gelaende-kachel-forecourt-2: the same plaza with an avenue of tall flagpoles carrying plain single-colour flags
- gelaende-kachel-forecourt-3: the same plaza with a monumental illuminated entrance portal arch
- gelaende-kachel-forecourt-4: the same plaza with a fountain and atmospheric ground lighting
- gelaende-kachel-forecourt-5: the same plaza as a fan mile with a large blank softly glowing LED wall and unmarked food kiosks
- gelaende-kachel-forecourt-verfall: Verfallsbild (Vorplatz im Ausbauzustand der Stufe 3: rissiges Pflaster, Unkraut, dunkle Laternen)
Players Lounge – Innenansicht, Blick in den Raum:
- gelaende-kachel-players-1: a cosy players' common room with sofas, a low table and plain dark navy hockey bags against the wall
- gelaende-kachel-players-2: the same lounge with an added open kitchen, a chef seen from behind plating food, and a long dining table
- gelaende-kachel-players-3: the same lounge with a small cinema corner with a blank screen, a pool table and table football
- gelaende-kachel-players-4: the same lounge with a wellness area: a softly glowing sauna door, a plunge pool and loungers
- gelaende-kachel-players-5: the same lounge with a bright family area, an unbranded play corner and a terrace door to a garden
- gelaende-kachel-players-verfall: Verfallsbild (Players Lounge im Ausbauzustand der Stufe 3)
```

## Paket 53 – Kunstsammlung und Busdepot

```
Du erzeugst Fotos für ein Browserspiel: einen Eishockey-Manager nach dem Vorbild des deutschen Eishockeys, Look wie TV-Sportgrafik. Alle Vereine, Personen und Gebäude sind erfunden. Es geht um das Vereinsgelände: Jedes Bild ist eine Kachel, die ein Bauwerk des Vereins in einer bestimmten Ausbaustufe zeigt. Erzeuge nur das Paket 53 unten.

STIL (für jedes Bild in den englischen Bild-Prompt übernehmen):
"Cinematic architectural and interior photography for a German ice hockey club, dusk or moody evening lighting, warm practical lights against a dark navy base, sparse ice turquoise (#3ee6f2) accent lighting, shallow depth of field, slight film grain, TV broadcast look. One continuous realistic photograph, no montage, no illustration, no 3D render. Wide establishing shot that shows the whole building or room. No text, no logos, no crests, no brand names, no readable letters, no numbers, no signs. All surfaces, screens, plaques, flags, vehicles, bottles and packaging are generic and unmarked. No people unless stated; any person is seen from behind or in soft focus and is entirely fictional. Any hockey jerseys are plain white or dark navy without numbers. Landscape framing, keep all key elements inside the central 16:9 crop."

SERIE: Die Stufen eines Bauwerks zeigen DASSELBE Gebäude bzw. DENSELBEN Raum vom selben Kamerastandpunkt, mit derselben Brennweite und Lichtstimmung. Jede höhere Stufe ist sichtbar größer, heller und aufwendiger; was in der Stufe davor da war, ist weiter zu sehen. Erzeuge die Stufen eines Bauwerks nacheinander und nimm jeweils das vorige Bild als Vorlage. Alle Bilder sollen wie eine Serie wirken.

VERFALLSBILD (Datei mit -verfall): derselbe Ort vom selben Standpunkt, aber aufgegeben: "the same place neglected and decaying: lights switched off, cold grey light, dust, stains, peeling paint, covered or missing furniture, weeds or debris, a temporary construction fence or barrier tape without lettering, muted desaturated colours".

VERBOTE:
- keine lesbare Schrift, keine Zahlen, keine Rückennummern, keine Logos, keine Wappen, keine Werbung, keine Schilder, keine Bildschirminhalte
- keine echten Gebäude, keine erkennbaren realen Arenen, keine echten Kunstwerke, keine echten Personen, keine Ähnlichkeit mit Prominenten
- Statuen zeigen namenlose Eishockeyspieler mit Helm, ohne erkennbare Gesichtszüge, ohne Nummer, ohne Abzeichen
Prüfe jedes Bild vor dem Speichern. Ist Schrift, eine Zahl oder ein Logo zu sehen oder weicht der Kamerastandpunkt innerhalb einer Serie ab, erzeuge es neu.

FORMAT UND TECHNIK (Python/Pillow, nach jedem Bild):
- erzeugen im Querformat 1536x1024, mittig auf 16:9 zuschneiden, mit LANCZOS auf 1200x675 skalieren, WebP quality=82, method=6
- Ablage im ZIP: images/grounds/<datei>.webp
- dazu manifest.csv (Semikolon, UTF-8): datei;ordner;format;typ;breite;hoehe;paket;prompt  (format K, typ F, paket 53; prompt = der vollständige englische Bild-Prompt)
- ZIP-Name: paket-53-p23-kacheln.zip. Am Ende Download-Link und kurze Liste.

PAKET 53 (Datei: Motiv)
Kunstsammlung – Innenansicht, Blick durch die Galerie:
- gelaende-kachel-art-1: a corridor of the club office with a row of framed black-and-white photographs showing only blurred, indistinct ice and motion
- gelaende-kachel-art-2: the same gallery with larger abstract paintings in ice-blue and dark tones
- gelaende-kachel-art-3: the same gallery with a large abstract sculpture of glass and steel on a plinth in a foyer
- gelaende-kachel-art-4: the same gallery extended by an exhibition hall with movable walls, spotlights and abstract works
- gelaende-kachel-art-5: a refined collection room grown from the same gallery: sculptures on plinths, large canvases, one visitor seen from behind
- gelaende-kachel-art-verfall: Verfallsbild (Kunstsammlung im Ausbauzustand der Stufe 3: helle Rechtecke an der Wand, wo Bilder hingen, Transportkisten)
Busdepot – Außenansicht, Blick auf Depot und Fahrzeuge:
- gelaende-kachel-bus-1: a modern team coach in a plain dark navy livery with a single turquoise stripe under a simple shelter at dusk
- gelaende-kachel-bus-2: the same place as a proper bus depot hall with a luxury double-decker team coach in the same plain livery
- gelaende-kachel-bus-3: the same depot with the luxury coach and a row of matching vans and cars in the same plain livery
- gelaende-kachel-bus-verfall: Verfallsbild (Busdepot im Ausbauzustand der Stufe 2, ohne Fahrzeuge: Ölflecken, rostiges Rolltor)
```

## Paket 54 – Statuenallee

```
Du erzeugst Fotos für ein Browserspiel: einen Eishockey-Manager nach dem Vorbild des deutschen Eishockeys, Look wie TV-Sportgrafik. Alle Vereine, Personen und Gebäude sind erfunden. Es geht um das Vereinsgelände: Jedes Bild ist eine Kachel, die ein Bauwerk des Vereins in einer bestimmten Ausbaustufe zeigt. Erzeuge nur das Paket 54 unten.

STIL (für jedes Bild in den englischen Bild-Prompt übernehmen):
"Cinematic architectural and interior photography for a German ice hockey club, dusk or moody evening lighting, warm practical lights against a dark navy base, sparse ice turquoise (#3ee6f2) accent lighting, shallow depth of field, slight film grain, TV broadcast look. One continuous realistic photograph, no montage, no illustration, no 3D render. Wide establishing shot that shows the whole building or room. No text, no logos, no crests, no brand names, no readable letters, no numbers, no signs. All surfaces, screens, plaques, flags, vehicles, bottles and packaging are generic and unmarked. No people unless stated; any person is seen from behind or in soft focus and is entirely fictional. Any hockey jerseys are plain white or dark navy without numbers. Landscape framing, keep all key elements inside the central 16:9 crop."

SERIE: Die Stufen eines Bauwerks zeigen DASSELBE Gebäude bzw. DENSELBEN Raum vom selben Kamerastandpunkt, mit derselben Brennweite und Lichtstimmung. Jede höhere Stufe ist sichtbar größer, heller und aufwendiger; was in der Stufe davor da war, ist weiter zu sehen. Erzeuge die Stufen eines Bauwerks nacheinander und nimm jeweils das vorige Bild als Vorlage. Alle Bilder sollen wie eine Serie wirken.

VERFALLSBILD (Datei mit -verfall): derselbe Ort vom selben Standpunkt, aber aufgegeben: "the same place neglected and decaying: lights switched off, cold grey light, dust, stains, peeling paint, covered or missing furniture, weeds or debris, a temporary construction fence or barrier tape without lettering, muted desaturated colours".

VERBOTE:
- keine lesbare Schrift, keine Zahlen, keine Rückennummern, keine Logos, keine Wappen, keine Werbung, keine Schilder, keine Bildschirminhalte
- keine echten Gebäude, keine erkennbaren realen Arenen, keine echten Kunstwerke, keine echten Personen, keine Ähnlichkeit mit Prominenten
- Statuen zeigen namenlose Eishockeyspieler mit Helm, ohne erkennbare Gesichtszüge, ohne Nummer, ohne Abzeichen
Prüfe jedes Bild vor dem Speichern. Ist Schrift, eine Zahl oder ein Logo zu sehen oder weicht der Kamerastandpunkt innerhalb einer Serie ab, erzeuge es neu.

FORMAT UND TECHNIK (Python/Pillow, nach jedem Bild):
- erzeugen im Querformat 1536x1024, mittig auf 16:9 zuschneiden, mit LANCZOS auf 1200x675 skalieren, WebP quality=82, method=6
- Ablage im ZIP: images/grounds/<datei>.webp
- dazu manifest.csv (Semikolon, UTF-8): datei;ordner;format;typ;breite;hoehe;paket;prompt  (format K, typ F, paket 54; prompt = der vollständige englische Bild-Prompt)
- ZIP-Name: paket-54-p23-kacheln.zip. Am Ende Download-Link und kurze Liste.

PAKET 54 (Datei: Motiv)
Statuenallee – Außenansicht, Blick die Allee entlang:
- gelaende-kachel-statues-1: a short tree-lined avenue with five stone pedestals at dusk, one bronze statue of an anonymous ice hockey player on the first pedestal, four pedestals empty
- gelaende-kachel-statues-2: the same avenue with two bronze player statues in different poses, three pedestals empty
- gelaende-kachel-statues-3: the same avenue with three bronze player statues, two pedestals empty
- gelaende-kachel-statues-4: the same avenue with four bronze player statues, one pedestal empty
- gelaende-kachel-statues-5: the same avenue with five bronze player statues, each softly lit from below
- gelaende-kachel-statues-verfall: Verfallsbild (Statuenallee mit drei Statuen: grün angelaufen, Sockel bemoost, Laub)
```
