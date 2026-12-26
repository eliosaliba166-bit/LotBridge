import {readFileSync,statSync} from "node:fs";
import {fileURLToPath} from "node:url";
import path from "node:path";
import {verifyRun} from "./evidence-contract.mjs";
const root=fileURLToPath(new URL("../",import.meta.url));
export function mean(scores){
 if(!Array.isArray(scores)||scores.length!==4||scores.some(x=>!Number.isFinite(x)||x<0||x>10))throw Error("Four scores from 0 to 10 required");
 return scores.reduce((a,b)=>a+b,0)/4;
}
export function concordance(projects){
 if(!Array.isArray(projects)||projects.length<2||projects.some(p=>!Number.isInteger(p.place)||p.place<1)||new Set(projects.map(p=>p.place)).size!==projects.length)throw Error("Distinct published places required");
 let agree=0,disagree=0,ties=0;
 for(let i=0;i<projects.length;i++)for(let j=i+1;j<projects.length;j++){
  const a=projects[i],b=projects[j],predicted=Math.sign(mean(a.scores)-mean(b.scores)),actual=Math.sign(b.place-a.place);
  if(!actual)throw Error("Distinct published places required");
  if(!predicted)ties++;else if(predicted===actual)agree++;else disagree++;
 }
 return {agree,disagree,ties,pairs:agree+disagree+ties};
}
// Assumption stress test only. These bounds are not statistical confidence intervals.
export function comparisonStress(ours,projects,ourRadius=0.5,historyRadius=1){
 if(![ourRadius,historyRadius].every(x=>Number.isFinite(x)&&x>=0&&x<=10))throw Error("Invalid stress radius");
 const range=(s,r)=>[Math.max(0,s-r),Math.min(10,s+r)],oursMean=mean(ours),oursRange=range(oursMean,ourRadius);
 return projects.map(p=>{
  const estimate=mean(p.scores),historicalRange=range(estimate,historyRadius);
  return {name:p.name,estimate,gap:oursMean-estimate,oursRange,historicalRange,
   ordering:oursRange[0]>historicalRange[1]?"ours higher throughout":oursRange[1]<historicalRange[0]?"historical higher throughout":"overlap"};
 });
}
export function auditRationale(scores,notes,exists=file=>statSync(path.join(root,file)).isFile()){
 const criteria=["technology","design","impact","idea"];
 mean(scores);
 if(!notes||JSON.stringify(Object.keys(notes).sort())!==JSON.stringify([...criteria].sort()))throw Error("Four criterion rationales required");
 for(const [index,key] of criteria.entries()){
  const n=notes[key];
  if(!n||n.estimate!==scores[index]||typeof n.assessment!=="string"||!n.assessment.trim()||
   !Array.isArray(n.support)||!n.support.length||new Set(n.support).size!==n.support.length||
   !Array.isArray(n.limits)||!n.limits.length||n.limits.some(x=>typeof x!=="string"||!x.trim()))throw Error("Incomplete or stale rationale: "+key);
  for(const file of n.support){
   if(typeof file!=="string"||!/^docs\/[A-Za-z0-9_-]+\.md$/.test(file)||!exists(file))throw Error("Invalid rationale evidence: "+key);
  }
 }
 return criteria.map((criterion,index)=>({criterion,estimate:scores[index],assessment:notes[criterion].assessment,
  support:notes[criterion].support,limits:notes[criterion].limits}));
}
export function auditScorecard(card){
 if(card.version!==1||JSON.stringify(card.criteria)!==JSON.stringify(["technology","design","impact","idea"]))throw Error("Unexpected rubric");
 const l=card.lotbridge,score=mean(l.scores);
 if(!["pass","fail","unverified"].includes(l.stageOne)||!Array.isArray(l.evidence)||l.evidence.length<4||
    new Set(l.evidence).size!==l.evidence.length||!Array.isArray(l.limits)||l.limits.length!==4||
    l.limits.some(x=>typeof x!=="string"||!x.trim()))throw Error("Incomplete evidence");
 // This internal scorecard cannot establish the organizer's public decision.
 if(l.stageOne==="pass")throw Error("An internal scorecard cannot certify official conformance");
 for(const file of l.evidence){
  if(typeof file!=="string"||!/^docs\/[A-Za-z0-9_-]+\.md$/.test(file))throw Error("Invalid evidence path");
  let found=false;try{found=statSync(path.join(root,file)).isFile();}catch{}
  if(!found)throw Error("Missing evidence: "+file);
 }
 const sensitivity=l.scores.map((_,i)=>mean(l.scores.map((v,j)=>i===j?Math.max(0,v-1):v)));
 // Alternative weights are sensitivity checks only. The official criteria
 // have equal weights.
 const doubleWeight=l.scores.map(v=>(score*4+v)/5);
 const history=card.historical.map(h=>({name:h.name,...concordance(h.projects)}));
 const rationale=JSON.parse(readFileSync(new URL("./criterion-rationale.json",import.meta.url),"utf8"));
 return {conditionalScore:score,stageOne:l.stageOne,eligibleScore:null,criterionRationale:auditRationale(l.scores,rationale),
  onePointReductionByCriterion:sensitivity,alternateDoubleWeightByCriterion:doubleWeight,history,
  historicalStress:card.historical.map(h=>({name:h.name,assumedRadii:[0.5,1],comparisons:comparisonStress(l.scores,h.projects)}))};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const card=JSON.parse(readFileSync(new URL("./scorecard.json",import.meta.url),"utf8"));
 console.log(JSON.stringify({...auditScorecard(card),boundLocalEvidence:verifyRun()},null,2));
}
