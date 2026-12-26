import test from "node:test";
import assert from "node:assert/strict";
import {flowGeometry,flowDiagram} from "../flow.js";

test("full-size flow stays within distinct rows and conserves link widths",()=>{
 const lots=Array.from({length:12},(_,i)=>({id:"L"+i,name:"Lot "+i}));
 const needs=Array.from({length:8},(_,i)=>({id:"R"+i,name:"Receiver "+i}));
 const allocations=lots.flatMap((l,i)=>needs.map((n,j)=>({lot:l.id,need:n.id,cases:1+(i+j)%13})));
 const g=flowGeometry(lots,needs,allocations);
 assert.equal(g.height,576);
 for(const rows of [g.sources,g.targets]){
  for(const n of rows){assert.ok(n.y-n.height/2>=0);assert.ok(n.y+n.height/2<=g.height);assert.ok(n.height<=28.000001);}
  for(let i=1;i<rows.length;i++)assert.ok(rows[i].y-rows[i].height/2>rows[i-1].y+rows[i-1].height/2);
 }
 for(const a of g.links){
  const l=g.sources.find(n=>n.id===a.lot),r=g.targets.find(n=>n.id===a.need);
  assert.ok(a.y1-a.width/2>=l.y-l.height/2-1e-8&&a.y1+a.width/2<=l.y+l.height/2+1e-8);
  assert.ok(a.y2-a.width/2>=r.y-r.height/2-1e-8&&a.y2+a.width/2<=r.y+r.height/2+1e-8);
 }
});
test("diagram escapes labels and retains full names in titles",()=>{
 const html=flowDiagram({lots:[{id:"L",name:"<script>Very long label here"}],needs:[],result:{allocations:[]}});
 assert.ok(!html.includes("<script>"));assert.ok(html.includes("&lt;script&gt;"));assert.ok(html.includes("…"));
});
