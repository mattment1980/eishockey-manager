/**
 * Meldungen und Info-Fenster (E-03/E-05, Entscheidung Matthias 01.12.2026).
 *
 * Jede Meldung an den Manager hat eine Art (`NewsTopic`, Schema `market.ts`). Hier steht je Art:
 *   group – Gruppe im Fenster „Neues aus dem Verein“ (und für das An/Aus in den Einstellungen)
 *   popup – erscheint sie im Fenster (true) oder nur in der Nachrichtenliste (false)
 * Neue Meldung bauen → passende Art wählen oder neue Art anlegen und hier einsortieren (Typprüfung erzwingt den Eintrag).
 * Entscheidungen (Zufallsereignisse mit Auswahl) öffnen immer ein eigenes Fenster – kein Eintrag nötig.
 */
import type { NewsTopic } from '@ehm/schema';

export type NewsGroup = 'injuries' | 'events' | 'market' | 'finance' | 'sponsors' | 'staff' | 'summer' | 'youth' | 'other';

export const NEWS_GROUP: Record<NewsGroup, { label: string }> = {
  injuries: { label: 'Verletzungen und Ausfälle' },
  events: { label: 'Ereignisse und Termine' },
  market: { label: 'Transfermarkt' },
  finance: { label: 'Finanzen und Mäzen' },
  sponsors: { label: 'Sponsoren' },
  staff: { label: 'Staff' },
  summer: { label: 'Sommerpause' },
  youth: { label: 'Nachwuchs' },
  other: { label: 'Sonstiges' },
};

export const NEWS_TOPIC: Record<NewsTopic, { group: NewsGroup; popup: boolean; label: string }> = {
  'injury': { group: 'injuries', popup: true, label: 'Verletzung, Rückfall (Spiel, Training, Trainingslager)' },
  'injury.back': { group: 'injuries', popup: true, label: 'Wieder fit, Sperre abgesessen' },
  'lineup.cover': { group: 'injuries', popup: true, label: 'Co-Trainer ersetzt einen Ausfall in der Aufstellung oder meldet eine Lücke' },
  'load.week': { group: 'injuries', popup: false, label: 'Belastung: Sammelmeldung der Woche – Rotation und gebremste Woche durch den Co-Trainer (P-25)' },
  'load.low': { group: 'injuries', popup: false, label: 'Belastung: Kondition eines Stammspielers im Keller (P-25)' },
  'load.physio': { group: 'injuries', popup: false, label: 'Belastung: Beim Physio ist kein Platz für den Aufbau frei (eigenes Fenster, P-25)' },
  'event': { group: 'events', popup: true, label: 'Ausgang eines Ereignisses oder Termins' },
  'calm.warning': { group: 'events', popup: false, label: 'Frühwarnung: Die Stimmung droht zu kippen (eigenes Fenster, P-12)' },
  'market.bid': { group: 'market', popup: true, label: 'Anderer Verein bietet für euren Spieler' },
  'market.decision': { group: 'market', popup: true, label: 'Zusage oder Absage auf euer Angebot' },
  'market.promise': { group: 'market', popup: true, label: 'Versprechen in Gefahr oder gebrochen' },
  'market.raise.threat': { group: 'market', popup: true, label: 'Konkurrenz bessert nach – euer Angebot liegt nicht mehr vorne oder es wird eng' },
  'market.raise': { group: 'market', popup: false, label: 'Konkurrenz bessert nach, ihr liegt weiter vorne' },
  'market.pending': { group: 'market', popup: false, label: 'Spieler hat sich noch nicht entschieden' },
  'market.scarcity': { group: 'market', popup: false, label: 'Schlagzeilen zum Knappheitsmarkt' },
  'market.league': { group: 'market', popup: false, label: 'Transfers anderer Vereine' },
  'market.final': { group: 'market', popup: false, label: 'Letzte Runde um einen eigenen Spieler (eigenes Fenster, hält „Weiter“ an)' },
  'market.final.warn': { group: 'market', popup: false, label: 'Letzte Runde um einen eigenen Spieler beginnt bald, ohne euer Angebot (eigenes Fenster, hält „Weiter“ an)' },
  'market.window': { group: 'market', popup: true, label: 'Transferfenster öffnet, schließt bald oder ist geschlossen (A-72)' },
  'market.leave': { group: 'market', popup: true, label: 'Eigener Spieler hört nach der Saison auf oder geht in eine stärkere Liga (B-72)' },
  'finance.crisis': { group: 'finance', popup: true, label: 'Krisensitzung mit Transfersperre, Sperre aufgehoben' },
  'finance.restructuring': { group: 'finance', popup: true, label: 'Sanierungsfall, Vertragsauflösung wegen drohender Insolvenz' },
  'finance.licence': { group: 'finance', popup: true, label: 'Aufstiegslizenz verweigert oder Aufstieg als Nachrücker' },
  'board.dynasty': { group: 'finance', popup: true, label: 'Vorstand ruft eine Dynastie aus, sie geht weiter oder endet (K-22)' },
  'backer.exit': { group: 'finance', popup: true, label: 'Mäzen zieht sich zurück' },
  'backer.reply': { group: 'finance', popup: false, label: 'Antwort auf eure Bitte (Mäzen, Konzern, Spendenaufruf)' },
  'backer.relief': { group: 'finance', popup: true, label: 'Mäzen gleicht zu Saisonbeginn ein Minus aus, der Etat sinkt trotzdem' },
  'stadium.incident': { group: 'finance', popup: false, label: 'Catering-Störung beim Heimspiel' },
  'stadium.build': { group: 'finance', popup: true, label: 'Ausbau der Halle fertig, Betreiber baut aus (S-02a/b)' },
  'office.mishap': { group: 'finance', popup: true, label: 'Panne der Verwaltung mit Strafe (S-02b)' },
  'security.incident': { group: 'finance', popup: true, label: 'Vorfall beim Heimspiel (Pyro, Rangelei) mit Verbandsstrafe (S-02b)' },
  'security.sanction': { group: 'finance', popup: true, label: 'Verbandsurteil: Teilsperre oder Geisterspiel (S-02b)' },
  'sponsor.exit': { group: 'sponsors', popup: true, label: 'Sponsor kündigt oder ist insolvent' },
  'sponsor.deal': { group: 'sponsors', popup: false, label: 'Unterschrift, Verhandlung abgebrochen' },
  'staff': { group: 'staff', popup: false, label: 'Staff: Unterschrift, Verlängerung, Entlassung, Abgang' },
  'director': { group: 'market', popup: false, label: 'Sportdirektor: Treffer eines Suchauftrags (eigenes Fenster „Meldung des Sportdirektors“, hält „Weiter“ an)' },
  'summer': { group: 'summer', popup: false, label: 'Sommerpause: Entwicklung, Nachwuchs, Lizenzen, Etat (eigene Seiten)' },
  'youth': { group: 'youth', popup: false, label: 'Nachwuchs: Abbrecher, Ergebnisse, Bauten, Hochziehen' },
  'youth.big': { group: 'youth', popup: true, label: 'Nachwuchs: Meister, Abstieg, Abwerbung (Entscheidung Matthias 03.12.2026)' },
  'other': { group: 'other', popup: false, label: 'Sonstiges' },
  'prestige': { group: 'finance', popup: true, label: 'Ansehen des Vereins: Vereinsführung erwartet erstmals mehr vom Vereinsgelände (einmal, P-23 V26)' },
  'prestige.note': { group: 'finance', popup: false, label: 'Vereinsgelände: Bauschritt oder Renovierung fertig, Bauwerk baufällig (P-23)' },
  'hall': { group: 'events', popup: true, label: 'Ruhmeshalle: Spieler aufgenommen (P-23 V26)' },
};
