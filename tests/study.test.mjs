import test from "node:test";
import assert from "node:assert/strict";
import {studyFixture,studyRecordFields,sequences,scoreRound,validateSession,summarizeSessions,STUDY_VERSION} from "../study-data.js";
import {reasons} from "../planner.js";
import {randomUUID} from "node:crypto";
test("study fixtures have independently specified blocker keys",()=>{
 for(const [v,expected] of [["A",["Intake evidence pending","Excluded cross-contact allergen"]],["B",["Intake evidence pending","Category mismatch"]]]){
  const b=studyFixture(v);assert.deepEqual(reasons(b.lots[0],b.needs[0],b.day),expected);
 }
 assert.throws(()=>studyFixture("unknown"));
});

test('manual cards expose cross-contact evidence and the same relevant fields as the workspace',()=>{
 const a=studyFixture('A'),fields=studyRecordFields(a);
 assert.deepEqual(Object.fromEntries(fields.lot)['Declared allergens'],'No allergens declared');
 assert.equal(Object.fromEntries(fields.lot)['Cross-contact status'],'documented');
 assert.equal(Object.fromEntries(fields.lot)['Documented possibilities'],'gluten');
 assert.equal(Object.fromEntries(fields.need)['Excluded allergens'],'gluten');
 assert.equal(scoreRound({mode:'manual',variant:'A',outcome:'completed',coaching:'none',
  selected:['intake','cross-contact'],elapsedMs:100}).correct,true);
 assert.throws(()=>validateSession({...session(0),schema:'lotbridge-pair-study/2'}));
});
test("sequences balance mode, variant and order",()=>{
 for(const mode of ["manual","tool"])for(const variant of ["A","B"]){
  assert.equal(sequences.flat().filter(r=>r.mode===mode&&r.variant===variant).length,2);
 }
 assert.equal(sequences.filter(s=>s[0].mode==="manual").length,2);
});
function session(sequence,manual=1000,tool=700){
 return {schema:STUDY_VERSION,sessionId:randomUUID(),consent:true,experience:"first",sequence,rounds:sequences[sequence].map(r=>({...r,outcome:"completed",coaching:"none",
  selected:r.variant==="A"?["intake","cross-contact"]:["intake","category"],elapsedMs:r.mode==="manual"?manual:tool}))};
}
test("paired analysis recomputes correctness and excludes coached or failed pairs from time",()=>{
 const a=session(0),b=session(1,1200,800),c=session(2);c.rounds[0].coaching="some";
 const d=session(3);d.rounds[0].outcome="stopped";d.rounds[0].correct=true;
 const report=summarizeSessions([a,b,c,d]);
 assert.equal(report.sessions,4);assert.deepEqual(report.sequenceCounts,[1,1,1,1]);
 assert.equal(report.uncoachedCorrectPairs,2);assert.equal(report.medianManualMinusToolMs,350);
 assert.equal(report.byMode.manual.attempts,4);
 assert.equal(validateSession(d).rounds[0].correct,false);
});

test("duplicate sessions and legacy study versions cannot be pooled",()=>{
 const a=session(0);
 assert.throws(()=>summarizeSessions([a,structuredClone(a)]),/Duplicate/);
 assert.throws(()=>validateSession({...a,schema:"lotbridge-pair-study/1"}));
 assert.throws(()=>validateSession({...a,sessionId:"missing"}));
});
test("invalid or unconsented sessions fail closed",()=>{
 const a=session(0);a.consent=false;assert.throws(()=>validateSession(a));
 const b=session(0);b.rounds.reverse();assert.throws(()=>validateSession(b));
 assert.throws(()=>scoreRound({...session(0).rounds[0],selected:["none","intake"]}));
 assert.throws(()=>scoreRound({...session(0).rounds[0],elapsedMs:-1}));
 assert.equal(summarizeSessions([]).medianManualMinusToolMs,null);
});

test("early endings remain visible and do not enter paired timing",()=>{
 const a=session(0);a.rounds[0].outcome="stopped";a.rounds[0].selected=[];
 a.rounds[1]={...sequences[0][1],outcome:"not-run",coaching:"unknown",selected:[],elapsedMs:0};
 const r=summarizeSessions([a]);assert.equal(r.byMode.tool.notRun,1);assert.equal(r.byMode.tool.attempts,0);
 assert.equal(r.byMode.manual.stopped,1);assert.equal(r.uncoachedCorrectPairs,0);assert.equal(r.medianManualMinusToolMs,null);
 const bad=structuredClone(a);bad.rounds.reverse();assert.throws(()=>validateSession(bad));
});

test('paired accuracy retains failures and separates coached and incomplete sessions',()=>{
 const both=session(0),manual=session(1),tool=session(2),neither=session(3),partial=session(0);
 const setWrong=(s,mode)=>{s.rounds.find(r=>r.mode===mode).selected=['none'];};
 setWrong(manual,'tool');setWrong(tool,'manual');setWrong(neither,'manual');setWrong(neither,'tool');
 neither.rounds[0].coaching='some';partial.rounds[0].outcome='stopped';
 partial.rounds[1]={...sequences[0][1],outcome:'not-run',coaching:'unknown',selected:[],elapsedMs:0};
 const r=summarizeSessions([both,manual,tool,neither,partial]);
 assert.deepEqual(r.pairedOutcomes,{bothAttempted:{pairs:4,bothCorrect:1,manualOnlyCorrect:1,toolOnlyCorrect:1,neitherCorrect:1},
  bothUncoached:{pairs:3,bothCorrect:1,manualOnlyCorrect:1,toolOnlyCorrect:1,neitherCorrect:0},incomplete:1});
 assert.equal(r.timeByOutcome.manual.stopped.attempts,1);
 assert.equal(r.timeByOutcome.tool.stopped.medianMs,null);
});

test('variant breakdown excludes unattempted rounds and exposes unequal difficulty',()=>{
 const a=session(0),b=session(2);
 b.rounds[0].selected=['none'];
 b.rounds[1]={...b.rounds[1],outcome:'not-run',coaching:'unknown',selected:[],elapsedMs:0};
 const r=summarizeSessions([a,b]);
 assert.equal(r.byVariant.A.manual.attempts,1);
 assert.equal(r.byVariant.B.manual.attempts,1);
 assert.equal(r.byVariant.B.manual.correct,0);
 assert.equal(r.byVariant.B.tool.attempts,1);
 assert.equal(r.byVariant.A.tool.medianElapsedMs,null);
});
