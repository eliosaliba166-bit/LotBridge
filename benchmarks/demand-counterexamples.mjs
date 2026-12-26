import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import path from "node:path";
import {reasons} from "../planner.js";
import {verifyPair} from "../assessment.js";
const read=name=>JSON.parse(readFileSync(new URL("../research/givefood/"+name,import.meta.url),"utf8").replace(/^\uFEFF/,""));
export function demandCounterexamples(){
 const snapshot=read("requests.json"),cases=read("counterexamples.json");
 return cases.map(c=>{
  const r=snapshot.records[c.record];
  if(!r||!r.needs.split("\n").includes(c.requested)||(c.excess&&!r.excess.split("\n").includes(c.excess)))throw Error("Source text mismatch");
  const lot={id:"L",category:"Grains",cases:10,itemCode:c.candidate,evidence:"verified",
   packaging:"intact",recall:"clear",allergens:[],expires:"2027-04-01"};
  // Chickpeas are modeled as pulses in this constructed example.
  if(c.candidate==="chickpeas")lot.category="Pulses";
  const need={id:"R",category:lot.category,cases:10,minDays:0,transit:1,avoid:[],acceptedItems:c.accepted};
  const day="2027-01-08",baseline=reasons(lot,{...need,acceptedItems:undefined},day);
  const exact=reasons(lot,need,day),independent=verifyPair(lot,need,day);
  if(JSON.stringify(exact)!==JSON.stringify(independent))throw Error("Checker disagreement");
  if((exact.length===0)!==(c.decision==="allow"))throw Error("Unexpected decision");
  return {source:r.source,requested:c.requested,candidate:c.candidate,decision:c.decision,
   broadCategoryPasses:baseline.length===0,itemCheckPasses:exact.length===0};
 });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const rows=demandCounterexamples();
 console.log(JSON.stringify({scope:"Curated source-linked examples with hypothetical lots and manual interpretations",rows},null,2));
}
