import {readFile} from "node:fs/promises";
import {plan,expiryFirstPlan} from "../planner.js";
import {createHash} from "node:crypto";
const csv=await readFile(new URL("./foodgo-quantities.csv",import.meta.url),"utf8");
const rows=csv.trim().split(/\r?\n/).slice(1).map(line=>{
 const [id,quantity,perishable]=line.split(",");
 if(!/^\d+$/.test(id)||!/^\d+$/.test(quantity)||!["true","false"].includes(perishable))throw Error("Invalid row");
 return {id:Number(id),quantity:Number(quantity),perishable:perishable==="true"};
});
const ambient=rows.filter(r=>!r.perishable);
const iso=(day,offset)=>new Date(Date.parse(day+"T00:00:00Z")+offset*86400000).toISOString().slice(0,10);
const scenarios=[];
for(let start=0;start<ambient.length;start+=12){
 const day=iso("2027-01-08",scenarios.length%7);
 // Only ID and quantity come from FoodGo. All policy fields below are synthetic.
 const lots=ambient.slice(start,start+12).map(r=>({
  id:"F-"+r.id,cases:r.quantity,category:r.id%3?"Grains":"Pulses",
  expires:iso(day,15+r.id%31),evidence:r.id%11?"verified":"pending",
  crossContact:"documented",crossContactAllergens:[],allergens:r.id%4===0?["gluten"]:[]
 }));
 const needs=[
  {id:"N1",category:"Grains",cases:8,minDays:18,transit:2,avoid:[],priority:3},
  {id:"N2",category:"Pulses",cases:6,minDays:16,transit:2,avoid:[],priority:2},
  {id:"N3",category:"Any",cases:8,minDays:14,transit:1,avoid:["gluten"],closedWeekdays:[0],priority:2},
  {id:"N4",category:"Any",cases:5,minDays:20,transit:3,avoid:[],priority:1}
 ];
 const proposed=plan(lots,needs,day),baseline=expiryFirstPlan(lots,needs,day);
 const ordered=[...lots].sort((a,b)=>a.expires.localeCompare(b.expires)||a.id.localeCompare(b.id));
 const rank=new Map(ordered.map((l,i)=>[l.id,i]));
 const objective=allocations=>allocations.reduce((sum,a)=>sum+a.cases*(needs.find(n=>n.id===a.need).priority*10000-rank.get(a.lot)*10),0);
 scenarios.push({scenario:scenarios.length+1,sourceOrders:lots.length,units:lots.reduce((s,l)=>s+l.cases,0),requested:proposed.requested,proposed:proposed.allocated,baseline:baseline.allocated,proposedObjective:objective(proposed.allocations),baselineObjective:objective(baseline.allocations)});
}
const sum=k=>scenarios.reduce((s,r)=>s+r[k],0);
const result={source:"FoodGo Test Dataset, Rubinstein 2020, CC BY 4.0",inputSha256:createHash("sha256").update(csv).digest("hex"),sourceRows:rows.length,nonperishableRows:ambient.length,scenarioCount:scenarios.length,units:sum("units"),requested:sum("requested"),proposed:sum("proposed"),baseline:sum("baseline"),higher:scenarios.filter(r=>r.proposed>r.baseline).length,equal:scenarios.filter(r=>r.proposed===r.baseline).length,lower:scenarios.filter(r=>r.proposed<r.baseline).length,proposedObjective:sum("proposedObjective"),baselineObjective:sum("baselineObjective"),objectiveHigher:scenarios.filter(r=>r.proposedObjective>r.baselineObjective).length,objectiveEqual:scenarios.filter(r=>r.proposedObjective===r.baselineObjective).length,objectiveLower:scenarios.filter(r=>r.proposedObjective<r.baselineObjective).length,scenarios};
console.log(JSON.stringify(result,null,2));

