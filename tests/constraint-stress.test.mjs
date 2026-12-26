import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {constraintStress} from "../benchmarks/constraint-stress.mjs";
test("combined constraints agree with independent checker under seeded stress",()=>{
 const r=constraintStress();
 assert.equal(r.scenarios,300);
 assert.ok(r.pairs>5000&&r.blocked>0&&r.blocked<r.pairs);
 assert.ok(r.priority<=r.maximum&&r.coverage<=r.maximum);
 const saved=JSON.parse(readFileSync(new URL("../benchmarks/constraint-stress-results.json",import.meta.url),"utf8").replace(/^\uFEFF/,""));
 assert.deepEqual(r,saved);
 assert.deepEqual(constraintStress(10),constraintStress(10));
});
