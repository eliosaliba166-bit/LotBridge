import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inspectDemand,demandReviewSummary,compareDemandHistory} from "../demand-inspection.js";
import {demandHistoryReport} from '../benchmarks/demand-history.mjs';
const data=JSON.parse(readFileSync(new URL("../research/givefood/requests.json",import.meta.url),"utf8"));
test("pinned public hints remain verbatim and separate from excess text",()=>{
 assert.equal(data.commit,"f9373ed80d7eb0f1e8ff11d0ab977714bd5d1005");
 assert.deepEqual(demandReviewSummary(data),{records:12,withExcessText:5,withExplicitCaveat:1});
 const r=inspectDemand(data,3);
 assert.equal(r.name,"Cardiff Foodbank");
 assert.ok(r.needs.includes("Rice Sachets (Microwavable)"));
 assert.ok(r.excess.includes("Pasta"));
 assert.equal(r.needs,data.records[3].needs);
 assert.equal(r.allocations,undefined);
 assert.throws(()=>inspectDemand(data,-1));
 const bad=structuredClone(data);bad.records[0].source="https://example.com/";assert.throws(()=>inspectDemand(bad,0));
});
test('historical comparison reports its denominators and missing records',async()=>{
 const r=await demandHistoryReport();assert.equal(r.selected,12);assert.equal(r.changed,2);
 assert.equal(r.same,7);assert.equal(r.unavailable,3);
});
test('pinned historical comparisons distinguish change, equality and missing records',()=>{
 const history=JSON.parse(readFileSync(new URL('../research/givefood/previous-requests.json',import.meta.url),'utf8'));
 const rows=data.records.map((_,i)=>compareDemandHistory(data,history,i));
 assert.equal(rows.filter(r=>r.status==='changed').length,2);
 assert.equal(rows.filter(r=>r.status==='same').length,7);
 assert.equal(rows.filter(r=>r.status==='unavailable').length,3);
 assert.equal(rows[2].previous.needs,history.records[2].previous.needs);
 const bad=structuredClone(history);bad.currentCommit='wrong';assert.throws(()=>compareDemandHistory(data,bad,2));
 const wrong=structuredClone(history);wrong.records[2].previous.source='https://www.givefood.org.uk/needs/at/other/';
 assert.throws(()=>compareDemandHistory(data,wrong,2));
});
