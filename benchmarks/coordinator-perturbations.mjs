import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {getBoard,resetBoard} from '../state.js';
import {parseScenario} from '../scenario.js';
import {plan} from '../planner.js';
import {verifyPair} from '../assessment.js';
import {makeAudit} from '../audit.js';
import {reviewAllocation} from '../allocation-review.js';

// A separate feasibility oracle checks pair constraints and aggregate limits.
// It does not call the review builder or use the planner's compatibility test.
function feasible(audit,rows){
 const lots=new Map(audit.inventory.map(l=>[l.id,l])),needs=new Map(audit.receiverProfiles.map(n=>[n.id,n]));
 const usedLots=new Map(),usedNeeds=new Map(),sites=new Map();
 for(const r of rows){
  if(!r.cases)continue;
  const l=lots.get(r.lot),n=needs.get(r.need);
  if(!l||!n||!Number.isSafeInteger(r.cases)||r.cases<0||verifyPair(l,n,audit.planningDate).length)return false;
  usedLots.set(l.id,(usedLots.get(l.id)||0)+r.cases);usedNeeds.set(n.id,(usedNeeds.get(n.id)||0)+r.cases);
 }
 if([...usedLots].some(([id,n])=>n>lots.get(id).cases)||[...usedNeeds].some(([id,n])=>n>needs.get(id).cases))return false;
 for(const [id,n] of usedNeeds){const site=needs.get(id).siteId;if(site===undefined)continue;
  const prior=sites.get(site)||{used:0,capacity:needs.get(id).siteCapacity};prior.used+=n;sites.set(site,prior);
 }
 return [...sites.values()].every(s=>s.used<=s.capacity);
}
const key=r=>JSON.stringify([r.lot,r.need]);
function perturb(base,from,to,amount){
 const rows=new Map(base.map(a=>[key(a),{...a}]));
 if(from){const r=rows.get(key(from));if(!r||r.cases<amount)return null;r.cases-=amount;}
 if(to){const k=key(to),r=rows.get(k)||{...to,cases:0};r.cases+=amount;rows.set(k,r);}
 return [...rows.values()].filter(r=>r.cases>0);
}
export async function coordinatorPerturbations(){
 resetBoard();const shared=parseScenario(await readFile(new URL('../examples/shared-site.json',import.meta.url),'utf8'));
 shared.lots.forEach(l=>l.evidence='verified');shared.localOnly=false;shared.peerImports={};shared.capacityOverrides=[];
 const summaries=[];
 for(const [name,board] of [['default',getBoard()],['shared-site',shared]])for(const mode of ['priority','coverage']){
  const b={...board,policy:mode,result:plan(board.lots,board.needs,board.day,mode)},audit=makeAudit(b);
  const pairs=b.lots.flatMap(l=>b.needs.map(n=>({lot:l.id,need:n.id}))),sources=audit.allocations.map(({lot,need})=>({lot,need}));
  const s={name,mode,checked:0,accepted:0,rejected:0,disagreements:[]};
  for(const from of [null,...sources])for(const to of [null,...pairs])for(const amount of [1,2,3]){
   if((!from&&!to)||(from&&to&&key(from)===key(to)))continue;
   const rows=perturb(audit.allocations,from,to,amount);if(!rows)continue;
   const expected=feasible(audit,rows);let accepted=false;
   try{reviewAllocation(audit,rows,{reason:'other',reference:'TEST-01'});accepted=true;}catch{}
   s.checked++;s[accepted?'accepted':'rejected']++;
   if(accepted!==expected)s.disagreements.push({from,to,amount,expected,accepted});
  }
  summaries.push(s);
 }
 return {kind:'synthetic perturbation audit',summaries,limitation:'This checks recorded feasibility of constructed edits. It does not measure operator decisions or outcomes.'};
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===path.resolve(process.argv[1])){
 const report=await coordinatorPerturbations();
 if(process.argv.includes('--write'))await writeFile(new URL('./coordinator-perturbations.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report,null,2));if(report.summaries.some(s=>s.disagreements.length))process.exitCode=1;
}
