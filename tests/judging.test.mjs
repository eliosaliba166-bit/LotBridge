import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {mean,concordance,auditScorecard,comparisonStress,auditRationale} from "../judging/audit.mjs";
const card=JSON.parse(readFileSync(new URL("../judging/scorecard.json",import.meta.url),"utf8"));
const rationale=JSON.parse(readFileSync(new URL("../judging/criterion-rationale.json",import.meta.url),"utf8"));

test("criterion rationales track estimates and retain counterevidence",()=>{
 assert.equal(auditRationale(card.lotbridge.scores,rationale).length,4);
 const stale=structuredClone(rationale);stale.impact.estimate=9.5;
 assert.throws(()=>auditRationale(card.lotbridge.scores,stale),/stale rationale/);
 const missing=structuredClone(rationale);missing.design.limits=[];
 assert.throws(()=>auditRationale(card.lotbridge.scores,missing),/Incomplete/);
 const path=structuredClone(rationale);path.idea.support=['../README.md'];
 assert.throws(()=>auditRationale(card.lotbridge.scores,path),/Invalid rationale evidence/);
});
test("judge arithmetic, equal weights and unverified gate are explicit",()=>{
 assert.equal(mean([8,8,6.5,8]),7.625);
 for(const invalid of [[8,8,8],[8,8,8,11],[8,8,NaN,8]])assert.throws(()=>mean(invalid));
 const report=auditScorecard(card);
 assert.equal(report.eligibleScore,null);
 assert.equal(report.conditionalScore,7.9375);
 assert.deepEqual(report.alternateDoubleWeightByCriterion,[8.05,8,7.8,7.9]);
 const failed=structuredClone(card);failed.lotbridge.stageOne="fail";
 assert.equal(auditScorecard(failed).eligibleScore,null);
 const claimed=structuredClone(card);claimed.lotbridge.stageOne="pass";
 assert.throws(()=>auditScorecard(claimed),/cannot certify/);
 const missing=structuredClone(card);missing.lotbridge.evidence[0]="missing-evidence.md";
 assert.throws(()=>auditScorecard(missing));
 const duplicate=structuredClone(card);duplicate.lotbridge.evidence.push(duplicate.lotbridge.evidence[0]);
 assert.throws(()=>auditScorecard(duplicate));
 const outside=structuredClone(card);outside.lotbridge.evidence[0]="../README.md";
 assert.throws(()=>auditScorecard(outside));
});

test("historical comparison exposes overlapping assumptions and clips ranges",()=>{
 const r=comparisonStress([8,8,8,8],card.historical[1].projects);
 assert.equal(r[0].gap,0.25);assert.ok(r.every(x=>x.ordering==='overlap'));
 const edge=comparisonStress([10,10,10,10],[{name:'Low',scores:[0,0,0,0]}]);
 assert.deepEqual(edge[0].oursRange,[9.5,10]);assert.deepEqual(edge[0].historicalRange,[0,1]);
 assert.equal(edge[0].ordering,'ours higher throughout');
 assert.throws(()=>comparisonStress([8,8,8,8],[], -1));
});
test("historical placement disagreements and ties are counted",()=>{
 assert.deepEqual(concordance(card.historical[0].projects),{agree:2,disagree:1,ties:0,pairs:3});
 assert.deepEqual(concordance(card.historical[1].projects),{agree:2,disagree:0,ties:1,pairs:3});
 assert.throws(()=>concordance([{place:1,scores:[1,1,1,1]},{place:1,scores:[2,2,2,2]}]));
});
