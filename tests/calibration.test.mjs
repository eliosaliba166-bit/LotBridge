import test from "node:test";
import assert from "node:assert/strict";
import {calibrate} from "../judging/calibrate.mjs";

const criteria=["technology","design","impact","idea"];
const rating=(caseId,reviewerId,gate,score)=>({
 caseId,reviewerId,gate,scores:score===null?null:[score,score,score,score],
 evidence:["tech","design","impact","idea"]
});
const sheet=ratings=>({version:1,criteria,ratings});

test("calibration exposes rank reversals, gate disagreement and signed bias",()=>{
 const result=calibrate(sheet([
  rating("A","r1","pass",8),rating("A","r2","pass",6),
  rating("B","r1","pass",7),rating("B","r2","pass",9),
  rating("C","r1","fail",null),rating("C","r2","unverified",null)
 ]));
 const pair=result.pairs[0];
 assert.equal(pair.sharedCases,3);
 assert.equal(pair.scoredCases,2);
 assert.equal(pair.gateDisagreements,1);
 assert.equal(pair.meanAbsoluteScoreDifference,2);
 assert.equal(pair.criteria[0].meanSignedDifference,0);
 assert.deepEqual(pair.rankingPairs,{agree:0,disagree:1,ties:0});
});

test("missing reviews and unverified gates never count as eligible rankings",()=>{
 const result=calibrate(sheet([
  rating("A","r1","pass",8),rating("A","r2","unverified",8),
  rating("B","r1","pass",7),rating("B","r2","pass",7),
  rating("C","r3","pass",10)
 ]));
 assert.equal(result.pairs.length,1);
 assert.equal(result.pairs[0].jointlyPassingScoredCases,1);
 assert.deepEqual(result.pairs[0].rankingPairs,{agree:0,disagree:0,ties:0});
 assert.equal(calibrate(sheet([])).pairs.length,0);
});

test("malformed and duplicate reviews are rejected",()=>{
 const a=rating("A","r1","pass",8);
 assert.throws(()=>calibrate(sheet([a,a])));
 assert.throws(()=>calibrate(sheet([{...a,scores:[8,8,8,11]}])));
 assert.throws(()=>calibrate(sheet([{...a,evidence:[]}])));
 assert.throws(()=>calibrate(sheet([{...a,reviewerId:"personal name"}])));
 assert.throws(()=>calibrate({...sheet([a]),criteria:[...criteria].reverse()}));
});
