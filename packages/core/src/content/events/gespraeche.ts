/**
 * Saison-Exit-Gespräche (Sommerpause, Kaderplanung): jeder Spieler bringt ein Anliegen (Thema) mit, der Manager wählt eine Antwort.
 * Wirkung: Moral zum Saisonstart (`startMorale`), Faktor auf den Sommer-Entwicklungsschritt (`dev`, 1 = normal) und ggf. Gehalt,
 * Prämie, Versprechen, Vertragsauflösung oder Kosten. Format: core/src/effects/eventFormat.ts (TalkTopicSpec), Anleitung: docs/events-anleitung.md.
 * Welches Thema ein Spieler bekommt, regelt `talkTopic` in exitTalks.ts.
 */
import type { TalkAnswerSpec, TalkTopicSpec } from '../../effects/eventFormat.ts';

/** Antwort „Vertrag auflösen“ – nur bei Verträgen über diese Saison hinaus; Abfindung 25 % eines Jahresgehalts */
const RELEASE: TalkAnswerSpec = {
  id: 'release', label: 'Wenn du gehen willst, legen wir dir keine Steine in den Weg', hint: 'Vertrag endet zum Saisonwechsel, Abfindung 25 % eines Jahresgehalts',
  hiddenIf: { contractEnds: true },
  outcomes: [{ text: '{name} bedankt sich. Sein Vertrag wird zum Saisonwechsel aufgelöst – er sucht sich einen neuen Verein.', tone: 'neutral', startMorale: 0, effects: [{ kind: 'release' }] }],
};

export const GESPRAECHE_SPEC: TalkTopicSpec[] = [
  {
    id: 'future', title: 'Mein Vertrag läuft aus',
    say: [
      { if: { roll: 'say', below: 0.33 }, text: '„Mein Vertrag läuft aus. Ich will wissen, ob ihr mit mir plant – sonst muss ich mich umschauen.“' },
      { if: { roll: 'say', below: 0.66 }, text: '„Mein Berater fragt jeden Tag, ob es bei euch weitergeht. Was soll ich ihm sagen?“' },
      { text: '„Ich wäre gern geblieben. Aber ohne neues Angebot höre ich mich bald woanders um.“' },
    ],
    fallback: 'wait',
    answers: [
      { id: 'extend', label: 'Wir wollen verlängern – lass uns reden', hint: 'Moral +, er wartet auf dein Angebot (Kader › Planer)', outcomes: [
        { text: '{name} ist erleichtert und will zuerst mit euch sprechen. Das Angebot kommt über den Planer.', tone: 'good', startMorale: 5 },
      ] },
      { id: 'wait', label: 'Wir warten noch ab', hint: 'neutral – aber sein Berater hört sich um', outcomes: [
        { if: { roll: 'wait', below: 0.45 }, text: '{name} nickt, aber sein Berater führt schon Gespräche mit anderen Vereinen.', tone: 'mixed', startMorale: -2 },
        { text: '{name} gibt euch noch etwas Zeit.', tone: 'neutral', startMorale: 0 },
      ] },
      { id: 'farewell', label: 'Wir planen ohne dich', hint: 'ehrlich – er geht im Guten', outcomes: [
        { text: '{name} schluckt kurz, bedankt sich dann für die gemeinsame Zeit.', tone: 'neutral', startMorale: { plus: [{ k: -4, of: { trait: 'teamplayer' } }] } },
      ] },
    ],
  },
  {
    // Über der Entwicklungsgrenze der Liga: will höher spielen (Balancing der Ligen, Entscheidung Matthias 29.11.2026)
    id: 'higher', title: 'Ich will höher spielen',
    say: [
      { if: { roll: 'say', below: 0.5 }, text: '„Ich bin zu gut für die {league}. Hier komme ich nicht mehr weiter – ich will in eine höhere Liga.“' },
      { text: '„Ich will mich mit Besseren messen. Die {league} ist mir zu klein geworden.“' },
    ],
    fallback: 'together',
    answers: [
      { id: 'together', label: 'Wir wollen selbst hoch – geh den Weg mit uns', hint: 'Teamplayer bleiben motiviert, andere zieht es weiter weg', outcomes: [
        { if: { roll: 'together', below: { base: 0.3, plus: [{ k: 1, of: 'kenner' }, { k: 0.35, of: { trait: 'teamplayer' } }, { k: 0.15, of: { trait: 'leader' } }] } }, text: '{name} lässt sich überzeugen: „Dann steigen wir eben zusammen auf.“', tone: 'good', startMorale: 4 },
        { text: '{name} glaubt nicht so recht daran. Sein Berater hört sich weiter um.', tone: 'mixed', startMorale: -4 },
      ] },
      { id: 'pay', label: 'Bleib – wir legen beim Gehalt 20 % drauf', hint: 'Moral +, kostet ab sofort; der Wunsch nach einer höheren Liga bleibt', outcomes: [
        { text: '{name} nimmt das Geld gern – sportlich bleibt der Wunsch.', tone: 'mixed', startMorale: 2, effects: [{ kind: 'raise', pct: 0.2 }] },
      ] },
      { ...RELEASE, label: 'Dann geh – wir legen dir keine Steine in den Weg', outcomes: [
        { text: '{name} bedankt sich. Sein Vertrag wird zum Saisonwechsel aufgelöst – er sucht sich einen Verein in einer höheren Liga.', tone: 'good', startMorale: 0, effects: [{ kind: 'release' }] },
      ] },
    ],
  },
  {
    id: 'veteran', title: 'Wie lange noch?',
    say: [
      { if: { roll: 'say', below: 0.5 }, text: '„Ich bin jetzt {age}. Ich will wissen, welche Rolle ich hier noch spiele.“' },
      { text: '„Mit {age} weiß man, dass das Ende näher kommt. Wie sieht der Verein meine Zukunft?“' },
    ],
    fallback: 'leader',
    answers: [
      { id: 'leader', label: 'Du bist unser Leitwolf', hint: 'Moral +, etwas weniger Abbau im Sommer', outcomes: [
        { text: '{name} richtet sich auf – „dann gebe ich im Sommer nochmal alles“.', tone: 'good', startMorale: 5, drive: 1.06 },
      ] },
      { id: 'mentor', label: 'Kümmere dich um die Jungen', hint: 'gut für Mentoren und Teamplayer, Divas fühlen sich abgeschoben', outcomes: [
        { if: { trait: 'diva' }, text: '{name} fühlt sich aufs Abstellgleis geschoben.', tone: 'bad', startMorale: -5 },
        { text: '{name} übernimmt gern die Patenschaft für die Talente.', tone: 'good', startMorale: { base: 2, plus: [{ k: 3, of: [{ trait: 'mentor' }, { trait: 'teamplayer' }] }] } },
      ] },
      { id: 'smaller', label: 'Deine Rolle wird kleiner', hint: 'ehrlich – trifft ihn je nach Charakter', outcomes: [
        { if: { proAbove: 0.7 }, text: '{name} nimmt es professionell: „Ich helfe, wo ich kann.“', tone: 'neutral', startMorale: -2 },
        { text: '{name} ist enttäuscht – das hatte er sich anders vorgestellt.', tone: 'bad', startMorale: { base: -6, times: 'diva' }, drive: 0.95 },
      ] },
    ],
  },
  {
    id: 'icetime', title: 'Ich will mehr spielen',
    say: [
      { if: { position: ['G'] }, text: '„{gp} Spiele sind zu wenig für mich. Ich will die Nummer 1 sein.“' },
      { text: '„{toi} Minuten pro Spiel – das ist nicht, was mir versprochen wurde.“' },
    ],
    fallback: 'earn',
    answers: [
      { id: 'promise', label: 'Versprochen: Du bekommst deine Rolle', hint: 'Moral ++, Versprechen im Vertrag – Bruch kostet später Moral und Glaubwürdigkeit', outcomes: [
        { text: '{name} nimmt dich beim Wort: {promise}.', tone: 'good', startMorale: 8, effects: [{ kind: 'promise' }] },
      ] },
      { id: 'earn', label: 'Zeig es im Sommer – dann spielst du mehr', hint: 'Sommerentwicklung ↑ bei Profis, sonst Frust', outcomes: [
        { if: { roll: 'earn', below: { base: 0.3, plus: [{ k: 1, of: 'kenner' }, { k: 0.6, of: 'pro' }] } }, text: '{name} nimmt die Herausforderung an und hängt sich in den Sommer rein.', tone: 'good', startMorale: 2, drive: 1.12 },
        { text: '{name} hört nur „schon wieder warten“.', tone: 'mixed', startMorale: { base: -3, times: 'diva' }, drive: 1.02 },
      ] },
      { id: 'role', label: 'Deine Rolle bleibt, wie sie ist', hint: 'klar, aber Moral –', outcomes: [
        { if: { roll: 'role', below: 0.35 }, text: '{name} verlässt wortlos den Raum. Sein Berater meldet sich.', tone: 'bad', startMorale: { base: -5, times: 'diva' } },
        { text: '{name} akzeptiert es zähneknirschend.', tone: 'bad', startMorale: { base: -5, times: 'diva' } },
      ] },
      RELEASE,
    ],
  },
  {
    id: 'raise', title: 'Ich will mehr verdienen',
    say: [
      { if: { roll: 'say', below: 0.5 }, text: '„{points} Punkte in {gp} Spielen. Ich finde, das sollte sich auch auf dem Konto zeigen.“' },
      { text: '„Ich habe geliefert – {points} Punkte. Jetzt seid ihr dran.“' },
    ],
    fallback: 'bonus',
    answers: [
      { id: 'raise', label: 'Gehaltserhöhung um 15 %', hint: 'Moral ++, kostet ab sofort', outcomes: [
        { text: '{name} strahlt: „Ihr werdet es nicht bereuen.“', tone: 'good', startMorale: 8, effects: [{ kind: 'raise', pct: 0.15 }] },
      ] },
      { id: 'bonus', label: 'Höhere Punkteprämie statt Gehalt', hint: 'Moral +, kostet nur bei Leistung', outcomes: [
        { text: '{name} ist einverstanden – „dann treffe ich eben noch öfter“.', tone: 'good', startMorale: 4, effects: [{ kind: 'bonus', perPoint: 500 }] },
      ] },
      { id: 'proveit', label: 'Bestätige die Saison erst', hint: 'spart Geld; Profis nutzen den Ansporn', outcomes: [
        { if: { roll: 'prove', below: { plus: [{ k: 1, of: 'kenner' }, { k: 1, of: 'pro' }] } }, text: '{name} will es euch beweisen.', tone: 'mixed', startMorale: -2, drive: 1.06 },
        { text: '{name} fühlt sich nicht wertgeschätzt.', tone: 'bad', startMorale: { base: -5, times: 'diva' } },
      ] },
    ],
  },
  {
    id: 'slump', title: 'Eine schwache Saison',
    say: [
      { if: { position: ['G'] }, text: '„Ich weiß, das war nicht mein Jahr.“' },
      { text: '„Ich weiß, das war nicht mein Jahr – {points} Punkte in {gp} Spielen.“' },
    ],
    fallback: 'back',
    answers: [
      { id: 'demand', label: 'Klare Ansage: Der Sommer entscheidet', hint: 'Profis legen zu, andere machen zu', outcomes: [
        { if: { roll: 'demand', below: { base: 0.35, plus: [{ k: 1, of: 'kenner' }, { k: 0.5, of: 'pro' }] } }, text: 'Die Ansage sitzt: {name} trainiert im Sommer wie besessen.', tone: 'good', startMorale: -1, drive: 1.15 },
        { text: '{name} fühlt sich unter Druck gesetzt – das hilft nicht.', tone: 'bad', startMorale: -5, drive: 0.95 },
      ] },
      { id: 'back', label: 'Wir stehen hinter dir', hint: 'Moral +', outcomes: [
        { text: '{name} ist erleichtert und geht mit gutem Gefühl in den Urlaub.', tone: 'good', startMorale: 5 },
      ] },
      { id: 'plan', label: 'Individueller Sommerplan mit dem Athletiktrainer', hint: 'kostet 6 T€, Sommerentwicklung ↑', outcomes: [
        { text: '{name} bekommt einen eigenen Plan – mit Video-Check alle zwei Wochen.', tone: 'good', startMorale: 1, drive: { base: 1.08, plus: [{ k: 0.06, of: { roll: 'plan' } }] }, effects: [{ kind: 'money', amount: 6000 }] },
      ] },
    ],
  },
  {
    id: 'unhappy', title: 'Ich bin unzufrieden',
    say: [
      { if: { roll: 'say', below: 0.33 }, text: '„Ehrlich gesagt: Ich fühle mich hier gerade nicht wohl.“' },
      { if: { roll: 'say', below: 0.66 }, text: '„Ich komme morgens nicht mehr gern in die Halle. So kann es nicht weitergehen.“' },
      { text: '„Irgendwas stimmt nicht – mit mir, mit der Mannschaft, mit allem.“' },
    ],
    fallback: 'listen',
    answers: [
      { id: 'listen', label: 'Erzähl – was ist los?', hint: 'oft lässt sich viel klären', outcomes: [
        { if: { roll: 'listen', below: 0.6 }, text: 'Ein langes Gespräch. {name} geht mit neuem Mut in den Sommer.', tone: 'good', startMorale: 12 },
        { text: '{name} hat einiges losgeworden – ganz ausgeräumt ist es nicht.', tone: 'mixed', startMorale: 4 },
      ] },
      { id: 'tough', label: 'Reiß dich zusammen', hint: 'wirkt bei Leitwölfen und Profis, Divas explodieren', outcomes: [
        { if: { trait: 'diva' }, text: '{name} knallt die Tür. Das wird ein langer Sommer.', tone: 'bad', startMorale: -8 },
        { if: { any: [{ trait: 'leader' }, { proAbove: 0.7 }] }, text: '{name} nickt – „du hast recht“.', tone: 'good', startMorale: 3, drive: 1.04 },
        { text: '{name} zieht sich zurück.', tone: 'mixed', startMorale: -3 },
      ] },
      RELEASE,
    ],
  },
  {
    id: 'talent', title: 'Wie geht es mit mir weiter?',
    say: [
      { if: { roll: 'say', below: 0.33 }, text: '„Ich bin {age} und will mich entwickeln. Was ist euer Plan mit mir?“' },
      { if: { roll: 'say', below: 0.66 }, text: '„Ich will hier was werden. Wo seht ihr mich in zwei Jahren?“' },
      { text: '„Ich trainiere jeden Tag hart. Bekomme ich auch die Chance, es zu zeigen?“' },
    ],
    fallback: 'responsibility',
    answers: [
      { id: 'responsibility', label: 'Wir planen fest mit dir – mehr Verantwortung', hint: 'Moral +, etwas mehr Entwicklung', outcomes: [
        { text: '{name} ist motiviert bis in die Haarspitzen.', tone: 'good', startMorale: 6, drive: 1.06 },
      ] },
      { id: 'program', label: 'Extra-Sommerprogramm für dich', hint: 'kostet 5 T€, Sommerentwicklung ↑↑, hart', outcomes: [
        { text: '{name} bekommt Einzeltraining im Sommer – anstrengend, aber es lohnt sich.', tone: 'good', startMorale: -1, drive: { base: 1.1, plus: [{ k: 0.08, of: { roll: 'program' } }] }, effects: [{ kind: 'money', amount: 5000 }] },
      ] },
      { id: 'patience', label: 'Geduld – deine Zeit kommt', hint: 'neutral', outcomes: [
        { text: '{name} hatte sich mehr erhofft.', tone: 'mixed', startMorale: -2 },
      ] },
    ],
  },
  {
    id: 'happy', title: 'Alles gut',
    say: [
      { if: { gpAtLeast: 1, position: ['G'], hasSvp: true }, text: '„Gute Saison für mich – {svp} % gehalten. Ich fühle mich wohl hier.“' },
      { if: { gpAtLeast: 1 }, text: '„Gute Saison für mich – {points} Punkte. Ich fühle mich wohl hier.“' },
      { text: '„Ich fühle mich wohl hier.“' },
    ],
    fallback: 'thanks',
    answers: [
      { id: 'thanks', label: 'Danke – genau so weiter', hint: 'Moral +', outcomes: [
        { text: '{name} geht gut gelaunt in den Urlaub.', tone: 'good', startMorale: 4 },
      ] },
      { id: 'more', label: 'Ich erwarte noch mehr von dir', hint: 'Profis legen zu, Divas sind beleidigt', outcomes: [
        { if: { roll: 'more', below: { plus: [{ k: 1, of: 'kenner' }, { k: 1, of: 'pro' }] } }, text: '{name} nimmt den Ansporn mit in den Sommer.', tone: 'good', startMorale: 0, drive: 1.06 },
        { text: '{name} versteht nicht, was er falsch gemacht hat.', tone: 'mixed', startMorale: { base: -3, times: 'diva' } },
      ] },
      { id: 'short', label: 'Schönen Urlaub!', hint: 'kurz und freundlich', outcomes: [
        { text: 'Kurzer Handschlag, {name} ist weg.', tone: 'neutral', startMorale: 1 },
      ] },
    ],
  },
];

/**
 * Rückblick auf die Saisonbewertung (Z-3): erster Teil jedes Exit-Gesprächs. Das Trainerteam hat die Eishockey-Werte nach der
 * Saison bewertet (Auf- oder Abwertung, Notenschnitt); der Spieler spricht es an. Welches Thema kommt, regelt `reviewTopic`
 * in exitTalks.ts: r_up (aufgewertet), r_flat (kaum verändert), r_down (abgewertet), r_old (abgewertet, ab 31 Jahren).
 * Die Antwort wirkt auf Moral und Sommer-Motivation (`drive`) – zusammen mit dem Anliegen entscheidet das, wie intensiv der
 * Spieler im Sommer trainiert (Leistungstest am 01.08.). Divas verstärken schlechte Stimmung, Profis dämpfen sie.
 */
export const RUECKBLICK_SPEC: TalkTopicSpec[] = [
  {
    id: 'r_up', title: 'Starke Entwicklung',
    say: [
      { if: { verdict: 'limit', hasGrade: true, roll: 'say', below: 0.5 }, text: '„{grade} im Schnitt – das war meine beste Saison. Und die Trainer sagen: {dev}.“' },
      { if: { verdict: 'limit', hasGrade: true }, text: '„Ich hatte das Gefühl, jede Woche besser zu werden. {grade} im Schnitt, {dev} bei der Bewertung – das fühlt sich gut an.“' },
      { if: { roll: 'say', below: 0.33 }, text: '„Die Trainer sagen, ich habe mich um {dev} verbessert. Wie sehen Sie das?“' },
      { if: { roll: 'say', below: 0.66 }, text: '„{dev} – ich habe gehört, dass ich zu den Gewinnern der Saison gehöre. Stimmt das?“' },
      { text: '„Ich habe viel an mir gearbeitet. Schön, dass es sich auszahlt ({dev}).“' },
    ],
    fallback: 'praise',
    answers: [
      { id: 'praise', label: 'Super entwickelt – weiter so!', hint: 'Moral +, Schwung', outcomes: [
        { if: { trait: 'diva' }, text: '{name} fühlt sich bestätigt – vielleicht etwas zu sehr.', tone: 'mixed', startMorale: 4, drive: 0.97 },
        { if: { roll: 't_praise', below: 0.5 }, text: '{name} strahlt: „Dann ziehe ich im Sommer genauso durch.“', tone: 'good', startMorale: 4, drive: 1.03 },
        { text: '{name} grinst über das ganze Gesicht und verspricht, im Sommer nicht nachzulassen.', tone: 'good', startMorale: 4, drive: 1.03 },
      ] },
      { id: 'more', label: 'Gut – aber da geht noch mehr', hint: 'Ansporn, Risiko', outcomes: [
        { if: { any: [{ trait: 'perfektionist' }, { proAbove: 0.65 }] }, text: 'Genau das wollte {name} hören. Im Sommer legt er noch eine Schippe drauf.', tone: 'good', startMorale: 1, drive: 1.08 },
        { if: { roll: 'r_more', below: 0.5 }, text: '{name} nickt etwas zerknirscht – ein Lob hätte er sich schon gewünscht.', tone: 'mixed', startMorale: -2, drive: 1.03 },
        { text: '{name} ist enttäuscht: „Was muss ich denn noch tun?“', tone: 'bad', startMorale: { base: -4, times: 'diva' } },
      ] },
      { id: 'team', label: 'Das ist auch ein Verdienst der Mannschaft', hint: 'Teamplayer freuen sich, Egoisten weniger', hiddenIf: { roll: 'opt_team', below: 0.5 }, outcomes: [
        { if: { any: [{ trait: 'teamplayer' }, { trait: 'leader' }] }, text: '„Absolut“, sagt {name}, „wir haben uns gegenseitig besser gemacht.“', tone: 'good', startMorale: 3, drive: 1.02 },
        { if: { trait: 'egoist' }, text: '{name} verzieht das Gesicht – er sieht das etwas anders.', tone: 'mixed', startMorale: -2 },
        { text: '{name} nickt. „Klar, allein geht es nicht.“', tone: 'neutral', startMorale: 1 },
      ] },
      { id: 'goal', label: 'Nächstes Jahr will ich dich in der ersten Reihe sehen', hint: 'Ziel setzen', hiddenIf: { not: { roll: 'opt_team', below: 0.5 } }, outcomes: [
        { if: { proAbove: 0.5 }, text: '{name} nimmt das Ziel mit in den Urlaub – man sieht ihm an, dass er es ernst meint.', tone: 'good', startMorale: 3, drive: 1.06 },
        { text: '{name} freut sich, wirkt aber auch etwas unter Druck.', tone: 'mixed', startMorale: 1, drive: 1.02 },
      ] },
      { id: 'facts', label: 'Sachlich: Die Zahlen sprechen für sich', hint: 'neutral', outcomes: [
        { text: '{name} nimmt die Rückmeldung mit.', tone: 'neutral', startMorale: 1 },
      ] },
    ],
  },
  {
    id: 'r_flat', title: 'Auf der Stelle getreten',
    say: [
      { if: { verdict: 'limit', hasGrade: true }, text: '„{grade} im Schnitt – und trotzdem tut sich bei meinen Werten kaum was ({dev}). Bin ich am Ende meiner Möglichkeiten?“' },
      { if: { verdict: 'flop', hasGrade: true }, text: '„{grade} im Schnitt, ich weiß. Viel weitergekommen bin ich nicht ({dev}).“' },
      { if: { roll: 'say', below: 0.33 }, text: '„Viel hat sich bei mir nicht getan, oder? Die Trainer sagen {dev}.“' },
      { if: { roll: 'say', below: 0.66 }, text: '„{dev}. Ich hatte mir mehr vorgenommen für diese Saison.“' },
      { text: '„Stillstand ist Rückschritt, sagt man. Wie sehen Sie meine Saison?“' },
    ],
    fallback: 'steady',
    answers: [
      { id: 'steady', label: 'Solide Saison – im Sommer legen wir zu', hint: 'Moral +', outcomes: [
        { if: { roll: 't_steady', below: 0.5 }, text: '{name} nickt zufrieden und nimmt sich den Sommer vor.', tone: 'good', startMorale: 2, drive: 1.02 },
        { text: '{name} wirkt erleichtert. „Dann greife ich im Sommer an.“', tone: 'good', startMorale: 2, drive: 1.02 },
      ] },
      { id: 'push', label: 'Das war zu wenig Fortschritt', hint: 'Druck', outcomes: [
        { if: { roll: 'r_push', below: { base: 0.25, plus: [{ k: 1, of: 'kenner' }, { k: 0.6, of: 'pro' }] } }, text: '{name} schluckt – und kündigt einen harten Sommer an.', tone: 'good', startMorale: -1, drive: 1.08 },
        { text: '{name} fühlt sich ungerecht behandelt.', tone: 'bad', startMorale: { base: -4, times: 'diva' }, drive: 0.97 },
      ] },
      { id: 'role', label: 'Du bist wichtig für uns, so wie du bist', hint: 'Rückhalt', outcomes: [
        { text: '{name} freut sich über das Vertrauen.', tone: 'good', startMorale: { base: 2, plus: [{ k: 2, of: { trait: 'teamplayer' } }] } },
      ] },
      { id: 'video', label: 'Schauen wir uns im Sommer zusammen Videos an', hint: 'Unterstützung', hiddenIf: { roll: 'opt_video', below: 0.5 }, outcomes: [
        { if: { proAbove: 0.45 }, text: '{name} ist sofort dabei: „Ich will wissen, woran es hängt.“', tone: 'good', startMorale: 1, drive: 1.05 },
        { text: '{name} sagt zu – begeistert klingt anders.', tone: 'mixed', startMorale: -1, drive: 1.02 },
      ] },
    ],
  },
  {
    id: 'r_down', title: 'Rückschritt',
    say: [
      { if: { verdict: 'flop', hasGrade: true }, text: '„{grade} im Schnitt … ich weiß, das war nichts. Und die Trainer sagen {dev}.“' },
      { if: { verdict: 'limit', hasGrade: true }, text: '„{grade} im Schnitt – und trotzdem sagen die Trainer {dev}? Das verstehe ich nicht.“' },
      { if: { roll: 'say', below: 0.33 }, text: '„Die Trainer sagen, ich habe nachgelassen ({dev}). Ich verstehe das nicht ganz.“' },
      { if: { roll: 'say', below: 0.66 }, text: '„{dev}. Das tut weh. Ich will wissen, woran es lag.“' },
      { text: '„Ich weiß selbst, dass es nicht lief. Ich mache mir Sorgen.“' },
    ],
    fallback: 'support',
    answers: [
      { id: 'support', label: 'Kopf hoch – im Sommer greifen wir gemeinsam an', hint: 'Rückhalt', outcomes: [
        { if: { roll: 't_support', below: 0.5 }, text: '{name} atmet durch: „Danke. Ich komme stärker zurück.“', tone: 'good', startMorale: 3, drive: 1.04 },
        { text: '{name} wirkt erleichtert, dass ihr hinter ihm steht.', tone: 'good', startMorale: 3, drive: 1.04 },
      ] },
      { id: 'tough', label: 'Das war zu wenig', hint: 'harte Ansage', outcomes: [
        { if: { roll: 'r_tough', below: { base: 0.3, plus: [{ k: 1, of: 'kenner' }, { k: 0.6, of: 'pro' }, { k: 0.3, of: { trait: 'kaempfer' } }] } }, text: 'Die Ansage sitzt: {name} will es im Sommer allen zeigen.', tone: 'good', startMorale: -2, drive: 1.1 },
        { text: '{name} macht dicht. Das wird ein langer Sommer.', tone: 'bad', startMorale: { base: -6, times: 'diva' }, drive: 0.95 },
      ] },
      { id: 'ask', label: 'Erzähl – was war los?', hint: 'verständnisvoll', outcomes: [
        { if: { roll: 't_ask', below: 0.5 }, text: '{name} redet sich einiges von der Seele. Das hat gutgetan.', tone: 'neutral', startMorale: 1, drive: 1.02 },
        { text: '{name} erzählt von Problemen zu Hause. Jetzt versteht ihr einiges besser.', tone: 'neutral', startMorale: 2, drive: 1.02 },
      ] },
      { id: 'compete', label: 'Ab jetzt musst du dir deinen Platz erkämpfen', hint: 'Konkurrenz', hiddenIf: { roll: 'opt_compete', below: 0.5 }, outcomes: [
        { if: { any: [{ trait: 'kaempfer' }, { proAbove: 0.7 }] }, text: '{name} hebt den Kopf: „Dann kämpfe ich eben.“', tone: 'good', startMorale: -1, drive: 1.08 },
        { text: '{name} fühlt sich abgestellt.', tone: 'bad', startMorale: { base: -5, times: 'diva' }, drive: 0.96 },
      ] },
    ],
  },
  {
    id: 'r_old', title: 'Das Alter',
    say: [
      { if: { roll: 'say', below: 0.33 }, text: '„Ich merke es selbst – {age} Jahre gehen nicht spurlos vorbei. Die Trainer sagen {dev}.“' },
      { if: { roll: 'say', below: 0.66 }, text: '„{dev}. Mit {age} wird jeder Sommer härter.“' },
      { text: '„Die Beine sind nicht mehr die von früher. Habt ihr noch Verwendung für mich?“' },
    ],
    fallback: 'respect',
    answers: [
      { id: 'respect', label: 'Das holt jeden ein – wir planen fest mit dir', hint: 'Moral +', outcomes: [
        { text: '{name} ist erleichtert: „Dann gebe ich alles, was noch geht.“', tone: 'good', startMorale: 4, drive: 1.02 },
      ] },
      { id: 'fitness', label: 'Im Sommer zählt jetzt jede Einheit im Kraftraum', hint: 'Fitness', outcomes: [
        { if: { proAbove: 0.6 }, text: '{name} nickt: „Ich weiß. Ich bin der Erste im Kraftraum.“', tone: 'good', startMorale: 0, drive: 1.08 },
        { if: { trait: 'diva' }, text: '{name} fühlt sich abgeschrieben.', tone: 'bad', startMorale: { base: -5, times: 'diva' }, drive: 0.95 },
        { text: '{name} verzieht das Gesicht, verspricht aber, sich reinzuhängen.', tone: 'mixed', startMorale: -1, drive: 1.04 },
      ] },
      { id: 'rest', label: 'Gönn dir einen ruhigen Sommer', hint: 'Pause', outcomes: [
        { text: '{name} freut sich über die Pause.', tone: 'good', startMorale: 3, drive: 0.96 },
      ] },
      { id: 'mentor', label: 'Deine Erfahrung brauchen die Jungen', hint: 'Mentor', hiddenIf: { roll: 'opt_mentor', below: 0.5 }, outcomes: [
        { if: { any: [{ trait: 'mentor' }, { trait: 'leader' }, { trait: 'teamplayer' }] }, text: '{name} lächelt: „Das mache ich gern.“', tone: 'good', startMorale: 4, drive: 1.02 },
        { text: '{name} nickt höflich – so richtig überzeugt wirkt er nicht.', tone: 'neutral', startMorale: 0 },
      ] },
    ],
  },
];
