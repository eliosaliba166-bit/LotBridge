import {fileURLToPath} from "node:url";
import path from "node:path";
import {plan,reasons} from "../planner.js";
import {verifyPair,assessProposal} from "../assessment.js";
import {maxFeasibleCases} from "./flow-stress.mjs";

// Reproducible synthetic combinations. No field outcomes are represented.
export function constraintStress(count=300){
 let seed=0x6d2b79f5;
 const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;};
 const items=["rice","pasta","oats","lentils"],allergens=["milk","wheat","gluten","peanuts","sesame","soy"];
 const day="2027-01-08";
 let pairs=0,blocked=0,maximum=0,priority=0,coverage=0,priorityGaps=0,coverageGaps=0;
 for(let trial=0;trial<count;trial++){
  const lots=Array.from({length:2+rand(11)},(_,i)=>{
   const item=rand(items.length),documented=rand(5)!==0;
   return {id:"L"+i,name:"Lot "+i,category:item===3?"Pulses":"Grains",cases:1+rand(40),
    expires:"2027-02-"+String(1+rand(27)).padStart(2,"0"),evidence:rand(8)?"verified":"pending",
    packaging:rand(15)?"intact":"unknown",recall:rand(15)?"clear":"held",
    itemCode:rand(8)?items[item]:undefined,allergens:rand(3)?[]:[allergens[rand(allergens.length)]],
    crossContact:documented?"documented":"unknown",
    crossContactAllergens:documented&&rand(3)===0?[allergens[rand(allergens.length)]]:[]};
  });
  const needs=Array.from({length:2+rand(7)},(_,i)=>{
   const item=rand(items.length),start=480+rand(5)*60;
   return {id:"R"+i,name:"Receiver "+i,category:rand(3)?"Any":item===3?"Pulses":"Grains",
    cases:1+rand(45),minDays:rand(20),transit:rand(4),priority:1+rand(3),
    avoid:rand(3)?[]:[allergens[rand(allergens.length)]],closedWeekdays:rand(3)?[]:[rand(7)],
    acceptedItems:rand(3)?undefined:[items[item]],arrivalMinute:rand(9)?540+rand(8)*60:null,
    receivingWindows:rand(3)?undefined:[{day:rand(7),start,end:start+120},{day:rand(7),start:540,end:1020}]};
  });
  for(const l of lots)for(const n of needs){
   const a=[...reasons(l,n,day)].sort(),b=[...verifyPair(l,n,day)].sort();
   if(JSON.stringify(a)!==JSON.stringify(b))throw Error("Checker disagreement at "+trial+" "+l.id+" "+n.id);
   pairs++;if(a.length)blocked++;
  }
  const max=maxFeasibleCases(lots,needs,day);maximum+=max;
  for(const mode of ["priority","coverage"]){
   const result=plan(lots,needs,day,mode),check=assessProposal({day,lots,needs,result});
   if(!check.passed||result.allocated>max)throw Error("Invalid proposal at "+trial+" "+mode);
   if(mode==="priority"){priority+=result.allocated;if(result.allocated<max)priorityGaps++;}
   else{coverage+=result.allocated;if(result.allocated<max)coverageGaps++;}
  }
 }
 return {scope:"Synthetic combinations only",seed:"0x6d2b79f5",scenarios:count,pairs,blocked,maximum,
  priority,coverage,priorityScenariosBelowMaximum:priorityGaps,coverageScenariosBelowMaximum:coverageGaps};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(constraintStress(),null,2));
