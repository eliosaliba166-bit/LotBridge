import test from "node:test";
import assert from "node:assert/strict";
import {assessProposal,decisionBrief} from "../assessment.js";
import {getBoard,resetBoard,previewReview} from "../state.js";
test("assessment verifies a proposal and identifies corrupt matches",()=>{
 resetBoard();const b=getBoard();
 assert.equal(assessProposal(b).passed,true);
 const bad=structuredClone(b);bad.result.allocations[0].cases=100000;
 const report=assessProposal(bad);
 assert.equal(report.passed,false);assert.ok(report.issues.some(x=>x.includes("exceeds")));
 assert.ok(report.issues.some(x=>x.includes("total")));
 const unknown=structuredClone(b);unknown.result.allocations.push({lot:"missing",need:"missing",cases:1});
 assert.ok(assessProposal(unknown).issues.includes("Unknown source or receiver"));
});

test("decision brief ranks simulated gains without changing the board",()=>{
 const before=getBoard(),brief=decisionBrief(before,previewReview);
 assert.equal(brief.kind,"review");
 assert.equal(brief.gain,previewReview(brief.id).allocated-before.result.allocated);
 for(const id of before.result.held)assert.ok(brief.gain>=previewReview(id).allocated-before.result.allocated);
 assert.deepEqual(getBoard(),before);
 assert.deepEqual(decisionBrief({result:{held:[],requested:10,allocated:7}},()=>{throw Error()}),{kind:"unfilled",unfilled:3});
 assert.deepEqual(decisionBrief({result:{held:[],requested:10,allocated:10}},()=>{throw Error()}),{kind:"complete"});
 assert.deepEqual(decisionBrief({result:{held:["B","A"],allocated:5}},()=>({allocated:5})),{kind:"review",id:"A",gain:0});
});

test("hard-blocked lots never become review recommendations",()=>{
 const board={lots:[{id:"A",packaging:"damaged",recall:"unknown"},{id:"B",packaging:"intact",recall:"clear"}],
  result:{held:["A","B"],allocated:0,requested:10}};
 const calls=[];
 assert.deepEqual(decisionBrief(board,id=>{calls.push(id);return {allocated:4};}),{kind:"review",id:"B",gain:4});
 assert.deepEqual(calls,["B"]);
 board.result.held=["A"];
 assert.deepEqual(decisionBrief(board,()=>{throw Error("Blocked review");}),{
  kind:"hold",id:"A",blockers:["Packaging damaged or unknown","Recall status held or unknown"]});
});
