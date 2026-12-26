import {readFile} from "node:fs/promises";
const iso=(day,offset)=>new Date(Date.parse(day+"T00:00:00Z")+offset*86400000).toISOString().slice(0,10);
// Reproduce the quantity benchmark's synthetic policies for a policy comparison.
export async function foodgoScenarios(){
 const csv=await readFile(new URL("./foodgo-quantities.csv",import.meta.url),"utf8");
 const ambient=csv.trim().split(/\r?\n/).slice(1).map(line=>{
  const [id,quantity,perishable]=line.split(",");
  if(!/^\d+$/.test(id)||!/^\d+$/.test(quantity)||!["true","false"].includes(perishable))throw Error("Invalid row");
  return {id:Number(id),quantity:Number(quantity),perishable:perishable==="true"};
 }).filter(r=>!r.perishable);
 const scenarios=[];
 for(let start=0;start<ambient.length;start+=12){
  const day=iso("2027-01-08",scenarios.length%7);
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
  scenarios.push({day,lots,needs});
 }
 return scenarios;
}
