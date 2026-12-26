import {fileURLToPath} from "node:url";
import path from "node:path";
import {plan,expiryFirstPlan} from "../planner.js";
import {verifyPair,assessProposal} from "../assessment.js";

// Independent Edmonds–Karp maximum-flow oracle. Compatibility comes from the
// independent proposal checker, and no costs or planner edges are reused.
export function maxFeasibleCases(lots,needs,day){
 // Site nodes enforce shared physical capacity independently of the planner.
 const sites=new Map();
 for(const n of needs){
  if(n.siteId===undefined&&n.siteCapacity===undefined)continue;
  if(typeof n.siteId!=='string'||!Number.isSafeInteger(n.siteCapacity)||n.siteCapacity<0)throw Error('Invalid site capacity');
  if(sites.has(n.siteId)&&sites.get(n.siteId).capacity!==n.siteCapacity)throw Error('Conflicting site capacity');
  if(!sites.has(n.siteId))sites.set(n.siteId,{capacity:n.siteCapacity,node:lots.length+needs.length+sites.size});
 }
 const N=lots.length+needs.length+sites.size+2,s=N-2,t=N-1;
 const cap=Array.from({length:N},()=>Array(N).fill(0));
 lots.forEach((l,i)=>{cap[s][i]=l.cases;needs.forEach((n,j)=>{
  if(!verifyPair(l,n,day).length)cap[i][lots.length+j]=Math.min(l.cases,n.cases);
 });});
 needs.forEach((n,j)=>cap[lots.length+j][n.siteId===undefined?t:sites.get(n.siteId).node]=n.cases);
 for(const site of sites.values())cap[site.node][t]=site.capacity;
 let total=0;
 while(true){
  const prev=Array(N).fill(-1),q=[s];prev[s]=s;
  for(let k=0;k<q.length&&prev[t]<0;k++)for(let v=0;v<N;v++)if(prev[v]<0&&cap[q[k]][v]>0){prev[v]=q[k];q.push(v);}
  if(prev[t]<0)return total;
  let flow=Infinity;
  for(let v=t;v!==s;v=prev[v])flow=Math.min(flow,cap[prev[v]][v]);
  for(let v=t;v!==s;v=prev[v]){cap[prev[v]][v]-=flow;cap[v][prev[v]]+=flow;}
  total+=flow;
 }
}

export function stressScenarios(count=120){
 let seed=0x74bd123;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
 const cats=["Grains","Pulses"],allergens=["gluten","milk","soy","nuts"];
 const day="2027-01-08";
 return Array.from({length:count},(_,trial)=>{
  const lots=Array.from({length:3+rand(10)},(_,i)=>({
   id:"L"+i,name:"Lot "+i,category:cats[rand(2)],cases:1+rand(60),
   expires:"2027-01-"+String(10+rand(22)).padStart(2,"0"),evidence:rand(7)?"verified":"pending",
   packaging:rand(12)?"intact":"unknown",recall:rand(14)?"clear":"held",
   allergens:rand(3)?[]:[allergens[rand(4)]],crossContact:rand(5)?"documented":"unknown",
   crossContactAllergens:rand(3)?[]:[allergens[rand(4)]]
  }));
  const needs=Array.from({length:2+rand(7)},(_,i)=>({
   id:"R"+i,name:"Receiver "+i,category:rand(3)?cats[rand(2)]:"Any",cases:1+rand(65),
   minDays:rand(12),transit:rand(4),avoid:rand(3)?[]:[allergens[rand(4)]],
   closedWeekdays:rand(3)?[]:[rand(7)],priority:1+rand(3)
  }));
  return {trial,day,lots,needs};
 });
}
export function stressReport(){
 const rows=stressScenarios().map(({trial,day,lots,needs})=>{
  const maximum=maxFeasibleCases(lots,needs,day);
  const results={priority:plan(lots,needs,day),coverage:plan(lots,needs,day,"coverage"),expiry:expiryFirstPlan(lots,needs,day)};
  const stats={};
  for(const [mode,result] of Object.entries(results)){
   const requested=needs.reduce((s,n)=>s+n.cases,0);
   const check=assessProposal({day,lots,needs,result:{...result,requested}});
   if(!check.passed||result.allocated>maximum)throw Error("Invalid result "+trial+" "+mode);
   const coverage=needs.map(n=>result.allocations.filter(a=>a.need===n.id).reduce((s,a)=>s+a.cases,0)/n.cases);
   stats[mode]={allocated:result.allocated,gap:maximum-result.allocated,minCoverage:Math.min(...coverage),
    priorityCases:result.allocations.reduce((s,a)=>s+a.cases*needs.find(n=>n.id===a.need).priority,0)};
  }
  return {trial,maximum,...stats};
 });
 const summary=Object.fromEntries(["priority","coverage","expiry"].map(mode=>[mode,{
  allocated:rows.reduce((s,r)=>s+r[mode].allocated,0),gapCases:rows.reduce((s,r)=>s+r[mode].gap,0),
  belowMaximum:rows.filter(r=>r[mode].gap>0).length,
  meanMinimumCoverage:rows.reduce((s,r)=>s+r[mode].minCoverage,0)/rows.length
 }]));
 return {scope:"Seeded synthetic stress cases; no field outcomes",seed:"0x74bd123",scenarios:rows.length,
  maximum:rows.reduce((s,r)=>s+r.maximum,0),summary,rows};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 console.log(JSON.stringify(stressReport(),null,2));
}
