import test from "node:test";
import assert from "node:assert/strict";
import {plan,reasons,daysBetween,expiryFirstBaseline,nextCompatibleDay} from "../planner.js";
import {initial,clone} from "../data.js";
import {getBoard,checkPair,setEvidence,setDay,resetBoard,applyPeerProfile,previewReview,previewCapacity,setCapacity} from "../state.js";
import {readFile} from "node:fs/promises";
import {AgentNetwork,validateNetwork} from "../runtime/kernel.js";
import {makeAudit,digestAudit} from "../audit.js";
const lot=(id,cases=3,extra={})=>({id,cases,category:"Grains",expires:"2027-02-01",evidence:"verified",allergens:[],crossContact:"documented",crossContactAllergens:[],...extra});
const need=(id,cases=3,extra={})=>({id,cases,category:"Any",minDays:5,transit:1,avoid:[],priority:2,...extra});
const day="2027-01-01";
test("synthetic baseline exposes order-sensitive allocation",()=>{
 const {lots,needs,day}=initial;
 assert.equal(expiryFirstBaseline(lots,needs,day),76);
 assert.equal(plan(lots,needs,day).allocated,104);
});
test("small allocations match an exhaustive objective oracle",()=>{
 let seed=8421;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
 for(let trial=0;trial<80;trial++){
  const lots=Array.from({length:3},(_,i)=>lot("l"+i,rand(3),{
   category:rand(2)?"Grains":"Pulses",expires:"2027-02-0"+(1+rand(5)),
   allergens:rand(2)?["gluten"]:[],evidence:rand(5)?"verified":"pending"}));
  const needs=Array.from({length:2},(_,i)=>need("n"+i,rand(3),{
   category:["Any","Grains","Pulses"][rand(3)],avoid:rand(2)?["gluten"]:[],priority:1+rand(3)}));
  const order=[...lots].sort((a,b)=>a.expires.localeCompare(b.expires)||a.id.localeCompare(b.id));
  const rank=new Map(order.map((l,i)=>[l.id,i]));
  const edges=lots.flatMap((l,i)=>needs.flatMap((n,j)=>reasons(l,n,day).length?[]:[{i,j,value:n.priority*10000-rank.get(l.id)*10}]));
  const supply=lots.map(l=>l.cases),demand=needs.map(n=>n.cases);
  function best(k){
   if(k===edges.length)return [0,0];
   const {i,j,value}=edges[k],limit=Math.min(supply[i],demand[j]);let result=[-1,-Infinity];
   for(let q=0;q<=limit;q++){
    supply[i]-=q;demand[j]-=q;const tail=best(k+1),candidate=[q+tail[0],q*value+tail[1]];
    if(candidate[0]>result[0]||(candidate[0]===result[0]&&candidate[1]>result[1]))result=candidate;
    supply[i]+=q;demand[j]+=q;
   }
   return result;
  }
  const result=plan(lots,needs,day),actual=result.allocations.reduce((sum,a)=>sum+a.cases*(needs.find(n=>n.id===a.need).priority*10000-rank.get(a.lot)*10),0);
  assert.deepEqual([result.allocated,actual],best(0),"trial "+trial);
 }
});
test("date math uses UTC and rejects invalid dates",()=>{assert.equal(daysBetween(day,"2027-01-08"),7);assert.throws(()=>daysBetween(day,"2027-02-30"));});
test("pending evidence blocks allocation",()=>{assert.equal(plan([lot("a",4,{evidence:"pending"})],[need("b")],day).allocated,0);});
test("allergens, category and arrival life are enforced",()=>{assert.deepEqual(reasons(lot("a",3,{allergens:["gluten"],expires:"2027-01-05"}),need("b",3,{category:"Pulses",avoid:["gluten"]}),day),["Category mismatch","Excluded allergen","Insufficient days on arrival"]);});
test("exact shelf life threshold is accepted",()=>{assert.equal(plan([lot("a",3,{expires:"2027-01-07"})],[need("b")],day).allocated,3);});
test("receiver closure blocks the calculated arrival day",()=>{
 const l=lot("a");
 const n=need("b",3,{closedWeekdays:[0]});
 assert.deepEqual(reasons(l,n,"2027-01-09"),["Receiver closed on arrival"]);
 assert.equal(plan([l],[n],"2027-01-09").allocated,0);
 assert.equal(plan([l],[n],"2027-01-08").allocated,3);
});
test("hypothetical dates recheck all constraints and respect the horizon",()=>{
 const l=lot("a"),n=need("b",3,{closedWeekdays:[0]});
 assert.equal(nextCompatibleDay(l,n,"2027-01-09"),"2027-01-10");
 assert.equal(nextCompatibleDay(l,n,"2027-01-08"),"2027-01-08");
 assert.equal(nextCompatibleDay({...l,evidence:"pending"},n,"2027-01-09"),null);
 assert.equal(nextCompatibleDay(l,{...n,closedWeekdays:[0,1,2,3,4,5,6]},"2027-01-09"),null);
 assert.throws(()=>nextCompatibleDay(l,n,"2027-01-09",31));
});
test("scarce compatible inventory is preserved for constrained demand",()=>{const r=plan([lot("a",3),lot("b",3,{category:"Pulses"})],[need("flex"),need("grain",3,{category:"Grains"})],day);assert.equal(r.allocated,6);assert.equal(r.allocations.find(x=>x.need==="grain").lot,"a");});
test("higher priority demand wins when inventory is scarce",()=>{const r=plan([lot("a",3)],[need("low",3,{priority:1}),need("high",3,{priority:3})],day);assert.equal(r.allocations[0].need,"high");});
test("earlier expiry is preferred at equal priority",()=>{const r=plan([lot("late"),lot("early",3,{expires:"2027-01-15"})],[need("n")],day);assert.equal(r.allocations[0].lot,"early");});
test("rejects duplicate IDs and invalid quantities",()=>{assert.throws(()=>plan([lot("x"),lot("x")],[],day));assert.throws(()=>plan([lot("x",-1)],[],day));assert.throws(()=>plan([],[need("n",1,{priority:9})],day));});
test("empty input returns an empty plan",()=>assert.equal(plan([],[],day).allocated,0));
test("scenario changes and reset use the same state",()=>{resetBoard();const before=getBoard().result.allocated;setEvidence("L-107","verified");assert.ok(getBoard().result.allocated>before);assert.equal(checkPair("L-107","R-03").eligible,true);setDay("2028-01-01");assert.equal(getBoard().result.allocated,0);resetBoard();assert.equal(getBoard().result.allocated,before);});
test("unknown pair is rejected",()=>assert.equal(checkPair("missing","R-01").ok,false));
test("review preview does not mutate the board",()=>{resetBoard();const before=getBoard();assert.ok(previewReview("L-107").allocated>before.result.allocated);assert.deepEqual(getBoard(),before);});
test("peer profile changes are validated and tracked",()=>{resetBoard();const n=getBoard().needs[2];assert.throws(()=>applyPeerProfile({...n,cases:-1},"demo"));applyPeerProfile({...n,cases:12},"demo");assert.equal(getBoard().needs[2].cases,12);assert.equal(getBoard().peerImports[n.id].source,"demo");resetBoard();});
test("audit records constraints and detects changed payload",async()=>{resetBoard();const a=makeAudit(getBoard());assert.equal(a.checks.length,12);const before=await digestAudit(a);a.allocations[0].cases++;assert.notEqual(await digestAudit(a),before);});
test("randomized plans respect capacity and all constraints",()=>{let seed=451;const rnd=n=>{seed=(seed*1664525+1013904223)>>>0;return seed%n;};for(let k=0;k<100;k++){
 const lots=Array.from({length:4},(_,i)=>lot("l"+i,rnd(7),{category:rnd(2)?"Grains":"Pulses",evidence:rnd(5)?"verified":"pending",allergens:rnd(2)?["gluten"]:[]}));
 const needs=Array.from({length:3},(_,i)=>need("n"+i,rnd(7),{category:["Any","Grains","Pulses"][rnd(3)],avoid:rnd(2)?["gluten"]:[],priority:1+rnd(3)}));
 const r=plan(lots,needs,day);
 for(const l of lots)assert.ok(r.allocations.filter(a=>a.lot===l.id).reduce((s,a)=>s+a.cases,0)<=l.cases);
 for(const n of needs)assert.ok(r.allocations.filter(a=>a.need===n.id).reduce((s,a)=>s+a.cases,0)<=n.cases);
 for(const a of r.allocations)assert.deepEqual(reasons(lots.find(l=>l.id===a.lot),needs.find(n=>n.id===a.need),day),[]);
}});
for(const [name,file] of [["lotbridge","../lotbridge.network.json"],["receiver","../receiver/receiver.network.json"]]){
 test(name+" validates with reference kernel",async()=>{const config=JSON.parse(await readFile(new URL(file,import.meta.url),"utf8"));const net=new AgentNetwork(config,name);assert.deepEqual(validateNetwork(net).errors,[]);assert.ok(net.findFrontMan());});
}


test("capacity preview is non-mutating and applied overrides are auditable",()=>{
 resetBoard();const before=getBoard(),id=before.needs[0].id;
 const p=previewCapacity(id,0);
 assert.deepEqual(getBoard(),before);
 assert.equal(p.receivers.find(n=>n.id===id).after,0);
 setCapacity(id,0);const changed=getBoard();
 assert.equal(changed.result.allocated,p.after);
 assert.equal(changed.capacityOverrides[0].id,id);
 assert.equal(makeAudit(changed).capacityOverrides[0].scenarioCases,0);
 setCapacity(id,p.previous);assert.deepEqual(getBoard().capacityOverrides,[]);
 assert.throws(()=>previewCapacity(id,-1));assert.throws(()=>previewCapacity("missing",1));resetBoard();
});
