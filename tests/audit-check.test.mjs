import test from "node:test";
import assert from "node:assert/strict";
import {checkAudit} from "../audit-check.js";
import {makeAudit,digestAudit} from "../audit.js";
import {getBoard,resetBoard,setPolicy} from "../state.js";

test("exported proposal passes independent semantic audit for both policies",()=>{
 resetBoard();
 for(const mode of ["priority","coverage"]){
  setPolicy(mode);const r=checkAudit(makeAudit(getBoard()));
  assert.equal(r.passed,true,r.issues.join(" "));
 }
 resetBoard();
});
test("recomputed digest cannot hide invalid allocations or altered claims",async()=>{
 resetBoard();const audit=makeAudit(getBoard());
 for(const mutate of [
  a=>a.allocations[0].cases=100000,
  a=>a.allocations[0].lot="MISSING",
  a=>a.allocations.push({...a.allocations[0]}),
  a=>a.checks[0].blocks=["invented"],
  a=>a.unfilled[0].cases++,
  a=>a.inventory[0].recall="held",
  a=>a.sources[0].record="invented",
  a=>a.planningDate="2027-02-30",
  a=>a.compatibilityRules="unknown"
 ]){
  const bad=structuredClone(audit);mutate(bad);
  assert.notEqual(await digestAudit(bad),await digestAudit(audit));
  assert.equal(checkAudit(bad).passed,false);
 }
});
