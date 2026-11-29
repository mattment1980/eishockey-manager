# Sounds

Erzeugt von Matthias (29.11.2026, Suno/ElevenLabs, Prompts im Claude-Projekt unter `sound-liste.md`).
Beim Einbau auf einheitliche Lautheit gebracht (ffmpeg `loudnorm`), Stille am Anfang entfernt, Einzelgeräusche mono.

| Datei | Verwendung | Länge |
|---|---|---|
| `ui/click.mp3` | Klick beim Wechsel der Reiter | 0,4 s |
| `match/goal-horn.mp3` | Torhorn bei Heimtoren | 2,5 s |
| `match/crowd-goal.mp3` | Torjubel (Heimtor laut, Gästetor leise als Gästeblock) | 6,7 s |
| `match/crowd-ambience.mp3` | Hallenrauschen im Live-Spiel (Schleife, Lautstärke folgt dem Druckmeter) | 30 s |
| `match/whistle.mp3` | Pfiff bei Strafen | 2 s |
| `match/period-buzzer.mp3` | Sirene am Drittelende | 2 s |
| `music/song1.mp3` | Hintergrundmusik (leise, im Live-Spiel noch leiser) | 2:48 |

Zuordnung und Pegel nur in `apps/web/src/sound.ts` (`SFX`, `AMBIENCE`, `MUSIC`, `LEVEL`). Weitere Songs: Datei nach `music/` legen und in `MUSIC` eintragen – die Playlist läuft reihum.
