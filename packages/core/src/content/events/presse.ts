/**
 * P-12 b5c Pressekonferenz während der Saison (Matthias 14.12.2026, Katalog `docs/p12-eventkatalog.md` Abschnitt „Pressekonferenz“):
 * Fragen nach der Lage, Auslöser `press` (nie gezogen), gewählt über `effects/press.ts` nach Vorrang. Antworten können nach hinten losgehen –
 * immer mit Ursache. Neigung je Antwort = Wahl des Co-Trainers, wenn du nicht antwortest. Zahlen sind Startwerte.
 */
import type { RandomSpec } from '../../effects/eventFormat.ts';

const PK = { category: 'fans', weight: 1, only: 'p12', trigger: 'press', source: 'lead', direction: 'open', display: 'noteFeed', public: true } as const;

export const PRESSE_SPEC: RandomSpec[] = [
  { ...PK, id: 'pkTrainer', priority: 5, when: { any: [{ boardBelow: 40 }, { losingStreakAtLeast: 4 }] },
    title: 'Pressekonferenz', text: '„Ist der Trainer noch der Richtige?“',
    options: [
      { id: 'rueckendeckung', label: 'Volle Rückendeckung', hint: 'die Kabine schätzt es – ein ungeduldiger Vorstand nicht', lean: { agreeableness: 1 }, outcomes: [
        { if: { envAbove: 1.05, boardBelow: 35 }, text: 'Volle Rückendeckung – der Vorstand liest es als Trotz.', tone: 'mixed', effects: [{ kind: 'relation', between: 'teamCoach', amount: 1.5 }, { kind: 'board', amount: -3 }] },
        { text: 'Klare Rückendeckung für den Trainer. Die Mannschaft nimmt es wahr.', tone: 'good', effects: [{ kind: 'relation', between: 'teamCoach', amount: 2 }] },
      ] },
      { id: 'saison', label: '„Wir bewerten alles nach der Saison“', hint: 'neutral – die Gerüchte bleiben', lean: { composure: 1 }, outcomes: [
        { text: 'Ausweichend. Die Spekulationen gehen weiter.', tone: 'neutral', effects: [{ kind: 'morale', target: 'team', amount: -0.5 }] },
      ] },
      { id: 'hinterfragen', label: '„Jeder muss sich hinterfragen“', hint: 'der Vorstand hört Handeln – Trainer und Kabine sind verunsichert', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: 'Das kommt beim Vorstand gut an – in der Kabine fragt man sich, was das heißt.', tone: 'mixed', effects: [{ kind: 'board', amount: 3 }, { kind: 'morale', target: 'team', amount: -2, react: { key: 'composure', k: -1 } }, { kind: 'relation', between: 'teamCoach', amount: -1 }] },
      ] },
    ], fallback: 'saison' },
  { ...PK, id: 'pkPleiten', priority: 4, when: { losingStreakAtLeast: 3 },
    title: 'Pressekonferenz', text: '„Wie erklären Sie die {losingStreak}. Pleite in Folge?“',
    options: [
      { id: 'schuetzen', label: '„Die Schuld liegt bei mir“', hint: 'schützt die Mannschaft – du stehst im Feuer', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Der Trainer nimmt alles auf sich. Die Spieler rechnen es ihm hoch an.', tone: 'mixed', effects: [{ kind: 'relation', between: 'teamCoach', amount: 2 }, { kind: 'morale', target: 'team', amount: 2, react: { key: 'composure', k: -1 } }, { kind: 'board', amount: -1 }, { kind: 'fans', amount: -1 }] },
      ] },
      { id: 'pech', label: 'Pech und Schiedsrichter', hint: 'die Fans hören es gern – der Vorstand nicht, Wiederholung wird belächelt', lean: { selfControl: -1 }, outcomes: [
        { if: { recentAnswer: { id: 'pkPleiten', option: 'pech', weeks: 8 } }, text: 'Schon wieder die Schiedsrichter? Im Netz wird gespottet.', tone: 'bad', effects: [{ kind: 'fans', amount: -2 }, { kind: 'board', amount: -2 }] },
        { text: 'Die Fans nicken – der Vorstand runzelt die Stirn.', tone: 'mixed', effects: [{ kind: 'fans', amount: 1 }, { kind: 'board', amount: -2 }] },
      ] },
      { id: 'klartext', label: 'Klartext: „Einige müssen mehr bringen“', hint: 'Ehrgeizige ziehen an – Nervenschwache und Egos rücken ab', lean: { dominance: 1, agreeableness: -1 }, outcomes: [
        { text: 'Deutliche Worte. Die Ehrgeizigen ziehen an, andere fühlen sich an den Pranger gestellt.', tone: 'mixed', effects: [{ kind: 'board', amount: 2 }, { kind: 'morale', target: 'team', amount: -1, react: { key: 'ego', k: 1 } }, { kind: 'morale', target: 'team', amount: 2, react: { key: 'ambition', k: 1 } }, { kind: 'relation', between: 'teamCoach', amount: -1 }] },
      ] },
    ], fallback: 'schuetzen' },
  { ...PK, id: 'pkKabine', priority: 6, when: { recentLeak: 3 },
    title: 'Pressekonferenz', text: '„Stimmt es, dass es in der Kabine knallt?“',
    options: [
      { id: 'zugeben', label: 'Offen zugeben, Lösung ankündigen', hint: 'glaubwürdig – die Fans hören es nicht gern', lean: { professionalism: 1 }, outcomes: [
        { text: 'Offene Worte: Ja, es gibt Reibung – und man arbeitet daran. Das wirkt glaubwürdig.', tone: 'mixed', effects: [{ kind: 'board', amount: 2 }, { kind: 'fans', amount: -1 }] },
      ] },
      { id: 'leugnen', label: 'Leugnen', hint: 'geht nur gut, wenn wenig bekannt ist', lean: { professionalism: -1, dominance: 1 }, outcomes: [
        { if: { roll: 'leugnen', below: 0.3 }, text: 'Dementi. Die Sache verläuft im Sande.', tone: 'neutral', effects: [] },
        { text: 'Das Dementi hält keinen Tag – die Glaubwürdigkeit ist angekratzt.', tone: 'bad', effects: [{ kind: 'board', amount: -4 }, { kind: 'fans', amount: -3 }] },
      ] },
      { id: 'kommentar', label: '„Kein Kommentar“', hint: 'nichts gewonnen, nichts verloren – die Gerüchte bleiben', lean: { composure: 1 }, outcomes: [
        { text: '„Kein Kommentar.“ Die Gerüchte halten sich.', tone: 'neutral', effects: [{ kind: 'fans', amount: -0.5 }] },
      ] },
    ], fallback: 'kommentar' },
  { ...PK, id: 'pkZiel', priority: 3, when: { behindGoal: true },
    title: 'Pressekonferenz', text: '„Ist das Saisonziel noch zu halten?“',
    options: [
      { id: 'angriff', label: '„Ja, wir greifen an“', hint: 'Zusage: Siege in den nächsten Wochen – sonst doppelt', lean: { ambition: 1 }, outcomes: [
        { if: { pledge: 'kept' }, text: 'Angekündigt, geliefert. Der Trainer hat Wort gehalten.', tone: 'good', effects: [{ kind: 'board', amount: 3 }, { kind: 'fans', amount: 2 }] },
        { if: { pledge: 'broken' }, text: 'Die angekündigte Aufholjagd blieb aus.', tone: 'bad', effects: [{ kind: 'board', amount: -5 }, { kind: 'fans', amount: -3 }] },
        { text: 'Kampfansage: vier Siege aus den nächsten Spielen.', tone: 'mixed', effects: [{ kind: 'fans', amount: 2 }, { kind: 'pledge', pledge: 'wins', target: 4, days: 28 }] },
      ] },
      { id: 'realismus', label: 'Realismus: Ziel anpassen', hint: 'nimmt Druck von der Mannschaft – der Vorstand ist enttäuscht', lean: { composure: 1, ambition: -1 }, outcomes: [
        { text: 'Ehrliche Worte. Die Mannschaft atmet durch, der Vorstand nicht.', tone: 'mixed', effects: [{ kind: 'board', amount: -3 }, { kind: 'morale', target: 'team', amount: 2, react: { key: 'composure', k: -1 } }] },
      ] },
      { id: 'ausweichen', label: 'Ausweichen', hint: 'kostet ein wenig Rückhalt bei den Fans', lean: { dominance: -1 }, outcomes: [
        { text: 'Eine Antwort ohne Inhalt. Die Fans merken es.', tone: 'neutral', effects: [{ kind: 'fans', amount: -1 }] },
      ] },
    ], fallback: 'realismus' },
  { ...PK, id: 'pkFavorit', priority: 3, when: { any: [{ winStreakAtLeast: 4 }, { placeAtMost: 2 }] },
    title: 'Pressekonferenz', text: '„Sind Sie jetzt Titelfavorit?“',
    options: [
      { id: 'ja', label: '„Ja!“', hint: 'Euphorie – aber eine Zusage, und Bequeme werden satt', lean: { ambition: 1, ego: 1 }, outcomes: [
        { if: { pledge: 'kept' }, text: 'Favorit – und so gespielt.', tone: 'good', effects: [{ kind: 'fans', amount: 2 }] },
        { if: { pledge: 'broken' }, text: 'Großes Wort, kleine Taten: Die Favoritenrolle war zu groß.', tone: 'bad', effects: [{ kind: 'fans', amount: -4 }, { kind: 'board', amount: -3 }] },
        { text: 'Die Stadt feiert die Kampfansage.', tone: 'good', effects: [{ kind: 'fans', amount: 3 }, { kind: 'pledge', pledge: 'wins', target: 5, days: 35 }] },
      ] },
      { id: 'demut', label: 'Demut: von Spiel zu Spiel', hint: 'hält die Mannschaft hungrig', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Bescheiden – die Kabine bleibt hungrig.', tone: 'good', effects: [{ kind: 'morale', target: 'team', amount: 1, react: { key: 'ambition', k: 1 } }] },
      ] },
      { id: 'luft', label: '„Wir haben noch viel Luft“', hint: 'Ehrgeizige und Fans freuen sich', lean: { ambition: 1 }, outcomes: [
        { text: 'Selbstbewusst, aber ohne Versprechen.', tone: 'good', effects: [{ kind: 'fans', amount: 1 }, { kind: 'morale', target: 'team', amount: 1.5, react: { key: 'ambition', k: 1 } }] },
      ] },
    ], fallback: 'demut' },
  { ...PK, id: 'pkStar', priority: 3,
    subjects: [{ anyOf: [{ overallAbove: 110, bondBelow: 40 }], by: { random: 'star' } }],
    title: 'Pressekonferenz', text: '„Bleibt {subject} trotz der Angebote?“',
    options: [
      { id: 'garantie', label: 'Garantie: „Er bleibt“', hint: 'die Fans sind beruhigt – geht er doch, doppelt teuer', lean: { dominance: 1 }, outcomes: [
        { text: 'Eine Garantie, die man halten muss.', tone: 'mixed', effects: [{ kind: 'fans', amount: 2 }, { kind: 'bond', target: 'subject', amount: -2 }] },
      ] },
      { id: 'vertrag', label: '„Er hat Vertrag“', hint: 'nüchtern – er fühlt sich festgehalten', lean: { professionalism: 1 }, outcomes: [
        { text: 'Er hat Vertrag. Punkt. {subject} hört es nicht gern.', tone: 'neutral', effects: [{ kind: 'bond', target: 'subject', amount: -3 }] },
      ] },
      { id: 'preis', label: '„Jeder hat seinen Preis“', hint: 'ehrlich – die Fans sind sauer, er wird unruhig', lean: { agreeableness: -1 }, outcomes: [
        { text: 'Die Fans sind entsetzt, {subject} wird unruhig.', tone: 'bad', effects: [{ kind: 'fans', amount: -3 }, { kind: 'bond', target: 'subject', amount: -6 }] },
      ] },
    ], fallback: 'vertrag' },
  { ...PK, id: 'pkKritik', priority: 5,
    subjects: [{ fromRecent: { ids: ['zugDiva', 'lageFauxpas'], weeks: 2 }, by: { random: 'kritik' } }],
    title: 'Pressekonferenz', text: '„{subject} hat Sie öffentlich kritisiert – Ihre Antwort?“',
    options: [
      { id: 'intern', label: 'Intern klären', hint: 'Ruhe – die Fans hätten gern mehr gehört', lean: { composure: 1, agreeableness: 1 }, outcomes: [
        { text: 'Das klären wir intern.', tone: 'neutral', effects: [{ kind: 'fans', amount: -1 }] },
      ] },
      { id: 'zurueck', label: 'Zurückschlagen', hint: 'der Vorstand sieht Führung – er rückt deutlich ab', lean: { dominance: 1, selfControl: -1 }, outcomes: [
        { text: 'Der Trainer kontert scharf. {subject} ist bedient.', tone: 'mixed', effects: [{ kind: 'board', amount: 2 }, { kind: 'relation', between: 'subjectCoach', amount: -12 }] },
      ] },
      { id: 'verstaendnis', label: 'Verständnis zeigen', hint: 'er beruhigt sich – andere testen Grenzen', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Verständnis für den Frust. {subject} entspannt sich, andere Egos nehmen das zur Kenntnis.', tone: 'mixed', effects: [{ kind: 'relation', between: 'subjectCoach', amount: 5 }, { kind: 'morale', target: 'others', amount: -0.5, traits: { egoist: 3, diva: 3 } }] },
      ] },
    ], fallback: 'intern' },
  { ...PK, id: 'pkMedienliebling', priority: 3,
    subjects: [{ anyOf: [{ trait: 'medienliebling', benchOrFourthLine: true }], by: { random: 'ml' } }],
    title: 'Pressekonferenz', text: '„Warum spielt {subject} nicht?“',
    options: [
      { id: 'leistung', label: 'Leistung entscheidet', hint: 'Profis nicken – Fans und er nicht', lean: { professionalism: 1 }, outcomes: [
        { text: 'Leistung entscheidet. Punkt.', tone: 'mixed', effects: [{ kind: 'fans', amount: -1 }, { kind: 'morale', target: 'subject', amount: -3 }] },
      ] },
      { id: 'bald', label: '„Er kommt bald zurück“', hint: 'Versprechen auf Eiszeit', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Ein Versprechen vor laufenden Kameras.', tone: 'mixed', effects: [{ kind: 'promise' }, { kind: 'fans', amount: 1 }, { kind: 'morale', target: 'subject', amount: 3 }] },
      ] },
      { id: 'taktik', label: 'Taktische Gründe', hint: 'neutral – bei Wiederholung belächelt', lean: { composure: 1 }, outcomes: [
        { if: { recentAnswer: { id: 'pkMedienliebling', option: 'taktik', weeks: 8 } }, text: 'Schon wieder „taktische Gründe“? Die Presse lacht.', tone: 'bad', effects: [{ kind: 'fans', amount: -2 }] },
        { text: 'Taktische Gründe. Die Presse notiert es.', tone: 'neutral', effects: [] },
      ] },
    ], fallback: 'taktik' },
  { ...PK, id: 'pkPraemie', priority: 3, when: { recentEvent: { ids: ['lageAnsprueche', 'praemiePlayoffs'], weeks: 3 } },
    title: 'Pressekonferenz', text: '„Was sagen Sie zur Forderung nach Prämien?“',
    options: [
      { id: 'belohnt', label: 'Erfolg wird belohnt', hint: 'die Kabine hört es gern – der Vorstand weniger', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Erfolg soll sich lohnen. Die Kabine nickt, der Vorstand rechnet.', tone: 'mixed', effects: [{ kind: 'morale', target: 'team', amount: 1.5 }, { kind: 'board', amount: -1 }] },
      ] },
      { id: 'liefern', label: 'Erst liefern, dann reden', hint: 'der Vorstand ist zufrieden – Egos rücken ab', lean: { dominance: 1 }, outcomes: [
        { text: 'Erst Leistung, dann Geld. Die Egos in der Kabine verziehen das Gesicht.', tone: 'mixed', effects: [{ kind: 'board', amount: 2 }, { kind: 'morale', target: 'team', amount: -1.5, react: { key: 'ego', k: 1 } }] },
      ] },
    ], fallback: 'liefern' },
  { ...PK, id: 'pkFinanzen', priority: 4, when: { stageAtLeast: 1 },
    title: 'Pressekonferenz', text: '„Wie steht es um die Finanzen?“',
    options: [
      { id: 'offen', label: 'Offen und ruhig', hint: 'Vorstand und Sponsoren schätzen Ehrlichkeit', lean: { professionalism: 1, composure: 1 }, outcomes: [
        { text: 'Sachlich und offen. Das beruhigt.', tone: 'good', effects: [{ kind: 'board', amount: 2 }, { kind: 'sponsors', amount: 1 }] },
      ] },
      { id: 'griff', label: '„Alles im Griff“', hint: 'kurz Ruhe – wird es schlimmer, doppelt teuer', lean: { composure: 1, professionalism: -1 }, outcomes: [
        { if: { stageAtLeast: 2 }, text: '„Alles im Griff“ – das glaubt niemand mehr.', tone: 'bad', effects: [{ kind: 'board', amount: -4 }] },
        { text: 'Alles im Griff, sagt der Trainer.', tone: 'neutral', effects: [{ kind: 'board', amount: 1 }] },
      ] },
      { id: 'aussen', label: '„Wir brauchen Geld von außen“', hint: 'setzt Mäzen und Sponsoren unter Druck', lean: { dominance: 1 }, outcomes: [
        { text: 'Ein Hilferuf in die Öffentlichkeit. Mäzen und Sponsoren fühlen sich vorgeführt.', tone: 'bad', effects: [{ kind: 'backer', amount: -6 }, { kind: 'sponsors', amount: -2 }] },
      ] },
    ], fallback: 'offen' },
  { ...PK, id: 'pkFans', priority: 4, when: { fansBelow: 35 },
    title: 'Pressekonferenz', text: '„Was sagen Sie zur Stimmung der Fans?“',
    options: [
      { id: 'verstaendnis', label: '„Wir hören euch“', hint: 'die Fans sind versöhnt – die Mannschaft fühlt sich allein', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Verständnis für die Fans. In der Kabine fragt man sich, wer zur Mannschaft steht.', tone: 'mixed', effects: [{ kind: 'fans', amount: 3 }, { kind: 'morale', target: 'team', amount: -1 }] },
      ] },
      { id: 'brauchen', label: '„Wir brauchen euch jetzt“', hint: 'wirkt bei treuen Fans', lean: { sociability: 1 }, outcomes: [
        { if: { fansAbove: 25 }, text: 'Ein Aufruf, der ankommt.', tone: 'good', effects: [{ kind: 'fans', amount: 3 }] },
        { text: 'Der Aufruf verhallt.', tone: 'neutral', effects: [] },
      ] },
      { id: 'kritik', label: 'Kritik an den Fans', hint: 'die Kabine fühlt sich verteidigt – die Fans sind empört', lean: { selfControl: -1, dominance: 1 }, outcomes: [
        { text: 'Der Trainer kritisiert die Pfiffe. Die Kabine steht hinter ihm, die Kurve nicht.', tone: 'mixed', effects: [{ kind: 'fans', amount: -5 }, { kind: 'relation', between: 'teamCoach', amount: 1.5 }] },
      ] },
    ], fallback: 'brauchen' },
  { ...PK, id: 'pkDerby', priority: 4, when: { derbyWeek: true },
    title: 'Pressekonferenz', text: '„Derby am Wochenende – Ihre Prognose?“',
    options: [
      { id: 'kampf', label: 'Kampfansage', hint: 'die Fans brennen – eine Niederlage wird zum Spott', lean: { ambition: 1, ego: 1 }, outcomes: [
        { text: 'Kampfansage vor dem Derby. Die Stadt brennt.', tone: 'good', effects: [{ kind: 'fans', amount: 3 }, { kind: 'pledge', pledge: 'wins', target: 1, days: 7 }] },
      ] },
      { id: 'respekt', label: 'Respekt vor dem Gegner', hint: 'ruhig', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Respekt vor dem Gegner, Fokus auf das eigene Spiel.', tone: 'neutral', effects: [] },
      ] },
    ], fallback: 'respekt' },
  { ...PK, id: 'pkTalent', priority: 2,
    subjects: [{ anyOf: [{ skater: true, formAbove: 55 }], ageAtMost: 21, by: { random: 'talent' } }],
    title: 'Pressekonferenz', text: '„Ist {subject} reif für mehr Verantwortung?“',
    options: [
      { id: 'mehr', label: '„Ja, er bekommt mehr Eiszeit“', hint: 'Versprechen – ältere Konkurrenten murren', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Mehr Eiszeit für den Jungen – öffentlich zugesagt.', tone: 'mixed', effects: [{ kind: 'promise' }, { kind: 'morale', target: 'subject', amount: 5 }, { kind: 'morale', target: 'others', amount: -0.5, traits: { egoist: 2 } }] },
      ] },
      { id: 'geduld', label: 'Geduld', hint: 'er wartet', lean: { dominance: 1 }, outcomes: [
        { text: 'Geduld. {subject} muss warten.', tone: 'neutral', effects: [{ kind: 'morale', target: 'subject', amount: -1 }] },
      ] },
      { id: 'lob', label: 'Lob ohne Zusage', hint: 'er freut sich – nutzt sich ab', lean: { sociability: 1 }, outcomes: [
        { text: 'Viel Lob für {subject}.', tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 3, wear: true }] },
      ] },
    ], fallback: 'lob' },
  { ...PK, id: 'pkZufrieden', priority: 0,
    title: 'Pressekonferenz', text: '„Wie zufrieden sind Sie mit der Mannschaft?“',
    options: [
      { id: 'lob', label: 'Lob', hint: 'die Kabine freut sich – bei Erfolg werden Bequeme satt', lean: { agreeableness: 1 }, outcomes: [
        { if: { winStreakAtLeast: 4 }, text: 'Großes Lob – ein paar lehnen sich zurück.', tone: 'mixed', effects: [{ kind: 'morale', target: 'team', amount: 1.5 }, { kind: 'form', target: 'team', amount: -1 }] },
        { text: 'Lob für die Mannschaft.', tone: 'good', effects: [{ kind: 'morale', target: 'team', amount: 1.5 }] },
      ] },
      { id: 'mehr', label: '„Es geht mehr“', hint: 'Ehrgeizige ziehen an, Nervenschwache zweifeln', lean: { ambition: 1 }, outcomes: [
        { text: 'Da geht noch mehr, findet der Trainer.', tone: 'mixed', effects: [{ kind: 'morale', target: 'team', amount: 1.5, react: { key: 'ambition', k: 1 } }, { kind: 'morale', target: 'team', amount: -1, react: { key: 'composure', k: -1 } }] },
      ] },
      { id: 'neutral', label: 'Neutral', hint: 'keine Wirkung', lean: { composure: 1 }, outcomes: [
        { text: 'Eine Antwort ohne Schlagzeile.', tone: 'neutral', effects: [] },
      ] },
    ], fallback: 'neutral' },
  { ...PK, id: 'pkKapitaen', priority: 4,
    subjects: [{ fromRecent: { ids: ['kapitaenWechsel'], weeks: 4 }, by: { random: 'kap' } }],
    title: 'Pressekonferenz', text: '„Warum ist jetzt {subject} Kapitän?“',
    options: [
      { id: 'neu', label: 'Rückendeckung für den neuen Kapitän', hint: 'stärkt ihn – der alte hört mit', lean: { dominance: 1 }, outcomes: [
        { text: 'Klare Worte für {subject}. Er wächst daran.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: 3 }, { kind: 'relation', between: 'friendsCoach', amount: -0.5 }] },
      ] },
      { id: 'alt', label: 'Würdigung des alten Kapitäns', hint: 'versöhnt den alten – der neue fühlt sich halb bestätigt', lean: { agreeableness: 1 }, outcomes: [
        { text: 'Viel Lob für den bisherigen Kapitän. {subject} hätte sich mehr erhofft.', tone: 'mixed', effects: [{ kind: 'morale', target: 'subject', amount: -1 }, { kind: 'relation', between: 'teamCoach', amount: 0.5 }] },
      ] },
    ], fallback: 'neu' },
];
