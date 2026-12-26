import test from 'node:test';
import {reviewFixture} from './review-fixture.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseScenario,serializeScenario} from '../scenario.js';
import {plan,expiryFirstPlan} from '../planner.js';
import {assessProposal,verifyPair} from '../assessment.js';
import {explainShortage} from '../shortage.js';
import {spreadsheetScenario,spreadsheetExample} from '../spreadsheet.js';
import {makeAudit,digestAudit} from '../audit.js';
import {openReceiptAudit,reconcileReceipts} from '../receipts.js';
import {buildSupplement,supplementBalances} from '../supplement.js';
import {sharedSiteReport} from '../benchmarks/shared-site.mjs';
import {sharedSiteFoodGo} from '../benchmarks/shared-site-foodgo.mjs';

const example=()=>JSON.parse(readFileSync(new URL('../examples/shared-site.json',import.meta.url),'utf8'));
function board(){const b=parseScenario(JSON.stringify(example()));b.lots.forEach(l=>l.evidence='verified');return b;}
const siteUse=(b,r,id)=>r.allocations.filter(a=>b.needs.some(n=>n.id===a.need&&n.siteId===id)).reduce((s,a)=>s+a.cases,0);

test('site benchmark reports preserve the constrained and unconstrained comparison',async()=>{
 const example=sharedSiteReport();
 assert.equal(example.ignoringSharedLimit.passesFullCheck,false);
 assert.equal(example.respectingSharedLimit.passesFullCheck,true);
 const foodgo=await sharedSiteFoodGo();
 assert.equal(foodgo.scenarios,35);assert.equal(foodgo.overbookedWithLimit,0);
 assert.ok(foodgo.overbookedWithoutLimit>0);
 assert.deepEqual(foodgo,JSON.parse(readFileSync(new URL('../benchmarks/shared-site-foodgo-results.json',import.meta.url),'utf8')));
});

test('shared site capacity survives JSON round trip and constrains both policies and baseline',()=>{
 const b=board(),round=parseScenario(serializeScenario(b));
 assert.equal(round.needs[0].siteCapacity,12);assert.equal(round.lots[0].evidence,'pending');
 for(const r of [plan(b.lots,b.needs,b.day),plan(b.lots,b.needs,b.day,'coverage'),expiryFirstPlan(b.lots,b.needs,b.day)]){
  assert.equal(r.allocated,20);assert.equal(siteUse(b,r,'HARBOR'),12);
  assert.equal(assessProposal({...b,result:{...r,requested:28}}).passed,true);
 }
 const cut=explainShortage(b.lots,b.needs,b.day);
 assert.equal(cut.maximum,20);assert.equal(cut.shortfall,8);
 assert.deepEqual(cut.siteLimits[0],{id:'HARBOR',capacity:12,requested:20,onMinimumCut:true});
});

test('overbooking and inconsistent site records fail closed',()=>{
 const b=board(),bad={allocated:20,requested:28,allocations:[{lot:'L-RICE',need:'R-RICE',cases:10},{lot:'L-BEANS',need:'R-BEANS',cases:10}]};
 assert.ok(assessProposal({...b,result:bad}).issues.some(s=>s.includes('shared site capacity')));
 const e=example();e.needs[1].siteCapacity=13;
 assert.throws(()=>parseScenario(JSON.stringify(e)),/Conflicting/);
 assert.throws(()=>plan(b.lots,[{...b.needs[0],siteCapacity:undefined}],b.day),/together/);
 e.needs[1].siteCapacity=-1;assert.throws(()=>parseScenario(JSON.stringify(e)),/Invalid shared/);
});

test('spreadsheet accepts explicit site limits and rejects incomplete groups',()=>{
 const e=spreadsheetExample(),lines=e.needs.split('\n');
 const grouped=lines.map((l,i)=>l+'\t'+(i?'HARBOR':'siteId')+'\t'+(i?'12':'siteCapacity')).join('\n');
 const b=parseScenario(spreadsheetScenario(e.day,e.lots,grouped));
 assert.equal(b.needs[1].siteCapacity,12);
 assert.throws(()=>spreadsheetScenario(e.day,e.lots,grouped.replace('HARBOR\t12','HARBOR\t')),/together/);
});

test('follow-up reserves shared capacity across reported, outstanding and other commitments',async()=>{
 const b=board();b.localOnly=true;b.peerImports={};b.capacityOverrides=[];
 b.lots.forEach(l=>l.intakeReview=reviewFixture());
 b.result=plan(b.lots,b.needs,b.day);
 const audit=makeAudit(b),opened=await openReceiptAudit({audit,sha256:await digestAudit(audit)});
 const a=audit.allocations.find(x=>x.need==='R-RICE');
 const report=reconcileReceipts(opened,[{lot:a.lot,need:a.need,received:4,reason:'partial'}]);
 const over=reconcileReceipts(opened,[{lot:'L-RICE',need:'R-RICE',received:9,reason:'partial'},
  {lot:'L-BEANS',need:'R-BEANS',received:4,reason:'count-change'}]);
 assert.ok(over.summary.warnings.some(w=>w.kind==='site'&&w.reported===13));
 assert.throws(()=>supplementBalances(opened,over),/warnings/);
 const closedPairs=[{lot:a.lot,need:a.need}],otherReservations=[{lot:'L-BEANS',need:'R-BEANS',cases:1}];
 const balances=supplementBalances(opened,report,closedPairs,otherReservations);
 assert.equal(balances.sites[0].remaining,5);
 const draft=buildSupplement(opened,report,{day:b.day,closedPairs,otherReservations,
  confirmedStock:[{lot:'L-RICE',cases:5},{lot:'L-BEANS',cases:4}]});
 assert.ok(siteUse(b,draft,'HARBOR')<=5);
});

// Enumerate all small integer allocations independently of the flow solver.
function brute(lots,needs,day){
 const left=lots.map(l=>l.cases),used=needs.map(()=>0),sites=new Map();let best=0;
 function visit(i,j,total){
  if(i===lots.length){best=Math.max(best,total);return;}
  if(j===needs.length){visit(i+1,0,total);return;}
  const n=needs[j],site=n.siteId,siteUsed=sites.get(site)||0;
  const max=verifyPair(lots[i],n,day).length?0:Math.min(left[i],n.cases-used[j],site===undefined?Infinity:n.siteCapacity-siteUsed);
  for(let k=0;k<=max;k++){
   left[i]-=k;used[j]+=k;if(site!==undefined)sites.set(site,siteUsed+k);
   visit(i,j+1,total+k);
   left[i]+=k;used[j]-=k;if(site!==undefined)sites.set(site,siteUsed);
  }
 }
 visit(0,0,0);return best;
}
test('grouped maximum and proposals agree with exhaustive small cases',()=>{
 for(let seed=0;seed<48;seed++){
  const b=board();b.lots.forEach((l,i)=>{l.cases=1+(seed+i*3)%3;});
  b.needs.forEach((n,i)=>{n.cases=1+(seed*(i+1)+i)%3;});
  b.needs[0].siteCapacity=b.needs[1].siteCapacity=seed%5;
  if(seed%3===0)b.needs[2].category='Grains';
  const max=brute(b.lots,b.needs,b.day),cut=explainShortage(b.lots,b.needs,b.day);
  assert.equal(cut.maximum,max,'cut '+seed);
  for(const mode of ['priority','coverage']){
   const r=plan(b.lots,b.needs,b.day,mode);
   assert.equal(r.allocated,max,mode+' '+seed);
   assert.equal(assessProposal({...b,result:r}).passed,true);
  }
 }
});
