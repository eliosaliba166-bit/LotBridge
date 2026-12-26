import test from 'node:test';
import assert from 'node:assert/strict';
import {loadLocalScenario,setEvidence,getBoard,resetBoard} from '../state.js';
import {scenarioTemplate,serializeScenario} from '../scenario.js';
import {makeAudit} from '../audit.js';
import {checkAudit} from '../audit-check.js';
import {validReview} from '../intake-review.js';
import {reviewFixture} from './review-fixture.mjs';

test('local review requires a complete, valid attestation and can be revoked',()=>{
 loadLocalScenario(scenarioTemplate());
 const bad=[undefined,{...reviewFixture(),reference:'person name'},{...reviewFixture(),date:'2026-02-30'},
  {...reviewFixture(),checks:{...reviewFixture().checks,crossContact:false}},{...reviewFixture(),role:'unknown'}];
 for(const r of bad){assert.equal(validReview(r),false);assert.throws(()=>setEvidence('LOT-01','verified',r));}
 assert.equal(getBoard().lots[0].evidence,'pending');
 setEvidence('LOT-01','verified',reviewFixture());
 const a=makeAudit(getBoard());assert.equal(checkAudit(a).passed,true);
 assert.equal(a.inventory[0].intakeReview.reference,'TEST-01');
 const tampered=structuredClone(a);delete tampered.inventory[0].intakeReview;
 assert.equal(checkAudit(tampered).passed,false);
 const altered=structuredClone(a);altered.inventory[0].intakeReview.checks.recall=false;
 assert.equal(checkAudit(altered).passed,false);
 assert.ok(!serializeScenario(getBoard()).includes('intakeReview'));
 setEvidence('LOT-01','pending');assert.equal(getBoard().lots[0].intakeReview,undefined);
 assert.equal(checkAudit(makeAudit(getBoard())).passed,true);resetBoard();
});
