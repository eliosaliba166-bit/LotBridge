import test from "node:test";
import assert from "node:assert/strict";
import {demandCounterexamples} from "../benchmarks/demand-counterexamples.mjs";
test("curated public-text counterexamples retain source anchors and require review",()=>{
 const rows=demandCounterexamples();
 assert.equal(rows.length,8);
 assert.ok(rows.some(r=>r.decision==="allow"&&r.itemCheckPasses));
 assert.ok(rows.some(r=>r.decision==="hold"&&!r.itemCheckPasses));
 assert.ok(rows.some(r=>r.broadCategoryPasses&&!r.itemCheckPasses));
});
