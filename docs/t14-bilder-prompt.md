# Bilder für die zehn schweren Zufallsereignisse (Paket 55, A-74)

Stand 22.12.2026 · zu E3.49 (T-14 Schicht 3) · von Matthias mit ChatGPT zu erzeugen. Bis dahin zeigt das Spiel vorhandene Ersatzbilder.

Einbau (Claude): Dateien nach `apps/web/public/images/events/`, Eintrag in `FILES` (`apps/web/src/images.ts`), Bildname je Ereignis in `packages/core/src/content/events/schwere.ts`, Zeilen aus `manifest.csv` an `docs/bilder-manifest.csv`.

| Datei | Ereignis | Kennung |
|---|---|---|
| schwer-grippewelle | Schwere Grippewelle | `schwereGrippe` |
| schwer-alle-mann | Alle Mann an Bord | `alleMann` |
| schwer-alkoholexzess | Alkoholexzess in den Schlagzeilen | `alkoholexzess` |
| schwer-rueckhalt | Rückhalt von ganz oben | `rueckhalt` |
| schwer-handgemenge | Handgreiflichkeiten in der Vorstandssitzung | `vorstandHandgemenge` |
| schwer-schulterschluss | Schulterschluss im Vorstand | `schulterschluss` |
| schwer-kurve | Eskalation mit der Kurve | `kurveEskaliert` |
| schwer-gaensehaut | Gänsehaut-Abend | `gaensehaut` |
| schwer-verrat | Verrat in der Kabine | `verrat` |
| schwer-schwur | Der Schwur | `schwur` |

## Prompt (komplett kopieren)

```
Du erzeugst Bilder für ein Browserspiel: einen Eishockey-Manager nach dem Vorbild des deutschen Eishockeys, Look wie eine TV-Übertragung. Dies ist Paket 55 mit 10 Bildern für seltene, große Ereignisse im Verein: fünf schlechte, fünf gute. Ist das Paket zu groß, teile es in zwei Hälften zu je 5 und warte nach der ersten auf mein „weiter“.

STIL (für jedes Bild wörtlich in den englischen Bild-Prompt übernehmen):
"Cinematic sports photography, German ice hockey club, moody arena lighting, shallow depth of field, slight film grain, dark background with subtle icy turquoise light accents (#3ee6f2), TV broadcast look, realistic, plain navy, white and grey clothing and jerseys, no text, no logos, no brand names, no numbers, no readable letters."
Die Bilder wirken wie eine Serie und dramatischer als normale Szenen: ein klares Hauptmotiv, starke Lichtstimmung. Schlechte Ereignisse kühl und dunkel, gute Ereignisse mit warmem Licht, Türkis immer nur als Akzent.

VERBOTE:
- keine lesbare Schrift, keine Zahlen, keine Zeitungstexte (Titelseiten nur unscharf und unleserlich), keine Logos, Wappen, Marken oder Etiketten
- keine echten Personen und keine Ähnlichkeit mit bekannten Menschen; Gesichter nur von hinten, im Halbdunkel oder unscharf
- keine Trikots echter Vereine, keine echten Polizei- oder Vereinsabzeichen
- kein Blut, keine Verletzungen, keine Waffen
Prüfe jedes Bild vor dem Speichern. Ist Schrift, eine Zahl oder etwas Logo-Ähnliches zu sehen, erzeuge es neu.

FORMAT UND TECHNIK (Python/Pillow, nach jedem Bild):
1. Im Querformat erzeugen (1536x1024), Hauptmotiv in die Bildmitte (oben und unten wird etwas abgeschnitten).
2. Mittig auf 16:9 zuschneiden, mit LANCZOS auf 1200x675 skalieren.
3. Als WebP speichern: quality=82, method=6.
4. Ablage im ZIP: images/events/<datei>.webp
5. Dazu manifest.csv (Semikolon, UTF-8): datei;ordner;format;typ;breite;hoehe;paket;prompt  (ordner=events, format=K, typ=F, breite=1200, hoehe=675, paket=55, prompt = der verwendete englische Bild-Prompt)
6. ZIP-Name: paket-55-schwere-ereignisse.zip. Am Ende Download-Link und kurze Liste.

PAKET 55 (Datei: Motiv)
Schlechte Ereignisse
- schwer-grippewelle: an almost empty locker room on a training day, jerseys hanging untouched at nearly every stall, one lone player wrapped in a blanket sitting hunched on the bench seen from behind, medical masks and tea cups on the table, a team doctor silhouette in the doorway
- schwer-alkoholexzess: the morning after in a trashed bar, tipped stools and empty glasses in cold dawn light, a hockey player in a dark hoodie sitting at the counter with his head in his hands seen from behind, several phones held up by blurred onlookers outside the window, faint blue light from the street
- schwer-handgemenge: a club boardroom at night, two men in suits grabbing each other by the lapels across a long table as dark silhouettes, papers and a folder flying through the air, others jumping up from their chairs, harsh lamp light from above
- schwer-kurve: outside an ice arena at night, thick smoke drifting in front of the entrance, a line of security staff seen from behind facing a blurred angry crowd with plain scarves, flashing blue light reflected on wet ground
- schwer-verrat: a locker room with players sitting far apart from each other in silence, everyone staring at the phone in his hand, glowing screens the only light, a crumpled unreadable newspaper on the floor in the middle
Gute Ereignisse
- schwer-alle-mann: a full hockey team on a wooden jetty at a frozen lake at sunrise, steam rising from a small sauna hut, players in towels and woolen hats laughing seen from behind, warm golden light on snow
- schwer-rueckhalt: a packed club assembly hall seen from the stage, members standing and applauding, in the foreground from behind a club executive putting his arm around the coach's shoulder, warm stage light
- schwer-schulterschluss: two older club executives in suits shaking hands firmly in front of a large window overlooking the illuminated ice rink, board members on both sides clapping, warm light on their hands, faces in half shadow
- schwer-gaensehaut: a sold-out arena in the dark after the game, thousands of small phone lights in the stands, an aging former player in a plain jersey standing alone at centre ice in a single spotlight, arms spread, seen from behind
- schwer-schwur: a hockey team in a tight circle in the locker room, arms around shoulders, all hands stacked in the middle, seen from a low angle, one warm lamp above the circle, everything else dark
```

## Feed-Beiträge (Claude schreibt, nach dem Ja von Matthias)
Je Ereignis drei bis vier Beiträge (Fans, Presse bzw. Verein), Auslöser `if: { event: ['<Kennung>'] }`, ans Ende der Gruppe in `content/feed/posts.ts`. Keine Zahlen, keine Wirkungen.
