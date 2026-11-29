/**
 * Spieltagsaktionen: gehören zu genau einem Heimspiel, kosten keine Trainingseinheit. Format: format.ts (ActionSpec),
 * Anleitung: docs/events-anleitung.md. Vor dem Spiel wirken demand/priceFactor/freeFill/spend/atmosphere,
 * nach dem Spiel `after` (Abnutzung = Wiederholung in den letzten 4 Heimspielen).
 */
import type { ActionSpec } from './format.ts';

const REGULAR_ONLY = [{ if: { not: { stage: ['regular'] } }, reason: 'nur in der Hauptrunde' }];

export const AKTIONEN_SPEC: ActionSpec[] = [
  {
    id: 'familientag', label: 'Familientag', family: true, image: 'aktion-familientag',
    pros: 'Familienpreise füllen Steh- und Sitzplätze, neue Fans, gute Stimmung', cons: 'Steh- und Sitzplätze 30 % günstiger',
    demand: { standing: 0.16, seated: 0.22 }, priceFactor: { standing: 0.7, seated: 0.7 }, spend: 1.05, atmosphere: 2,
    blocked: REGULAR_ONLY,
    after: [{ text: 'Familienpreise locken {stehSitz} Fans auf Steh- und Sitzplätze – viele neue Gesichter.', tone: 'good', effects: [
      { kind: 'fans', amount: 3, wear: true }, { kind: 'fanBase', amount: 0.3, wear: true },
    ] }],
  },
  {
    id: 'kindertag', label: 'Kindertag (Schulklassen in der Halle)', cost: 8000, family: true, image: 'aktion-kindertag',
    pros: 'Fanbasis wächst langfristig, Vorstand und Mannschaft freuen sich', cons: 'kostet; Kinder kommen zum Teil mit Freikarte',
    demand: { standing: 0.05, seated: 0.06 }, freeFill: 0.05, spend: 1.1, atmosphere: 1,
    blocked: REGULAR_ONLY,
    after: [{ text: 'Hunderte Kinder in der Halle – manche davon stehen in zehn Jahren in der Fankurve.', tone: 'good', effects: [
      { kind: 'fans', amount: 2, wear: true }, { kind: 'fanBase', amount: 0.8, wear: true }, { kind: 'board', amount: 1, wear: true }, { kind: 'morale', target: 'team', amount: 1 },
    ] }],
  },
  {
    id: 'sponsorenabend', label: 'Business-Spieltag / Sponsorenabend', sponsorTermin: true, image: 'aktion-business-spieltag',
    pros: 'Business-Bereich voll, Geld und Sponsorenzufriedenheit; zählt als Pflichttermin', cons: 'Pflichttermin für die Spieler; etwas ruhigere Halle',
    demand: { business: 0.35 }, spend: 1.05, atmosphere: -3,
    after: [{ text: 'Logen voll ({business} Gäste im Business-Bereich), Hände geschüttelt, Visitenkarten getauscht.', tone: 'good', effects: [
      { kind: 'money', amount: 25000, cat: 'sponsors', wear: true, round: true }, { kind: 'sponsors', amount: 6, wear: true },
      { kind: 'fitness', target: 'team', amount: -1 }, { kind: 'morale', target: 'team', amount: -1, traits: { diva: -1, egoist: 1.5, stillerArbeiter: 2 } },
    ] }],
  },
  {
    id: 'fantag', label: 'Fan-Tag mit Choreo', cost: 5000, cooldown: 4, image: 'aktion-fantag',
    pros: 'Stimmung in der Halle deutlich lauter (Heimvorteil), Fans fühlen sich ernst genommen', cons: 'kostet; nutzt sich schnell ab',
    demand: { standing: 0.06 }, atmosphere: 14,
    after: [{ text: 'Choreo über die ganze Kurve – die Halle bebt (Stimmung {stimmung}).', tone: 'good', effects: [
      { kind: 'fans', amount: 4, wear: true }, { kind: 'morale', target: 'team', amount: 1, traits: { leader: 1.5, bigGame: 1.5 } },
    ] }],
  },
  {
    id: 'studententag', label: 'Studenten- und Azubitag', weekdayOnly: true, image: 'aktion-studententag',
    pros: 'junge Zuschauer, Fanbasis wächst', cons: 'Rabatt auf Steh- und Sitzplätze; am Wochenende wenig Wirkung',
    demand: { standing: 0.1, seated: 0.05 }, priceFactor: { standing: 0.88, seated: 0.9 }, atmosphere: 3,
    blocked: REGULAR_ONLY,
    after: [{ text: 'Viele junge Gesichter in der Kurve – laut und durstig.', tone: 'good', effects: [{ kind: 'fans', amount: 1, wear: true }, { kind: 'fanBase', amount: 0.3, wear: true }] }],
  },
  {
    id: 'retrospiel', label: 'Retro-Spiel im Traditionstrikot', cost: 12000, cooldown: 12, image: 'aktion-retrospiel',
    pros: 'Fanshop-Verkauf, Nostalgie, volle Halle', cons: 'Vorlaufkosten; Flop bei schlechter Stimmung',
    demand: { standing: 0.08, seated: 0.08 }, atmosphere: 5,
    after: { hook: 'retrospiel' },
  },
  {
    id: 'benefiz', label: 'Benefizspiel', cooldown: 10, image: 'aktion-benefiz',
    pros: 'Image: Sponsoren, Vorstand und Fans freuen sich', cons: '20 % der Ticketeinnahmen gehen an den guten Zweck',
    demand: { standing: 0.05, seated: 0.05, business: 0.05 }, atmosphere: 2,
    after: [{ text: '{spende} € für den guten Zweck – große Geste, gute Presse.', tone: 'good', effects: [
      { kind: 'money', amount: -1, cat: 'tickets', ticketShare: 0.2 }, { kind: 'sponsors', amount: 5, wear: true }, { kind: 'board', amount: 2, wear: true }, { kind: 'fans', amount: 2, wear: true }, { kind: 'fanBase', amount: 0.2, wear: true },
    ] }],
  },
  {
    id: 'legende', label: 'Ehrung einer Vereinslegende', cost: 6000, cooldown: 26, image: 'aktion-legende',
    pros: 'Gänsehaut: Nachfrage, Stimmung, Mannschaft motiviert', cons: 'kostet; höchstens einmal pro Saison',
    demand: { standing: 0.1, seated: 0.1, business: 0.05 }, atmosphere: 8,
    after: [{ text: 'Trikot unters Hallendach, stehende Ovationen – Gänsehaut bis in die Kabine.', tone: 'good', effects: [
      { kind: 'fans', amount: 4 }, { kind: 'morale', target: 'team', amount: 1.5, traits: { leader: 1.5 } },
    ] }],
  },
  {
    id: 'lichtshow', label: 'Licht- und Lasershow', cost: 15000, cooldown: 6, image: 'aktion-lichtshow',
    pros: 'Spektakel: mehr Nachfrage und Stimmung', cons: 'teuer; nur zum Saisonauftakt, im Derby oder in den Playoffs',
    demand: { standing: 0.1, seated: 0.1, business: 0.05 }, atmosphere: 6,
    blocked: [{ if: { not: { any: [{ firstHomeGame: true }, { derby: true }, { stage: ['playoffs'] }] } }, reason: 'nur zum Saisonauftakt, im Derby oder in den Playoffs' }],
    after: [{ text: 'Licht aus, Show an – die Fans filmen, die Halle kocht.', tone: 'good', effects: [{ kind: 'fans', amount: 3, wear: true }] }],
  },
  {
    id: 'freikarten', label: 'Freikarten für Vereine und Schulen', family: true, image: 'aktion-freikarten',
    pros: 'freie Plätze füllen sich, Fanbasis wächst', cons: 'Freikarten bringen kein Eintrittsgeld',
    freeFill: 0.2, spend: 0.9, atmosphere: 2,
    blocked: REGULAR_ONLY,
    after: [{ text: '{freikarten} Freikarten verteilt – Sportvereine und Schulen sagen Danke.', tone: 'neutral', effects: [{ kind: 'fans', amount: 1, wear: true }, { kind: 'fanBase', amount: 0.5, wear: true }] }],
  },
];
