import test from "node:test";
import assert from "node:assert/strict";
import {parseScenario,scenarioTemplate,serializeScenario} from "../scenario.js";
import {loadLocalScenario,getBoard,checkPair,getPublicBoard,resetBoard,setEvidence,setCapacity,applyPeerProfile} from "../state.js";
import {makeAudit} from "../audit.js";
import {registerActions} from "../site-actions.js";
import {reviewFixture} from './review-fixture.mjs';
const template=()=>JSON.parse(scenarioTemplate());
const encode=JSON.stringify;
test("local scenario validates, starts pending and preserves source on review",()=>{
 resetBoard();const b=loadLocalScenario(encode(template()));
 assert.equal(b.localOnly,true);assert.equal(b.result.allocated,0);assert.equal(b.lots[0].evidence,"pending");
 setEvidence(b.lots[0].id,"verified",reviewFixture());const reviewed=getBoard();
 assert.equal(reviewed.result.allocated,15);assert.equal(reviewed.lots[0].source,"Record 01");
 assert.match(makeAudit(reviewed).scenario,/Local user/);
 setCapacity(b.needs[0].id,5);assert.deepEqual(getBoard().capacityOverrides,[{id:"SITE-01",sourceCases:15,scenarioCases:5}]);
 resetBoard();assert.ok(!getBoard().localOnly);assert.doesNotThrow(getPublicBoard);
});
test("local scenarios cannot be read by public actions or receive peer profiles",()=>{
 resetBoard();loadLocalScenario(encode(template()));
 const actions=[];registerActions({register:a=>actions.push(a)});
 for(const a of actions)assert.throws(()=>a.execute({lot:"LOT-01",need:"SITE-01"}),/Local scenarios/);
 assert.throws(()=>applyPeerProfile(getBoard().needs[0],"peer"),/disabled/);
 resetBoard();
});
test("invalid imports are atomic and fail closed",()=>{
 resetBoard();const before=getBoard();
 for(const mutate of [
  d=>delete d.lots[0].packaging,d=>d.lots[0].recall="invalid",d=>d.lots[0].allergens=["unknown"],d=>delete d.lots[0].allergens,
  d=>d.lots[0].evidence="verified",d=>d.lots[0].expires="2027-02-30",
  d=>d.needs[0].cases=-1,d=>d.needs[0].priority=0,d=>d.needs[0].closedWeekdays=[7],
  d=>d.lots.push({...d.lots[0]}),d=>d.needs[0].id="<script>",d=>d.schema="other",
  d=>d.lots=[],d=>d.needs=Array(9).fill(d.needs[0]),d=>d.lots[0].cases=1001
 ]){
  const d=template();mutate(d);assert.throws(()=>loadLocalScenario(encode(d)));assert.deepEqual(getBoard(),before);
 }
 assert.throws(()=>parseScenario("x".repeat(100001)));assert.throws(()=>parseScenario("{"));
});

test("editable scenario export round trips without trusting review status",()=>{
 resetBoard();loadLocalScenario(encode(template()));setEvidence("LOT-01","verified",reviewFixture());setCapacity("SITE-01",9);
 const json=serializeScenario(getBoard()),parsed=parseScenario(json);
 assert.equal(parsed.needs[0].cases,9);assert.equal(parsed.lots[0].evidence,"pending");
 assert.ok(!json.includes('"evidence"'));assert.equal(loadLocalScenario(json).result.allocated,0);
 resetBoard();
});

test("declared packaging defects and recall uncertainty block even reviewed lots",()=>{
 for(const [field,value,reason] of [
  ["packaging","damaged","Packaging damaged or unknown"],
  ["packaging","unknown","Packaging damaged or unknown"],
  ["recall","held","Recall status held or unknown"],
  ["recall","unknown","Recall status held or unknown"]
 ]){
  const d=template();d.lots[0][field]=value;loadLocalScenario(encode(d));
  assert.throws(()=>setEvidence("LOT-01","verified",reviewFixture()),/blockers/);const b=getBoard();
  assert.equal(b.result.allocated,0);assert.ok(checkPair("LOT-01","SITE-01").reasons.includes(reason));
 }
 resetBoard();
});

test("legacy imports default to unknown cross-contact and sensitive pairs remain blocked",()=>{
 const d=template();delete d.lots[0].crossContact;delete d.lots[0].crossContactAllergens;d.needs[0].avoid=["soy"];
 loadLocalScenario(encode(d));setEvidence("LOT-01","verified",reviewFixture());
 assert.equal(getBoard().result.allocated,0);
 assert.ok(checkPair("LOT-01","SITE-01").reasons.includes("Cross-contact information unknown"));
 const saved=parseScenario(serializeScenario(getBoard()));assert.equal(saved.lots[0].crossContact,"unknown");
 resetBoard();
});
test("cross-contact declarations reject inconsistent inputs and preserve documented possibilities",()=>{
 const d=template();d.lots[0].crossContactAllergens=["soy"];d.needs[0].avoid=["soy"];
 loadLocalScenario(encode(d));setEvidence("LOT-01","verified",reviewFixture());
 assert.ok(checkPair("LOT-01","SITE-01").reasons.includes("Excluded cross-contact allergen"));
 assert.deepEqual(parseScenario(serializeScenario(getBoard())).lots[0].crossContactAllergens,["soy"]);
 d.lots[0].crossContact="unknown";assert.throws(()=>parseScenario(encode(d)));
 d.lots[0].crossContact="documented";delete d.lots[0].crossContactAllergens;assert.throws(()=>parseScenario(encode(d)));
 resetBoard();
});
