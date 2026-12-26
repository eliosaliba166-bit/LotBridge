import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLocalScenario, setEvidence, getBoard, setDay, resetBoard } from '../state.js';
import { scenarioTemplate } from '../scenario.js';
import { reasons, plan } from '../planner.js';
import { verifyPair } from '../assessment.js';
import { makeAudit } from '../audit.js';
import { checkAudit } from '../audit-check.js';
import { reviewFixture } from './review-fixture.mjs';

function local() {
 loadLocalScenario(scenarioTemplate());
 setEvidence('LOT-01','verified',reviewFixture());
 return getBoard();
}

test('current local exports require the protocol, attestations and explicit receiver state',()=>{
 const audit=makeAudit(local());
 assert.equal(audit.schema,'lotbridge-draft/2');
 assert.equal(checkAudit(audit).passed,true);
 for(const change of [
  a=>{delete a.reviewProtocol;delete a.inventory[0].intakeReview;},
  a=>{delete a.inventory[0].intakeReview;},
  a=>{delete a.receiverProfiles[0].requestWindow;},
  a=>{a.schema='lotbridge-draft/1';},
  a=>{a.compatibilityRules='lotbridge-compatibility/5';}
 ]){
  const altered=structuredClone(audit);change(altered);
  assert.equal(checkAudit(altered).passed,false);
 }
 resetBoard();
});

test('an explicitly unconfirmed receiver is held and omission cannot turn it into a current proposal',()=>{
 const input=JSON.parse(scenarioTemplate());input.needs[0].requestWindow=null;
 loadLocalScenario(JSON.stringify(input));setEvidence('LOT-01','verified',reviewFixture());
 const board=getBoard();assert.equal(board.result.allocated,0);
 assert.equal(checkAudit(makeAudit(board)).passed,true);
 delete board.needs[0].requestWindow;
 board.result=plan(board.lots,board.needs,board.day);
 assert.equal(checkAudit(makeAudit(board)).passed,false);
 resetBoard();
});

test('review chronology is enforced at entry, planning, independent assessment and export',()=>{
 loadLocalScenario(scenarioTemplate());
 const future={...reviewFixture(),date:'2027-01-09'};
 assert.throws(()=>setEvidence('LOT-01','verified',future),/after planning date/);
 const board=local();
 assert.throws(()=>setDay('2026-12-24'),/precede a recorded intake review/);
 board.lots[0].intakeReview=future;
 assert.ok(reasons(board.lots[0],board.needs[0],board.day).includes('Intake review after planning date'));
 assert.ok(verifyPair(board.lots[0],board.needs[0],board.day).includes('Intake review after planning date'));
 assert.equal(checkAudit(makeAudit(board)).passed,false);
 setDay('2027-01-10');assert.equal(getBoard().day,'2027-01-10');
 resetBoard();
});

test('legacy synthetic drafts are labelled and legacy local drafts require a fresh review',()=>{
 resetBoard();const synthetic=makeAudit(getBoard());synthetic.schema='lotbridge-draft/1';
 const result=checkAudit(synthetic);assert.equal(result.passed,true);assert.equal(result.legacy,true);
 const oldLocal=makeAudit(local());oldLocal.schema='lotbridge-draft/1';
 delete oldLocal.reviewProtocol;delete oldLocal.inventory[0].intakeReview;
 assert.equal(checkAudit(oldLocal).passed,false);resetBoard();
});

test('recipient can require local kind even when a synthetic downgrade has a valid digest',async()=>{
 const current=makeAudit(local());
 assert.equal(checkAudit(current,{requireLocal:true}).passed,true);
 const downgraded=structuredClone(current);
 downgraded.scenario='Synthetic shelf-stable inventory';delete downgraded.reviewProtocol;
 for(const lot of downgraded.inventory)delete lot.intakeReview;
 assert.equal(checkAudit(downgraded).passed,true,'An editable kind cannot establish provenance');
 assert.equal(checkAudit(downgraded,{requireLocal:true}).passed,false);
 const synthetic=makeAudit((resetBoard(),getBoard()));
 assert.equal(checkAudit(synthetic,{requireLocal:true}).passed,false);
 synthetic.schema='lotbridge-draft/1';assert.equal(checkAudit(synthetic,{requireLocal:true}).passed,false);
});
