import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {maxFeasibleCases,stressReport} from "../benchmarks/flow-stress.mjs";

test("maximum flow reroutes flexible supply for constrained demand",()=>{
 const common={evidence:"verified",packaging:"intact",recall:"clear",allergens:[],expires:"2027-03-01"};
 const lots=[{...common,id:"A",category:"Grains",cases:3},{...common,id:"B",category:"Pulses",cases:3}];
 const n={minDays:2,transit:1,avoid:[]};
 const needs=[{...n,id:"X",category:"Any",cases:3},{...n,id:"Y",category:"Grains",cases:3}];
 assert.equal(maxFeasibleCases(lots,needs,"2027-01-08"),6);
});
test("seeded stress report reproduces and every proposal stays within maximum flow",async()=>{
 const expected=JSON.parse((await readFile(new URL("../benchmarks/flow-stress-results.json",import.meta.url),"utf8")).replace(/^\uFEFF/,""));
 const actual=stressReport();
 assert.deepEqual(actual,expected);
 assert.equal(actual.scenarios,120);
 for(const row of actual.rows)for(const mode of ["priority","coverage","expiry"]){
  assert.ok(row[mode].allocated<=row.maximum);
 }
});
