import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {reasons} from "../planner.js";
import {verifyPair} from "../assessment.js";
import {parseScenario,serializeScenario} from "../scenario.js";
import {loadLocalScenario,resetBoard,validatePeerProfile} from "../state.js";
import {makeAudit} from "../audit.js";
import {checkAudit} from "../audit-check.js";
const sample=readFileSync(new URL("../examples/item-mismatch.json",import.meta.url),"utf8");
test("exact item requirements prevent substitution within a broad category",()=>{
 const b=loadLocalScenario(sample),lot={...b.lots[0],evidence:"verified"},need=b.needs[0];
 assert.deepEqual(reasons(lot,need,b.day),["Item not requested"]);
 assert.deepEqual(verifyPair(lot,need,b.day),["Item not requested"]);
 assert.deepEqual(reasons({...lot,itemCode:"rice"},need,b.day),[]);
 assert.ok(reasons({...lot,itemCode:undefined},need,b.day).includes("Item identity not recorded"));
 assert.deepEqual(verifyPair({...lot,itemCode:undefined},need,b.day),reasons({...lot,itemCode:undefined},need,b.day));
 assert.deepEqual(reasons(lot,{...need,acceptedItems:undefined},b.day),[]);
 assert.equal(b.result.allocated,0);
 assert.deepEqual(parseScenario(serializeScenario(b)).needs[0].acceptedItems,["rice"]);
 assert.equal(checkAudit(makeAudit(b)).passed,true);
 resetBoard();
});
test("invalid item codes and duplicate requirements are rejected",()=>{
 for(const mutate of [d=>d.lots[0].itemCode="Rice",d=>d.needs[0].acceptedItems=["rice","rice"],d=>d.needs[0].acceptedItems=["<script>"]]){
  const d=JSON.parse(sample);mutate(d);assert.throws(()=>parseScenario(JSON.stringify(d)));
 }
 const d=JSON.parse(sample);
 assert.throws(()=>validatePeerProfile({...d.needs[0],acceptedItems:["bad code"]}));
});
