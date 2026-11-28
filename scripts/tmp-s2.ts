import { generateWorld, advanceOffseason, offseasonPhase } from '@ehm/data';
import * as core from '@ehm/core';
let w = generateWorld(2026);
const me = w.clubs[0].id;
w = { ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) };
w = core.playDays(w, 1000);
console.log('Awards:', core.seasonAwards(w).map((a) => `${a.label}: ${a.name} (${a.value})`).join(' | '));
console.log('AllStar:', core.allStarTeam(w).map((a) => `${a.label}: ${a.name}`).join(', '));
console.log('Fanwahl:', JSON.stringify(core.fanVoteNominees(w, me)));
const yb = core.yearbook(w, me); console.log('Plätze', yb.places.join(','), yb.facts.map((f) => `${f.label}: ${f.value}`).join(' | '));
console.log('Abschiede', core.departures(w, me).map((d) => `${d.p.lastName} ${d.seasons} ${d.legend}`).join(', '));
w = core.runAuction(w, me, core.auctionCandidates(w, me).slice(0, 3).map((p) => p.id), 'club');
console.log('Auktion', JSON.stringify(w.offseason!.show.auction));
w = advanceOffseason(w); // review
console.log('Review notes', w.offseason!.reports.review.notes.join(' / '), 'Pakete', core.boardPackages(w, me).map((p) => p.id), 'ult', w.offseason!.board.ultimatum);
w = core.choosePackage(w, me, core.boardPackages(w, me)[0].id); w = core.negotiateBoard(w, me); w = core.setVacation(w, 'plans');
console.log('Board', JSON.stringify(w.offseason!.board));
const sb = w.clubs.find((c) => c.id === me)!.finances.salaryBudget;
while (core.OFFSEASON_PHASES[offseasonPhase(w)!].id !== 'kickoff') w = advanceOffseason(w);
const c = w.clubs.find((c) => c.id === me)!;
console.log('Kickoff: Gehaltsrahmen', sb, '→', c.finances.salaryBudget, 'Ziel', c.seasonGoal, 'Ledger subsidy', c.finances.ledger.map((m) => m.items.subsidy ?? 0).join(','));
for (const { q } of core.pressQuestions(w, me)) { w = core.answerPress(w, me, q.id, q.answers[2]?.id ?? q.answers[0].id); }
console.log('PK', JSON.stringify(w.offseason!.media.press), 'ambition', w.clubs.find((c) => c.id === me)!.ambition);
w = core.presentJersey(w, me, 'retro'); console.log('Trikot', w.offseason!.media.jersey?.outcome);
w = core.setSeasonTicketTerms(w, me, 0.25, 'early');
console.log('DK Prognose', JSON.stringify(core.seasonTicketOffer(w, w.clubs.find((c) => c.id === me)!, 0.25, 'early')));
w = core.bookCamp(w, 'alps', 2);
w = advanceOffseason(w); // camp
console.log('Camp events', JSON.stringify(w.offseason!.camp));
for (const e of w.offseason!.camp.events) { const v = core.campEventView(w, me, e.id)!; console.log(' ', v.ev.title, '|', v.ev.text(v.ctx)); w = core.answerCampEvent(w, me, e.id, v.ev.answers[0].id); }
console.log('Camp results', w.offseason!.camp.events.map((e) => e.result?.outcome).join(' / '));
while (offseasonPhase(w) !== null) w = advanceOffseason(w);
const st = w.clubs.map((c) => `${c.shortName}:${c.stadium.seasonTickets.holders ? c.stadium.seasonTickets.holders.standing + c.stadium.seasonTickets.holders.seated + c.stadium.seasonTickets.holders.business : '-'}`);
console.log('DK verkauft', st.join(' '));
console.log('Archiv awards', w.archive.at(-1)!.awards.length);
