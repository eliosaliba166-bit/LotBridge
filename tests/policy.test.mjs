import test from "node:test";
import assert from "node:assert/strict";
import {plan,reasons} from "../planner.js";
import {getBoard,resetBoard,previewPolicy,setPolicy,previewCapacity} from "../state.js";
import {assessProposal} from "../assessment.js";
import {makeAudit} from "../audit.js";

test("coverage policy previews a real tradeoff without mutating the draft",()=>{
 resetBoard();const before=getBoard(),p=previewPolicy("coverage");
 assert.deepEqual(getBoard(),before);
 assert.equal(p.after,104);
 assert.equal(p.receivers.find(r=>r.id==="R-03").after,37);
 assert.equal(p.receivers.find(r=>r.id==="R-02").after,27);
 setPolicy("coverage");const b=getBoard();
 assert.equal(assessProposal(b).passed,true);
 assert.equal(makeAudit(b).policy,"lotbridge-policy/2-coverage");
 assert.equal(previewCapacity(b.needs[0].id,0).result.policy.includes("coverage bands"),true);
 setPolicy("priority");assert.equal(makeAudit(getBoard()).policy,"lotbridge-policy/1");
 assert.throws(()=>setPolicy("unknown"));resetBoard();
});
test("both policies obey compatibility and capacity across shortages",()=>{
 const lots=[{id:"a",cases:5,category:"Grains",expires:"2027-02-01",evidence:"verified",allergens:[]}];
 const needs=[{id:"a",cases:5,category:"Any",minDays:1,transit:0,avoid:[],priority:3},{id:"b",cases:5,category:"Any",minDays:1,transit:0,avoid:[],priority:1}];
 for(const mode of ["priority","coverage"]){
  const result=plan(lots,needs,"2027-01-01",mode);
  assert.equal(result.allocated,5);
  assert.equal(assessProposal({lots,needs,day:"2027-01-01",result}).passed,true);
  if(mode==="coverage")assert.ok(result.allocations.some(a=>a.need==="b"));
 }
});

test("coverage-band solver matches exhaustive small-instance objective",()=>{
 let seed=12345;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
 for(let trial=0;trial<60;trial++){
  const lots=Array.from({length:3},(_,i)=>({id:"L"+i,cases:rand(3),category:rand(2)?"Grains":"Pulses",expires:"2027-02-0"+(1+rand(5)),evidence:rand(5)?"verified":"pending",allergens:[]}));
  const needs=Array.from({length:2},(_,i)=>({id:"N"+i,cases:rand(4),category:["Any","Grains","Pulses"][rand(3)],minDays:1,transit:0,avoid:[],priority:1+rand(3)}));
  const ordered=[...lots].sort((a,b)=>a.expires.localeCompare(b.expires)||a.id.localeCompare(b.id));
  const rank=new Map(ordered.map((l,i)=>[l.id,i]));
  const utility=(n,q)=>{
   let value=0;
   for(let unit=1;unit<=q;unit++){
    let band=0;while(unit>Math.ceil(n.cases*(band+1)/10)&&band<9)band++;
    value+=40000+(10-band)*10000+n.priority*100;
   }
   return value;
  };
  const edges=lots.flatMap((l,i)=>needs.flatMap((n,j)=>reasons(l,n,"2027-01-01").length?[]:[{i,j}]));
  const supply=lots.map(l=>l.cases),used=needs.map(()=>0);
  function best(k,cost){
   if(k===edges.length)return [used.reduce((a,b)=>a+b,0),cost+needs.reduce((sum,n,j)=>sum+utility(n,used[j]),0)];
   const {i,j}=edges[k],limit=Math.min(supply[i],needs[j].cases-used[j]);let max=[-1,-Infinity];
   for(let q=0;q<=limit;q++){
    supply[i]-=q;used[j]+=q;const candidate=best(k+1,cost-q*rank.get(lots[i].id)*10);
    if(candidate[0]>max[0]||(candidate[0]===max[0]&&candidate[1]>max[1]))max=candidate;
    supply[i]+=q;used[j]-=q;
   }
   return max;
  }
  const result=plan(lots,needs,"2027-01-01","coverage");
  const actual=needs.reduce((sum,n)=>sum+utility(n,result.allocations.filter(a=>a.need===n.id).reduce((v,a)=>v+a.cases,0)),0)-result.allocations.reduce((sum,a)=>sum+a.cases*rank.get(a.lot)*10,0);
  assert.deepEqual([result.allocated,actual],best(0,0),"trial "+trial);
 }
});
