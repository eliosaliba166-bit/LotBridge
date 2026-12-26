import test from 'node:test';
import assert from 'node:assert/strict';
import {getBoard,resetBoard,setDay,setEvidence} from '../state.js';
import {explainRemainders,remainderExplanation} from '../remainders.js';
import {answerQuestion} from '../questions.js';
import {plan} from '../planner.js';

test('remaining inventory and demand are accounted for by source and arrival day',()=>{
 resetBoard();const b=getBoard(),r=explainRemainders(b);
 assert.equal(r.remaining.reduce((s,l)=>s+l.cases,0),32);
 assert.deepEqual(r.remaining.map(l=>[l.name,l.cases]),[['Rolled oats',8],['Chickpeas',24]]);
 const gap=r.unfilled.find(n=>n.id==='R-03');
 assert.equal(gap.cases,10);assert.equal(gap.arrivalDay,'Saturday');assert.equal(gap.closedOnArrival,false);
 assert.deepEqual(gap.closedDays,['Sunday']);
 assert.ok(gap.sources.find(l=>l.id==='L-104').blocks.includes('Excluded allergen'));
 assert.ok(gap.sources.find(l=>l.id==='L-107').blocks.includes('Intake evidence pending'));
 const summary=remainderExplanation(gap);
 assert.equal(summary.eligibleUnassigned,0);assert.equal(summary.eligibleElsewhere,30);
 assert.deepEqual(summary.elsewhere,[{id:'R-02',name:'Eastside Kitchen',cases:30}]);
 assert.deepEqual(summary.blocked.map(l=>[l.name,l.cases,l.reasons]),[
  ['Rolled oats',8,['excluded allergen']],['Chickpeas',24,['intake check pending']]]);
 const answer=answerQuestion(b,'Why is Community Shelf unfilled?');
 assert.match(answer.answer,/Saturday.*No weekday closure is recorded.*Eastside Kitchen/);
 assert.ok(answer.sources.some(s=>s.kind==='lot'&&s.id==='L-105'));
 assert.match(answerQuestion(b,'Where are the unallocated cases?').answer,/Rolled oats: 8.*Chickpeas: 24/);
 setDay('2027-01-09');
 assert.equal(explainRemainders(getBoard()).unfilled.find(n=>n.id==='R-03').closedOnArrival,true);
 resetBoard();setEvidence('L-107','verified');
 assert.equal(explainRemainders(getBoard()).unfilled.length,0);resetBoard();
});

test('remainder explanation distinguishes site limits from compatible stock',()=>{
 const b=getBoard();b.lots=b.lots.slice(0,1);
 b.needs=[{...b.needs[0],cases:8,siteId:'S',siteCapacity:5},
  {...b.needs[0],id:'R-NEW',cases:8,siteId:'S',siteCapacity:5}];
 b.result=plan(b.lots,b.needs,b.day);
 const gaps=explainRemainders(b).unfilled;
 assert.ok(gaps.length);for(const gap of gaps){const e=remainderExplanation(gap);
  assert.equal(e.siteFull,true);assert.equal(e.siteCapacity,5);assert.equal(e.eligibleUnassigned,43);
 }
});
