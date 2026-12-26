import {plan} from '../planner.js';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {maxFeasibleCases} from './flow-stress.mjs';

// Tiny, fully enumerated problems. The compatibility matrix is generated first
// and is the oracle's input. It never calls the planner or its checker.
export function exactFixture(seed){
 let state=seed>>>0;
 const rand=n=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n;};
 const L=1+rand(3),N=1+rand(3),day='2027-01-08';
 const ranks=Array.from({length:L},(_,i)=>i);
 for(let i=L-1;i>0;i--){const j=rand(i+1);[ranks[i],ranks[j]]=[ranks[j],ranks[i]];}
 const lots=ranks.map((rank,i)=>({id:'L'+i,name:'Lot '+i,category:'Grains',itemCode:'item'+i,
  cases:1+rand(3),expires:'2027-02-0'+(rank+1),evidence:'verified',packaging:'intact',recall:'clear',
  allergens:[],crossContact:'documented',crossContactAllergens:[]}));
 const matrix=lots.map(()=>Array.from({length:N},()=>Boolean(rand(2))));
 const siteCapacity=rand(6),needs=Array.from({length:N},(_,j)=>({id:'R'+j,name:'Receiver '+j,
  category:'Grains',cases:1+rand(3),minDays:0,transit:0,avoid:[],closedWeekdays:[],priority:1+rand(3),
  acceptedItems:lots.filter((_,i)=>matrix[i][j]).map(l=>l.itemCode),
  ...(rand(3)?{siteId:'SHARED',siteCapacity}:{})}));
 return {day,lots,needs,matrix,ranks};
}

// Score one unit at a time from the published policy's numerical weights.
// This formula is deliberately separate from the network graph construction.
function score(f,mode,lotUse,needUse){
 let value=0;
 for(let i=0;i<lotUse.length;i++)value-=10*f.ranks[i]*lotUse[i];
 for(let j=0;j<needUse.length;j++)for(let unit=1;unit<=needUse[j];unit++){
  const n=f.needs[j];
  value+=mode==='priority'?10000*n.priority:40000+(10-Math.floor(10*(unit-1)/n.cases))*10000+100*n.priority;
 }
 return value;
}

export function enumerateOptimum(f,mode){
 if(!['priority','coverage'].includes(mode))throw Error('Unknown policy');
 const left=f.lots.map(l=>l.cases),right=f.needs.map(n=>n.cases),usedL=left.map(()=>0),usedN=right.map(()=>0);
 const siteUsed=new Map();let best=-Infinity,leaves=0,maxCases=-1;
 function visit(pair){
  if(pair===left.length*right.length){
   leaves++;const total=usedN.reduce((a,b)=>a+b,0),value=score(f,mode,usedL,usedN);
   if(total>maxCases){maxCases=total;best=value;}else if(total===maxCases)best=Math.max(best,value);
   return;
  }
  const i=Math.floor(pair/right.length),j=pair%right.length,n=f.needs[j],site=n.siteId;
  const cap=site===undefined?Infinity:n.siteCapacity-(siteUsed.get(site)||0);
  const max=f.matrix[i][j]?Math.min(left[i],right[j],cap):0;
  for(let q=0;q<=max;q++){
   left[i]-=q;right[j]-=q;usedL[i]+=q;usedN[j]+=q;
   if(site!==undefined)siteUsed.set(site,(siteUsed.get(site)||0)+q);
   visit(pair+1);
   left[i]+=q;right[j]+=q;usedL[i]-=q;usedN[j]-=q;
   if(site!==undefined)siteUsed.set(site,siteUsed.get(site)-q);
  }
 }
 visit(0);return {best,leaves,maxCases};
}

export function checkAllocation(f,mode,allocations){
 const lu=f.lots.map(()=>0),nu=f.needs.map(()=>0),sites=new Map(),pairs=new Set();
 for(const a of allocations){
  const i=f.lots.findIndex(l=>l.id===a.lot),j=f.needs.findIndex(n=>n.id===a.need),key=a.lot+'/'+a.need;
  if(i<0||j<0||!Number.isSafeInteger(a.cases)||a.cases<=0||pairs.has(key)||!f.matrix[i][j])throw Error('Invalid allocation '+key);
  pairs.add(key);lu[i]+=a.cases;nu[j]+=a.cases;
 }
 for(let i=0;i<lu.length;i++)if(lu[i]>f.lots[i].cases)throw Error('Lot over capacity');
 for(let j=0;j<nu.length;j++){
  const n=f.needs[j];if(nu[j]>n.cases)throw Error('Receiver over capacity');
  if(n.siteId!==undefined){const used=(sites.get(n.siteId)||0)+nu[j];sites.set(n.siteId,used);if(used>n.siteCapacity)throw Error('Site over capacity');}
 }
 return score(f,mode,lu,nu);
}

function evaluate(f,tag){
 let leaves=0,checks=0,belowMaximum=0;const failures=[];
  const max=maxFeasibleCases(f.lots,f.needs,f.day);
  for(const mode of ['priority','coverage']){
   const expected=enumerateOptimum(f,mode);leaves+=expected.leaves;
   const result=plan(f.lots,f.needs,f.day,mode),actual=checkAllocation(f,mode,result.allocations);checks++;
   if(result.allocated<expected.maxCases){belowMaximum++;failures.push({tag,mode,allocated:result.allocated,maximum:expected.maxCases});}
   if(max!==expected.maxCases)failures.push({tag,mode,oracleMaximum:max,enumeratedMaximum:expected.maxCases});
   if(actual!==expected.best)failures.push({tag,mode,actual,expected:expected.best});
  }
 return {leaves,checks,belowMaximum,failures};
}

export function exactReport(count=300){
 let leaves=0,checks=0,belowMaximum=0;const failures=[];
 for(let k=1;k<=count;k++){
  const r=evaluate(exactFixture(Math.imul(k,0x9e3779b1)),k);
  leaves+=r.leaves;checks+=r.checks;belowMaximum+=r.belowMaximum;failures.push(...r.failures);
 }
 return {scope:'Tiny synthetic problems with an independently supplied compatibility matrix; policy weights are implementation assumptions.',
  scenarios:count,policyChecks:checks,enumeratedFeasibleAssignments:leaves,belowMaximum,failures};
}

// Exhaust all 2×2 compatibility matrices, quantities 1–2, priorities 1–3,
// and either independent receivers or one shared site with capacity 0–3.
export function systematicReport(){
 let scenarios=0,checks=0,leaves=0,belowMaximum=0;const failures=[];
 for(let mask=0;mask<16;mask++)for(let q=0;q<16;q++)
 for(let p=0;p<9;p++)for(let site=-1;site<=3;site++){
  const matrix=Array.from({length:2},(_,i)=>Array.from({length:2},(_,j)=>Boolean(mask&(1<<(i*2+j)))));
  const lots=Array.from({length:2},(_,i)=>({id:'L'+i,name:'Lot '+i,category:'Grains',itemCode:'item'+i,
   cases:1+((q>>i)&1),expires:'2027-02-0'+(i+1),evidence:'verified',packaging:'intact',recall:'clear',
   allergens:[],crossContact:'documented',crossContactAllergens:[]}));
  const needs=Array.from({length:2},(_,j)=>({id:'R'+j,name:'Receiver '+j,category:'Grains',cases:1+((q>>(j+2))&1),
   minDays:0,transit:0,avoid:[],priority:1+(j?Math.floor(p/3):p%3),
   acceptedItems:lots.filter((_,i)=>matrix[i][j]).map(l=>l.itemCode),
   ...(site<0?{}:{siteId:'SHARED',siteCapacity:site})}));
  const r=evaluate({day:'2027-01-08',lots,needs,matrix,ranks:[0,1]},[mask,q,p,site]);
  scenarios++;checks+=r.checks;leaves+=r.leaves;belowMaximum+=r.belowMaximum;failures.push(...r.failures);
 }
 return {scope:'Exhaustive 2×2 synthetic domain; policy weights are implementation assumptions.',
  scenarios,policyChecks:checks,enumeratedFeasibleAssignments:leaves,belowMaximum,failures};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const args=process.argv.slice(2);let report;
 if(args.length===1&&args[0]==='--systematic')report=systematicReport();
 else if(args.length===2&&args[0]==='--count'&&/^\d+$/.test(args[1])&&Number(args[1])>=1&&Number(args[1])<=10000)report=exactReport(Number(args[1]));
 else if(!args.length)report=exactReport();
 else {console.error('Usage: node benchmarks/exact-allocation-oracle.mjs [--systematic | --count 1..10000]');process.exitCode=1;}
 if(report){
 console.log(JSON.stringify(report,null,2));if(report.failures.length)process.exitCode=1;
 }
}
