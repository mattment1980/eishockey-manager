/**
 * Zufallsereignisse mit Entscheidung (etwa alle 2–3 Wochen eines je Verein). Format: core/src/effects/eventFormat.ts, Anleitung: docs/events-anleitung.md
 * Reihenfolge = Reihenfolge der Auslosung: neue Events immer ans Ende anhängen (sonst ändern sich alle Spielverläufe).
 */
import type { RandomSpec } from '../../effects/eventFormat.ts';

export const ZUFALL_SPEC: RandomSpec[] = [
  // ---------- Kabine ----------
  {
    id: 'feiern', category: 'team', source: 'cabin', direction: 'bad', only: 'off', weight: 3, cooldown: 6, image: 'zufall-nachts-erwischt',
    subjects: [{ anyOf: [{ trait: 'freigeist' }, { trait: 'hitzkopf' }, { professionalismBelow: 70 }], by: { random: 'feiern' } }],
    title: 'Nachts erwischt',
    text: '{subject} wurde um drei Uhr nachts in einer Bar gesehen – zwei Tage vor dem Spiel. Die Lokalpresse hat Fotos.',
    options: [
      { id: 'strafe', label: 'Geldstrafe', hint: 'Disziplin im Team steigt, der Spieler ist beleidigt', outcomes: [
        { text: 'Die Strafe sitzt – das Team hat die Botschaft verstanden.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: -8 }, { kind: 'morale', target: 'others', amount: 1, traits: { stillerArbeiter: 2, perfektionist: 2 } }, { kind: 'money', amount: 3000, cat: 'admin' }, { kind: 'board', amount: 1 }] },
      ] },
      { id: 'gespraech', label: 'Unter vier Augen klären', hint: 'kein Ärger, aber es kann wieder passieren', outcomes: [
        { if: { roll: 'rueckfall', below: 0.3 }, text: 'Das Gespräch war gut gemeint – zwei Wochen später war er wieder unterwegs.', tone: 'bad', effects: [{ kind: 'morale', target: 'others', amount: -1.5 }, { kind: 'fans', amount: -2 }] },
        { text: 'Er entschuldigt sich bei der Mannschaft. Thema erledigt.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 2 }] },
      ] },
      { id: 'sperre', label: 'Ein Spiel auf die Tribüne', hint: 'deutliches Zeichen, der Spieler fehlt im nächsten Spiel', outcomes: [
        { text: 'Er sitzt das nächste Spiel auf der Tribüne. Ein klares Zeichen.', tone: 'mixed', effects: [{ kind: 'suspend', games: 1 }, { kind: 'morale', target: 'subject', amount: -12 }, { kind: 'morale', target: 'others', amount: 2, traits: { stillerArbeiter: 1.5 } }, { kind: 'board', amount: 2 }] },
      ] },
    ],
    fallback: 'strafe',
  },
  {
    id: 'streit', category: 'team', only: 'off', weight: 3, cooldown: 8, image: 'zufall-streit',
    subjects: [
      { anyOf: [{ trait: 'hitzkopf' }, { trait: 'egoist' }, { trait: 'diva' }], orRoster: true, by: { random: 'streit1' } },
      { notFirst: true, by: { random: 'streit2' } },
    ],
    title: 'Streit in der Kabine',
    text: '{subject} und {subject2} sind beim Training aneinandergeraten. Die Stimmung ist geladen.',
    options: [
      { id: 'kapitaen', label: 'Kapitän schlichten lassen', hint: 'klappt gut mit einem echten Leader', outcomes: [
        { if: { hasCaptain: true, roll: 'schlichten', below: { captainTrait: 'leader', yes: 0.8, no: 0.45 } }, text: '{captain} bringt beide an einen Tisch – Handschlag, weiter geht\'s.', tone: 'good', effects: [{ kind: 'pairChemistry', amount: 5 }, { kind: 'morale', target: 'team', amount: 1 }] },
        { text: 'Der Schlichtungsversuch scheitert, die beiden gehen sich aus dem Weg.', tone: 'bad', effects: [{ kind: 'pairChemistry', amount: -10 }, { kind: 'morale', target: 'team', amount: -1.5 }] },
      ] },
      { id: 'trennen', label: 'In verschiedene Reihen stecken', hint: 'Ruhe in der Kabine, aber die Reihen werden umgebaut', outcomes: [
        { text: 'Die beiden spielen vorerst nicht mehr zusammen. Ruhe kehrt ein.', tone: 'mixed', effects: [{ kind: 'pairChemistry', amount: -6 }, { kind: 'chemistry', amount: -1 }] },
      ] },
      { id: 'ignorieren', label: 'Laufen lassen', hint: 'kostet nichts – oder viel', outcomes: [
        { if: { roll: 'ignorieren', below: 0.5 }, text: 'Das hat sich von selbst erledigt.', tone: 'neutral', effects: [] },
        { text: 'Der Streit schwelt weiter und vergiftet das Klima.', tone: 'bad', effects: [{ kind: 'pairChemistry', amount: -12 }, { kind: 'morale', target: 'team', amount: -3 }] },
      ] },
    ],
    fallback: 'kapitaen',
  },
  {
    id: 'eiszeit', category: 'team', only: 'off', weight: 3, cooldown: 6, image: 'zufall-eiszeit-wunsch',
    subjects: [{ anyOf: [{ skater: true, benchOrFourthLine: true, overallAbove: 95 }], by: 'best' }],
    title: 'Wunsch nach mehr Eiszeit',
    text: '{subject} klopft an die Bürotür: Er will mehr spielen – sonst denkt er über einen Wechsel nach.',
    options: [
      { id: 'versprechen', label: 'Mehr Eiszeit in Aussicht stellen', hint: 'er ist zufrieden – das Versprechen wird geprüft wie ein Vertragsversprechen', outcomes: [
        { if: { subjectPosition: ['G'] }, text: 'Er geht zufrieden – versprochen ist die Nummer 1 im Tor. Hält die Aufstellung das nicht ein, kippt seine Laune.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: 10 }, { kind: 'promise' }] },
        { if: { subjectPosition: ['LD', 'RD'] }, text: 'Er geht zufrieden – versprochen ist ein Platz in den ersten beiden Verteidigerpaaren. Hält die Aufstellung das nicht ein, kippt seine Laune.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: 10 }, { kind: 'promise' }] },
        { text: 'Er geht zufrieden – versprochen ist ein Platz in den ersten beiden Sturmreihen. Hält die Aufstellung das nicht ein, kippt seine Laune.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: 10 }, { kind: 'promise' }] },
      ] },
      { id: 'ablehnen', label: 'Ablehnen: Leistung zeigen', hint: 'klare Linie, der Spieler ist enttäuscht', outcomes: [
        { if: { subjectTrait: ['kaempfer'] }, text: 'Er nimmt die Herausforderung an.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: 2 }] },
        { text: 'Er ist enttäuscht und lässt es sich anmerken.', tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -8 }] },
      ] },
      { id: 'gespraech', label: 'Rolle erklären', hint: 'kleiner Gewinn ohne Versprechen', outcomes: [
        { text: 'Er versteht seine Rolle besser.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: 3 }] },
      ] },
    ],
    fallback: 'gespraech',
  },
  {
    id: 'grippe', grade: 'medium', category: 'team', source: 'neutral', weight: 2, cooldown: 12, image: 'zufall-grippewelle',
    when: { months: [11, 12, 1, 2, 3] },
    title: 'Grippewelle',
    text: 'In der Kabine geht ein Infekt um. Mehrere Spieler husten und schniefen.',
    options: [
      { id: 'absagen', label: 'Training zurückfahren', hint: 'schont die Spieler, die Woche bringt sportlich wenig', outcomes: [
        { text: 'Kurze Pause, Tee und Ruhe – die meisten sind schnell wieder fit.', tone: 'mixed', effects: [{ kind: 'fitness', target: 'team', amount: -2 }, { kind: 'familiarity', amount: -1 }] },
      ] },
      { id: 'durchziehen', label: 'Durchziehen', hint: 'kein Trainingsausfall, aber der Infekt verbreitet sich', outcomes: [
        { text: 'Durchgezogen – die halbe Mannschaft läuft auf Reserve.', tone: 'bad', effects: [{ kind: 'fitness', target: 'team', amount: -7 }, { kind: 'morale', target: 'team', amount: -1 }] },
      ] },
    ],
    fallback: 'absagen',
  },
  {
    id: 'nachwuchs', category: 'team', only: 'off', weight: 2, cooldown: 10, image: 'zufall-nachwuchs',
    subjects: [{ anyOf: [{ olderThan: 24 }], by: { random: 'baby' } }],
    title: 'Freudige Nachricht',
    text: '{subject} ist Vater geworden! Er fragt, ob er ein paar Tage bei der Familie bleiben darf.',
    options: [
      { id: 'frei', label: 'Ein paar Tage frei geben', hint: 'großer Moralschub, er verpasst Training', outcomes: [
        { text: 'Glückwünsche aus der Kabine – er kommt strahlend zurück.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 14 }, { kind: 'morale', target: 'others', amount: 1 }, { kind: 'fitness', target: 'subject', amount: -2 }] },
      ] },
      { id: 'kurz', label: 'Nur einen Tag', hint: 'er ist dabei, aber etwas enttäuscht', outcomes: [
        { text: 'Er ist dabei, die Gedanken sind aber zu Hause.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: 3 }] },
      ] },
    ],
    fallback: 'frei',
  },
  {
    id: 'trauer', grade: 'small', category: 'team', source: 'neutral', weight: 1, cooldown: 16, image: 'zufall-trauerfall',
    subjects: [{ by: { random: 'trauer' } }],
    title: 'Trauerfall',
    text: 'In der Familie von {subject} gab es einen Todesfall.',
    options: [
      { id: 'freistellen', label: 'Freistellen, solange er braucht', hint: 'menschlich richtig, die Mannschaft rückt zusammen', outcomes: [
        { text: 'Die Mannschaft trägt Trauerflor. Er kommt nach einer Woche zurück.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: -4 }, { kind: 'morale', target: 'others', amount: 1.5, traits: { teamplayer: 1.5 } }, { kind: 'fitness', target: 'subject', amount: -6 }] },
      ] },
      { id: 'anbieten', label: 'Freistellung anbieten, Entscheidung ihm überlassen', hint: 'er spielt meist weiter, wirkt aber abwesend', outcomes: [
        { text: 'Er will spielen – „für die Familie“.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: -9 }] },
      ] },
    ],
    fallback: 'freistellen',
  },
  // ---------- Wirtschaft ----------
  {
    id: 'technik', grade: 'small', category: 'economy', weight: 2, cooldown: 12, image: 'zufall-technik-defekt',
    title: 'Technik defekt',
    text: [
      { if: { roll: 'was', below: 0.5 }, text: 'Die Eismaschine streikt. Der Hausmeister rät zu einer schnellen Reparatur.' },
      { text: 'Der Videowürfel ist ausgefallen. Der Hausmeister rät zu einer schnellen Reparatur.' },
    ],
    options: [
      { id: 'reparieren', label: 'Sofort reparieren', hint: 'teuer, aber alles läuft', outcomes: [
        { text: 'Repariert – teuer, aber erledigt.', tone: 'mixed', effects: [{ kind: 'money', amount: -30000, cat: 'admin' }] },
      ] },
      { id: 'provisorium', label: 'Provisorium', hint: 'billig, Zuschauer und Stimmung leiden', outcomes: [
        { text: 'Das Provisorium hält – mehr schlecht als recht. Die Fans murren.', tone: 'bad', effects: [{ kind: 'money', amount: -6000, cat: 'admin' }, { kind: 'fans', amount: -4 }, { kind: 'attendance', pct: -0.03, games: 3 }] },
      ] },
    ],
    fallback: 'reparieren',
  },
  {
    id: 'doku', grade: 'medium', category: 'economy', weight: 2, cooldown: 20, image: 'zufall-doku',
    title: 'Lokal-TV will eine Doku drehen',
    text: 'Ein regionaler Sender will die Mannschaft einen Monat lang mit der Kamera begleiten – auch in der Kabine.',
    options: [
      { id: 'ja', label: 'Zusagen', hint: 'Geld und Fans, aber Unruhe in der Kabine', outcomes: [
        { text: 'Die Kamera ist überall. Die Fans lieben es, manche Spieler weniger.', tone: 'mixed', effects: [{ kind: 'money', amount: 20000, cat: 'media' }, { kind: 'fans', amount: 6 }, { kind: 'sponsors', amount: 3 }, { kind: 'morale', target: 'team', amount: -1.5, traits: { diva: -2, stillerArbeiter: 2, kabinenclown: -1 } }] },
      ] },
      { id: 'kabine', label: 'Zusagen, aber ohne Kabine', hint: 'weniger Geld, keine Unruhe', outcomes: [
        { text: 'Eine nette Reportage ohne Kabinenbilder.', tone: 'good', effects: [{ kind: 'money', amount: 8000, cat: 'media' }, { kind: 'fans', amount: 3 }] },
      ] },
      { id: 'nein', label: 'Absagen', hint: 'Ruhe – der Sender ist verschnupft', outcomes: [
        { text: 'Abgesagt. Der Sender berichtet künftig etwas kühler.', tone: 'neutral', effects: [{ kind: 'sponsors', amount: -1 }] },
      ] },
    ],
    fallback: 'kabine',
  },
  {
    id: 'sponsorSonder', grade: 'small', category: 'economy', weight: 2, cooldown: 10, image: 'zufall-sonderzahlung',
    title: 'Angebot eines Partners',
    text: 'Ein Sponsor bietet eine Sonderzahlung – dafür sollen drei Spieler an einem Firmenevent unter der Woche teilnehmen.',
    options: [
      { id: 'ja', label: 'Annehmen', hint: 'Geld und Sponsorenzufriedenheit, Spieler verlieren Frische', outcomes: [
        { text: 'Die Spieler lächeln in die Kameras, das Geld ist überwiesen.', tone: 'good', effects: [{ kind: 'money', amount: 18000, cat: 'sponsors' }, { kind: 'sponsors', amount: 4 }, { kind: 'fitness', target: 'team', amount: -1.5 }, { kind: 'morale', target: 'team', amount: -0.5, traits: { diva: -2 } }] },
      ] },
      { id: 'nein', label: 'Ablehnen', hint: 'Fokus aufs Eis, der Partner ist enttäuscht', outcomes: [
        { text: 'Abgelehnt – der Partner ist hörbar enttäuscht.', tone: 'neutral', effects: [{ kind: 'sponsors', amount: -4 }] },
      ] },
    ],
    fallback: 'ja',
  },
  {
    id: 'energie', grade: 'small', category: 'economy', weight: 1, cooldown: 30, image: 'zufall-energiekosten',
    title: 'Energiekosten steigen',
    text: 'Der Stadtwerke-Vertrag für die Eisfläche wird teurer. Da gibt es nichts zu verhandeln.',
    options: [
      { id: 'zahlen', label: 'Zähneknirschend zahlen', hint: 'Pech – die Ausgaben steigen', outcomes: [
        { text: 'Die Rechnung steigt spürbar.', tone: 'bad', effects: [{ kind: 'money', amount: -15000, cat: 'admin' }] },
      ] },
      { id: 'sparen', label: 'Sparprogramm in der Halle', hint: 'spart Geld, die Fans frieren', outcomes: [
        { text: 'Kältere Halle, kürzere Öffnungszeiten – spart Geld, kostet Sympathie.', tone: 'mixed', effects: [{ kind: 'money', amount: -6000, cat: 'admin' }, { kind: 'fans', amount: -3 }] },
      ] },
    ],
    fallback: 'zahlen',
  },
  // ---------- Fans ----------
  {
    id: 'protest', grade: 'medium', category: 'fans', direction: 'bad', public: true, weight: 4, cooldown: 6, image: 'zufall-protest',
    when: { any: [{ losingStreakAtLeast: 3 }, { fansBelow: 30 }] },
    title: 'Fans protestieren',
    text: [
      { if: { losingStreakAtLeast: 3 }, text: 'Nach {losingStreak} Niederlagen in Folge hängen Banner in der Kurve: „Wir wollen euch kämpfen sehen!“' },
      { text: 'Nach den letzten Wochen hängen Banner in der Kurve: „Wir wollen euch kämpfen sehen!“' },
    ],
    options: [
      { id: 'gipfel', label: 'Fan-Gipfel einberufen', hint: 'Fans fühlen sich gehört, der Druck auf den Kader steigt', outcomes: [
        { text: 'Ein ehrliches Gespräch mit den Fanclubs. Die Kurve gibt einen Vertrauensvorschuss.', tone: 'mixed', effects: [{ kind: 'fans', amount: 8 }, { kind: 'morale', target: 'team', amount: -1.5, traits: { kaempfer: -1, nervenbuendel: 2 } }] },
      ], graded: [
        { text: 'Ein ehrliches Gespräch mit den Fanclubs. Die Kurve bleibt kritisch, aber die Tür ist wieder offen.', tone: 'mixed', effects: [{ kind: 'fans', amount: -3 }, { kind: 'morale', target: 'team', amount: -1.5, traits: { kaempfer: -1, nervenbuendel: 2 } }] },
      ] },
      { id: 'ignorieren', label: 'Ignorieren', hint: 'kein Druck auf die Spieler, Fans und Vorstand sind verärgert', outcomes: [
        { text: 'Funkstille – die Kurve ist sauer, der Vorstand fragt nach.', tone: 'bad', effects: [{ kind: 'fans', amount: -5 }, { kind: 'board', amount: -2 }] },
      ] },
      { id: 'mannschaft', label: 'Mannschaft zur Kurve schicken', hint: 'starkes Zeichen – kann aber eskalieren', outcomes: [
        { if: { roll: 'kurve', below: 0.65 }, text: 'Die Mannschaft stellt sich der Kurve. Applaus statt Pfiffe.', tone: 'good', effects: [{ kind: 'fans', amount: 10 }, { kind: 'morale', target: 'team', amount: 2, traits: { kaempfer: 2, leader: 1.5 } }] },
        { text: 'Es fliegen Bierbecher – ein Bild, das keiner sehen wollte.', tone: 'bad', effects: [{ kind: 'fans', amount: -3 }, { kind: 'morale', target: 'team', amount: -4 }] },
      ], graded: [
        { if: { roll: 'kurve', below: 0.65 }, text: 'Die Mannschaft stellt sich der Kurve. Erst Pfiffe, dann Respekt – der Ärger ist nicht weg, aber leiser.', tone: 'mixed', effects: [{ kind: 'fans', amount: -2 }, { kind: 'morale', target: 'team', amount: 1, traits: { kaempfer: 2, leader: 1.5 } }] },
        { text: 'Es fliegen Bierbecher – ein Bild, das keiner sehen wollte.', tone: 'bad', effects: [{ kind: 'fans', amount: -7 }, { kind: 'morale', target: 'team', amount: -4 }] },
      ] },
    ],
    fallback: 'gipfel',
  },
  {
    id: 'pyro', grade: 'medium', category: 'fans', direction: 'open', public: true, weight: 2, cooldown: 12, image: 'zufall-pyro',
    title: 'Pyrotechnik im Fanblock',
    text: 'Beim letzten Heimspiel wurde gezündet. Die Liga verhängt eine Geldstrafe.',
    options: [
      { id: 'zahlen', label: 'Strafe zahlen', hint: 'kostet Geld, die Fans bleiben dir gewogen', outcomes: [
        { text: 'Strafe bezahlt, Appell an die Kurve.', tone: 'mixed', effects: [{ kind: 'money', amount: -10000, cat: 'admin' }] },
      ] },
      { id: 'sperren', label: 'Block für ein Spiel sperren', hint: 'deutliches Zeichen, Stimmung und Zuschauer sinken', outcomes: [
        { text: 'Der Block bleibt leer. Die Liga ist zufrieden, die Fans nicht.', tone: 'bad', effects: [{ kind: 'money', amount: -4000, cat: 'admin' }, { kind: 'fans', amount: -8 }, { kind: 'attendance', pct: -0.08, games: 1 }, { kind: 'board', amount: 1 }] },
      ] },
    ],
    fallback: 'zahlen',
  },
  {
    id: 'choreo', grade: 'medium', category: 'fans', direction: 'good', public: true, weight: 2, cooldown: 10, image: 'zufall-choreo',
    when: { homeGamesAtLeast: 1 },
    title: 'Choreo-Pläne',
    text: 'Die Ultras planen eine große Choreo fürs nächste Heimspiel und bitten um einen Zuschuss für Stoff und Farbe.',
    options: [
      { id: 'zuschuss', label: 'Zuschuss geben', hint: 'die Halle bebt – Heimspiel mit Zusatzschub', outcomes: [
        { text: 'Eine Choreo über die ganze Tribüne – Gänsehaut pur.', tone: 'good', effects: [{ kind: 'money', amount: -5000, cat: 'admin' }, { kind: 'fans', amount: 5 }, { kind: 'attendance', pct: 0.05, games: 1 }, { kind: 'morale', target: 'team', amount: 2 }] },
      ] },
      { id: 'nein', label: 'Kein Geld', hint: 'spart Geld, die Ultras sind enttäuscht', outcomes: [
        { text: 'Die Choreo fällt kleiner aus. Die Kurve hat es registriert.', tone: 'neutral', effects: [{ kind: 'fans', amount: -2 }] },
      ] },
    ],
    fallback: 'zuschuss',
  },
  {
    id: 'jubilaeum', grade: 'medium', category: 'fans', direction: 'good', public: true, weight: 2, cooldown: 12, image: 'zufall-fanclub-jubilaeum',
    title: 'Fanclub-Jubiläum',
    text: 'Ein großer Fanclub feiert 25-jähriges Bestehen und lädt die Mannschaft ein – unter der Woche, abends.',
    options: [
      { id: 'hin', label: 'Mannschaft hinschicken', hint: 'Fans sind begeistert, es wird spät', outcomes: [
        { text: 'Ein Abend mit Liedern und Geschichten. Die Fans werden ihn nie vergessen.', tone: 'good', effects: [{ kind: 'fans', amount: 6 }, { kind: 'fitness', target: 'team', amount: -2.5 }, { kind: 'morale', target: 'team', amount: 1, traits: { teamplayer: 2, diva: -2 } }] },
      ] },
      { id: 'abordnung', label: 'Kapitän und zwei Spieler', hint: 'gute Geste, wenig Aufwand', outcomes: [
        { text: 'Eine kleine Abordnung überbringt ein signiertes Trikot.', tone: 'good', effects: [{ kind: 'fans', amount: 3 }] },
      ] },
      { id: 'absagen', label: 'Absagen', hint: 'Fokus aufs Eis, Fans enttäuscht', outcomes: [
        { text: 'Abgesagt – im Fanforum wird diskutiert.', tone: 'bad', effects: [{ kind: 'fans', amount: -4 }] },
      ] },
    ],
    fallback: 'abordnung',
  },
  // ---------- Kabine (später ergänzt) ----------
  {
    id: 'nationalteam', grade: 'small', category: 'team', direction: 'good', public: true, weight: 1, cooldown: 20, image: 'zufall-lob-bundestrainer',
    subjects: [{ anyOf: [{ nationality: 'DE', overallAtLeast: 125 }], by: 'best' }],
    title: 'Lob vom Bundestrainer',
    text: 'Der Bundestrainer war in der Halle und hat {subject} öffentlich gelobt. Eine Nominierung für den Deutschland Cup liegt in der Luft.',
    options: [
      { id: 'freuen', label: 'Öffentlich gratulieren', hint: 'Spieler und Fans freuen sich, Mitspieler eventuell neidisch', outcomes: [
        { text: 'Stolz in der Kabine – und Schlagzeilen in der Zeitung.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 10 }, { kind: 'fans', amount: 3 }, { kind: 'morale', target: 'others', amount: 0.5, traits: { egoist: -3, diva: -3 } }] },
      ] },
      { id: 'bremsen', label: 'Ball flach halten', hint: 'keine Unruhe, der Spieler ist etwas enttäuscht', outcomes: [
        { text: '„Erst mal den Job im Verein machen.“ Er nickt – etwas zerknirscht.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: 3 }] },
      ] },
    ],
    fallback: 'freuen',
  },
  // ---------- Nachwuchs (S-01b Teil 2; nur mit eigenem U17/U20-Kader, also bei Manager-Vereinen) ----------
  {
    id: 'jugendEltern', image: 'zufall-jugend-eltern', category: 'team', weight: 0.5, cooldown: 26, when: { youthAtLeast: 10 },
    subjects: [{ youth: true, by: { random: 'jugendEltern' } }],
    title: 'Eltern wollen mehr Eiszeit',
    text: 'Die Eltern von {subject} stehen beim Nachwuchsleiter im Büro: Ihr Sohn spiele viel zu wenig, andere würden bevorzugt.',
    options: [
      { id: 'gespraech', label: 'Gespräch mit den Eltern', hint: 'erklären, wie Eiszeit verteilt wird – meist hilft das', outcomes: [
        { if: { roll: 'jugendElternGespraech', below: 0.7 }, text: 'Das Gespräch hilft: Die Eltern verstehen den Plan, {subjectFirst} legt sich im Training noch mehr ins Zeug.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 4 }] },
        { text: 'Die Eltern gehen unzufrieden – {subjectFirst} wirkt im Training verunsichert.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: -3 }] },
      ] },
      { id: 'eiszeit', label: 'Mehr Eiszeit zusagen', hint: 'der Junge freut sich – dass Eltern mitreden, spricht sich herum', outcomes: [
        { text: '{subjectFirst} bekommt mehr Eiszeit und blüht auf. In der Elternschaft wird über Bevorzugung getuschelt.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: 8 }, { kind: 'academyRep', amount: -0.2 }] },
      ] },
      { id: 'hart', label: 'Sportliche Entscheidung bleibt', hint: 'klare Linie – die Familie könnte ihn abmelden', outcomes: [
        { if: { roll: 'jugendElternHart', below: 0.25 }, text: 'Die Familie zieht Konsequenzen: {subject} wechselt den Sport und hört bei uns auf.', tone: 'bad', effects: [{ kind: 'leaveYouth' }] },
        { text: 'Die Linie steht. {subjectFirst} ist enttäuscht, bleibt aber dabei.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: -6 }, { kind: 'academyRep', amount: 0.1 }] },
      ] },
    ],
    fallback: 'gespraech',
  },
  {
    id: 'jugendSchule', image: 'zufall-jugend-schule', category: 'team', weight: 0.5, cooldown: 26, when: { youthAtLeast: 10, months: [1, 2, 3, 4, 10, 11] },
    subjects: [{ youth: true, anyOf: [{ ageAtLeast: 17 }], by: { random: 'jugendSchule' } }],
    title: 'Abitur oder Training?',
    text: '{subject} steckt mitten in den Prüfungen. Die Schule fordert, dass er Trainingseinheiten auslässt – er selbst will beides.',
    options: [
      { id: 'schule', label: 'Schule geht vor', hint: 'der Abschluss ist sicher, im Training fehlt er', outcomes: [
        { text: '{subjectFirst} lernt, statt zu trainieren. Die Familie ist dankbar, sportlich verliert er ein paar Wochen.', tone: 'mixed', effects: [{ kind: 'potential', target: 'subject', amount: -2 }, { kind: 'morale', target: 'subject', amount: 3 }] },
      ] },
      { id: 'training', label: 'Training geht vor', hint: 'sportlich ein Gewinn – Ärger mit Schule und Eltern möglich', outcomes: [
        { if: { roll: 'jugendSchuleTraining', below: 0.35 }, text: 'Die Noten rutschen ab, zu Hause gibt es Streit. {subjectFirst} ist im Training mit dem Kopf woanders.', tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -6 }] },
        { text: '{subjectFirst} zieht beides durch und macht im Training einen Sprung.', tone: 'good', effects: [{ kind: 'potential', target: 'subject', amount: 2 }] },
      ] },
      { id: 'nachhilfe', label: 'Nachhilfe bezahlen', hint: 'kostet etwas, dafür klappt beides', outcomes: [
        { text: 'Mit Nachhilfe schafft {subjectFirst} die Prüfungen und verpasst kaum Training.', tone: 'good', effects: [{ kind: 'money', amount: -3000, cat: 'youth' }, { kind: 'morale', target: 'subject', amount: 3 }] },
      ] },
    ],
    fallback: 'nachhilfe',
  },
  {
    id: 'jugendSichtung', image: 'zufall-jugend-sichtung', category: 'team', weight: 0.5, cooldown: 30, when: { youthAtLeast: 10 },
    title: 'Offener Sichtungstag',
    text: 'Der Nachwuchsleiter möchte einen offenen Sichtungstag für Kinder aus der Region veranstalten. Wie groß soll er werden?',
    options: [
      { id: 'gross', label: 'Groß aufziehen', hint: 'mit Profis zum Anfassen – teuer, aber es spricht sich herum', outcomes: [
        { text: 'Hunderte Kinder auf dem Eis, Profis verteilen Autogramme. Die Akademie ist Stadtgespräch.', tone: 'good', effects: [{ kind: 'money', amount: -8000, cat: 'youth' }, { kind: 'academyRep', amount: 0.6 }, { kind: 'fans', amount: 2 }] },
      ] },
      { id: 'klein', label: 'Kleiner Rahmen', hint: 'günstig, solide Wirkung', outcomes: [
        { text: 'Ein gelungener Nachmittag – ein paar Talente bleiben hängen.', tone: 'good', effects: [{ kind: 'money', amount: -2000, cat: 'youth' }, { kind: 'academyRep', amount: 0.2 }] },
      ] },
      { id: 'absagen', label: 'Diesmal nicht', hint: 'kostet nichts', outcomes: [
        { text: 'Der Sichtungstag fällt aus. Der Nachwuchsleiter nimmt es sportlich.', tone: 'neutral', effects: [] },
      ] },
    ],
    fallback: 'klein',
  },
  {
    id: 'jugendTurnier', image: 'zufall-jugend-turnier', category: 'fans', weight: 0.5, cooldown: 40, when: { youthAtLeast: 10, months: [11, 12, 1, 2, 3] },
    title: 'Jugendturnier ausrichten?',
    text: 'Der Landesverband sucht einen Ausrichter für ein großes Jugendturnier. Zwölf Teams, ein ganzes Wochenende in unserer Halle.',
    options: [
      { id: 'ausrichten', label: 'Ausrichten', hint: 'teuer, aber Werbung für Verein und Akademie', outcomes: [
        { text: 'Ein volles Haus, strahlende Kinder, lobende Worte vom Verband. Die Akademie gewinnt an Ansehen.', tone: 'good', effects: [{ kind: 'money', amount: -15000, cat: 'youth' }, { kind: 'academyRep', amount: 0.8 }, { kind: 'fans', amount: 2 }, { kind: 'sponsors', amount: 1 }] },
      ] },
      { id: 'sponsor', label: 'Nur mit Sponsor', hint: 'ein Partner soll die Kosten tragen – klappt nicht immer', outcomes: [
        { if: { roll: 'jugendTurnierSponsor', below: 0.5 }, text: 'Ein regionaler Partner übernimmt die Kosten – das Turnier wird ein Erfolg.', tone: 'good', effects: [{ kind: 'money', amount: -3000, cat: 'youth' }, { kind: 'academyRep', amount: 0.5 }, { kind: 'sponsors', amount: 2 }] },
        { text: 'Der Sponsor springt kurzfristig ab – der Verein zahlt fast alles selbst.', tone: 'mixed', effects: [{ kind: 'money', amount: -12000, cat: 'youth' }, { kind: 'academyRep', amount: 0.6 }] },
      ] },
      { id: 'nein', label: 'Absagen', hint: 'kein Aufwand', outcomes: [
        { text: 'Ein anderer Verein richtet das Turnier aus.', tone: 'neutral', effects: [] },
      ] },
    ],
    fallback: 'nein',
  },
  {
    id: 'jugendSponsor', image: 'zufall-jugend-foerderer', category: 'economy', weight: 0.5, cooldown: 40, when: { youthAtLeast: 10 },
    title: 'Ein Förderer für den Nachwuchs',
    text: 'Ein Unternehmen aus der Stadt will den Nachwuchs fördern – mit Geld für die Akademie und dem eigenen Logo auf den Jugendtrikots.',
    options: [
      { id: 'annehmen', label: 'Annehmen', hint: 'sicheres Geld für die Jugend', outcomes: [
        { text: 'Handschlag – das Logo prangt ab sofort auf den Trikots der U17 und U20.', tone: 'good', effects: [{ kind: 'money', amount: 15000, cat: 'sponsors' }, { kind: 'sponsors', amount: 1 }] },
      ] },
      { id: 'verhandeln', label: 'Mehr herausholen', hint: 'mehr Geld möglich – oder der Förderer zieht zurück', outcomes: [
        { if: { roll: 'jugendSponsorVerhandeln', below: 0.5 }, text: 'Hart verhandelt: Der Förderer legt noch etwas drauf.', tone: 'good', effects: [{ kind: 'money', amount: 25000, cat: 'sponsors' }] },
        { text: 'Zu hoch gepokert – der Förderer sucht sich einen anderen Verein.', tone: 'bad', effects: [{ kind: 'sponsors', amount: -1 }] },
      ] },
      { id: 'ablehnen', label: 'Ablehnen', hint: 'Jugendtrikots bleiben werbefrei', outcomes: [
        { text: 'Die Jugendtrikots bleiben ohne Werbung – die Fans finden das sympathisch.', tone: 'neutral', effects: [{ kind: 'fans', amount: 1 }] },
      ] },
    ],
    fallback: 'annehmen',
  },
  {
    id: 'jugendHeimweh', image: 'zufall-jugend-heimweh', category: 'team', weight: 0.5, cooldown: 26, when: { youthAtLeast: 10, housing: ['smallBoarding', 'largeBoarding'] },
    subjects: [{ youth: true, by: { random: 'jugendHeimweh' } }],
    title: 'Heimweh im Internat',
    text: '{subject} wohnt im Internat und vermisst seine Familie. Die Betreuer merken, dass er sich zurückzieht.',
    options: [
      { id: 'heimfahrt', label: 'Heimfahrten bezahlen', hint: 'ein Wochenende im Monat zu Hause', outcomes: [
        { text: 'Die Wochenenden zu Hause tun ihm gut – {subjectFirst} lacht wieder.', tone: 'good', effects: [{ kind: 'money', amount: -2000, cat: 'youth' }, { kind: 'morale', target: 'subject', amount: 6 }] },
      ] },
      { id: 'pate', label: 'Einen Profi als Paten', hint: 'ein erfahrener Spieler kümmert sich um ihn', outcomes: [
        { text: 'Ein Profi nimmt {subjectFirst} unter seine Fittiche – er lernt dabei mehr als gedacht.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 4 }, { kind: 'potential', target: 'subject', amount: 1 }] },
      ] },
      { id: 'durchhalten', label: 'Da muss er durch', hint: 'kostet nichts – er könnte aufgeben', outcomes: [
        { if: { roll: 'jugendHeimwehDurch', below: 0.3 }, text: '{subject} packt seine Sachen und geht zurück nach Hause.', tone: 'bad', effects: [{ kind: 'leaveYouth' }] },
        { text: '{subjectFirst} beißt sich durch, ist aber noch nicht wieder der Alte.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: -4 }] },
      ] },
    ],
    fallback: 'heimfahrt',
  },
  {
    id: 'jugendEis', image: 'zufall-jugend-eiszeit', category: 'team', weight: 0.5, cooldown: 30, when: { youthAtLeast: 10, rinksAtMost: 1, months: [10, 11, 12, 1, 2] },
    title: 'Eiszeiten werden knapp',
    text: 'Die einzige Eisfläche ist dicht belegt. Der Nachwuchsleiter klagt: Die Jugend bekommt zu wenig Trainingszeit.',
    options: [
      { id: 'profis', label: 'Profis geben Zeit ab', hint: 'gut für die Jugend, die Profis murren', outcomes: [
        { text: 'Die Profis trainieren kürzer, die Jugend bekommt mehr Eis. In der Kabine wird gemurrt.', tone: 'mixed', effects: [{ kind: 'morale', target: 'team', amount: -1.5 }, { kind: 'academyRep', amount: 0.3 }] },
      ] },
      { id: 'frueh', label: 'Jugend trainiert um sechs Uhr', hint: 'kostet nichts, Eltern und Kinder stöhnen', outcomes: [
        { text: 'Training im Morgengrauen – die Eltern sind wenig begeistert.', tone: 'mixed', effects: [{ kind: 'academyRep', amount: -0.3 }] },
      ] },
      { id: 'mieten', label: 'Eis in der Nachbarstadt mieten', hint: 'kostet, löst das Problem', outcomes: [
        { text: 'Zwei Abende pro Woche fährt die Jugend in die Nachbarhalle. Problem gelöst.', tone: 'good', effects: [{ kind: 'money', amount: -6000, cat: 'youth' }] },
      ] },
    ],
    fallback: 'frueh',
  },
  {
    id: 'jugendPresse', image: 'zufall-jugend-presse', category: 'fans', weight: 0.5, cooldown: 30, when: { youthAtLeast: 10 },
    subjects: [{ youth: true, anyOf: [{ starsAtLeast: 4 }], by: 'best' }],
    title: 'Porträt in der Lokalzeitung',
    text: 'Die Lokalzeitung will eine große Geschichte über {subject} bringen: „Das nächste Riesentalent der Stadt?“',
    options: [
      { id: 'ja', label: 'Zusagen', hint: 'gut für die Fans – manchem Talent steigt es zu Kopf', outcomes: [
        { if: { roll: 'jugendPresseKopf', below: 0.25 }, text: 'Die Geschichte kommt groß raus – und {subjectFirst} hebt ein wenig ab. Im Training fehlt der Biss.', tone: 'mixed', effects: [{ kind: 'fans', amount: 1.5 }, { kind: 'potential', target: 'subject', amount: -1 }] },
        { text: 'Die Geschichte kommt groß raus, die Fans freuen sich auf ihr Eigengewächs. {subjectFirst} ist stolz.', tone: 'good', effects: [{ kind: 'fans', amount: 1.5 }, { kind: 'morale', target: 'subject', amount: 5 }] },
      ] },
      { id: 'nein', label: 'Lieber abschirmen', hint: 'Ruhe für die Entwicklung', outcomes: [
        { text: 'Der Verein schirmt {subjectFirst} ab – er soll sich in Ruhe entwickeln.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: -1 }] },
      ] },
    ],
    fallback: 'ja',
  },
  {
    id: 'jugendExProfi', image: 'zufall-jugend-exprofi', category: 'team', weight: 0.5, cooldown: 40, when: { youthAtLeast: 10 },
    title: 'Ehemaliger Profi will helfen',
    text: 'Ein früherer Spieler des Vereins ist zurück in der Stadt und bietet an, ehrenamtlich als Übungsleiter im Nachwuchs mitzuhelfen.',
    options: [
      { id: 'ja', label: 'Gern', hint: 'ein Übungsleiter mehr, die Kinder lieben ihn', outcomes: [
        { text: 'Der Ex-Profi steht ab sofort zweimal pro Woche auf dem Eis – die Kinder sind begeistert.', tone: 'good', effects: [{ kind: 'helpers', amount: 1 }, { kind: 'academyRep', amount: 0.3 }] },
      ] },
      { id: 'nein', label: 'Danke, wir sind gut aufgestellt', hint: 'kein Aufwand', outcomes: [
        { text: 'Er nimmt es gelassen und kommt weiter als Zuschauer zu den Spielen.', tone: 'neutral', effects: [] },
      ] },
    ],
    fallback: 'ja',
  },
  {
    id: 'urlaubOhneTraining', category: 'team', source: 'neutral', only: 'p25', weight: 1, cooldown: 30,
    when: { months: [1] },
    subjects: [{ psyche: { key: 'professionalism', high: false }, by: { weighted: 'urlaub' } }],
    title: 'Aus der Pause zurück',
    text: '{subject} kommt aus den freien Tagen über die Feiertage zurück – und sieht nicht aus, als hätte er in der Zeit viel getan.',
    options: [
      { id: 'extra', label: 'Zusatzschichten ansetzen', hint: 'holt den Rückstand auf, der Spieler ist wenig begeistert', outcomes: [
        { text: 'Eine Woche lang ist er der Erste auf dem Rad. Der Rückstand schmilzt, die Laune auch.', tone: 'mixed', effects: [{ kind: 'conditioning', target: 'subject', amount: -1 }, { kind: 'fitness', target: 'subject', amount: -3 }, { kind: 'morale', target: 'subject', amount: -3 }] },
      ] },
      { id: 'laufen', label: 'Laufen lassen', hint: 'kein Ärger, der Rückstand bleibt', outcomes: [
        { text: 'Im normalen Training kommt er nur langsam wieder heran.', tone: 'bad', effects: [{ kind: 'conditioning', target: 'subject', amount: -4 }] },
      ] },
    ],
    fallback: 'laufen',
  },
  {
    id: 'extraschichtKraftraum', category: 'team', source: 'neutral', only: 'p25', weight: 1, cooldown: 20,
    subjects: [{ psyche: { key: 'ambition', high: true }, by: { weighted: 'extraschicht' } }],
    title: 'Extraschicht im Kraftraum',
    text: '{subject} fragt, ob er nach dem Training regelmäßig mit dem Athletiktrainer weiterarbeiten darf.',
    options: [
      { id: 'ja', label: 'Erlauben', hint: 'mehr Kondition, kostet erst einmal Frische', outcomes: [
        { text: 'Zwei Wochen lang brennt abends noch Licht im Kraftraum. Man sieht es ihm an – im Guten wie im Müden.', tone: 'good', effects: [{ kind: 'conditioning', target: 'subject', amount: 3 }, { kind: 'fitness', target: 'subject', amount: -3 }, { kind: 'morale', target: 'subject', amount: 2 }] },
      ] },
      { id: 'nein', label: 'Bremsen: Erholung geht vor', hint: 'er bleibt frisch, ist aber enttäuscht', outcomes: [
        { text: 'Er nickt, aber man merkt: Er hätte gern mehr gemacht.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: -2 }] },
      ] },
    ],
    fallback: 'ja',
  },
];
