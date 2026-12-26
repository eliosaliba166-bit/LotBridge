import test from 'node:test';
import assert from 'node:assert/strict';
import {makeAudit,digestAudit} from '../audit.js';
import {getBoard,resetBoard} from '../state.js';
import {openReceiptAudit,reconcileReceipts} from '../receipts.js';
import {supplementBalances,buildSupplement,supplementCsv,readOtherReservations} from '../supplement.js';
import {reasons} from '../planner.js';

async function fixture(){
 resetBoard();const audit=makeAudit(getBoard());
 return openReceiptAudit({audit,sha256:await digestAudit(audit)});
}
const find=(rows,id)=>rows.find(r=>r.id===id);
test('unreported and unfinished original quantities remain reserved until explicitly closed',async()=>{
 const opened=await fixture(),a=opened.audit.allocations[0];
 const report=reconcileReceipts(opened,[{lot:a.lot,need:a.need,received:30,reason:'partial'}]);
 const open=supplementBalances(opened,report),closedPairs=[{lot:a.lot,need:a.need}];
 assert.equal(find(open.lots,a.lot).reserved,10);
 assert.equal(find(open.lots,a.lot).remaining,8);
 const closed=supplementBalances(opened,report,closedPairs);
 assert.equal(find(closed.lots,a.lot).remaining,18);
 assert.equal(find(closed.needs,a.need).remaining,10);
 assert.throws(()=>buildSupplement(opened,report,{day:opened.audit.planningDate,confirmedStock:[{lot:a.lot,cases:18}]}));
 const draft=buildSupplement(opened,report,{day:opened.audit.planningDate,closedPairs,confirmedStock:[{lot:a.lot,cases:18}]});
 assert.equal(draft.originalProposalSha256,opened.sha256);
 assert.ok(draft.allocated>0);assert.ok(draft.allocated<=18);
 assert.ok(supplementCsv(draft).includes(opened.sha256));
 assert.equal(report.summary.reportedCases,30);
});

test('rejected lots, unresolved warnings, unknown closures and invalid dates fail closed',async()=>{
 const opened=await fixture(),a=opened.audit.allocations[0],other=opened.audit.allocations[1];
 const rejected=reconcileReceipts(opened,[{lot:a.lot,need:a.need,received:0,reason:'rejected'}]);
 const closedPairs=[{lot:a.lot,need:a.need}];
 assert.equal(find(supplementBalances(opened,rejected,closedPairs).lots,a.lot).heldForReview,true);
 assert.throws(()=>buildSupplement(opened,rejected,{day:opened.audit.planningDate,closedPairs,confirmedStock:[{lot:a.lot,cases:1}]}));
 assert.throws(()=>supplementBalances(opened,rejected,[{lot:other.lot,need:other.need}]));
 assert.throws(()=>supplementBalances(opened,rejected,[...closedPairs,...closedPairs]));
 assert.throws(()=>buildSupplement(opened,rejected,{day:'2026-01-01'}));
 const warning=reconcileReceipts(opened,[{lot:a.lot,need:a.need,received:1000,reason:'count-change'}]);
 assert.throws(()=>supplementBalances(opened,warning),/warnings/);
});

test('supplement conserves recorded stock and demand across closures and policies',async()=>{
 const opened=await fixture();
 for(let i=0;i<40;i++){
  const a=opened.audit.allocations[i%opened.audit.allocations.length],received=(i*7)%a.cases;
  const report=reconcileReceipts(opened,[{lot:a.lot,need:a.need,received,reason:'partial'}]);
  const closedPairs=i%2?[{lot:a.lot,need:a.need}]:[];
  const balances=supplementBalances(opened,report,closedPairs);
  const confirmedStock=balances.lots.filter(l=>!l.heldForReview).map(l=>({lot:l.id,cases:Math.floor(l.remaining/2)}));
  const draft=buildSupplement(opened,report,{day:opened.audit.planningDate,closedPairs,confirmedStock,mode:i%2?'coverage':'priority'});
  assert.equal(draft.allocated,draft.allocations.reduce((s,r)=>s+r.cases,0));
  for(const b of balances.lots){
   const proposed=draft.allocations.filter(r=>r.lot===b.id).reduce((s,r)=>s+r.cases,0);
   assert.ok(b.reported+b.reserved+proposed<=b.recorded);
  }
  for(const b of balances.needs){
   const proposed=draft.allocations.filter(r=>r.need===b.id).reduce((s,r)=>s+r.cases,0);
   assert.ok(b.reported+b.reserved+proposed<=b.recorded);
  }
  for(const r of draft.allocations){
   assert.deepEqual(reasons(opened.audit.inventory.find(l=>l.id===r.lot),opened.audit.receiverProfiles.find(n=>n.id===r.need),draft.planningDate),[]);
  }
 }
});

test('other commitments reserve both stock and demand before a follow-up proposal',async()=>{
 const opened=await fixture(),a=opened.audit.allocations[0];
 const report=reconcileReceipts(opened,[{lot:a.lot,need:a.need,received:30,reason:'partial'}]);
 const closedPairs=[{lot:a.lot,need:a.need}];
 const otherReservations=readOtherReservations('lot_id,receiver_id,cases\nL-104,R-03,3');
 const b=supplementBalances(opened,report,closedPairs,otherReservations);
 assert.equal(find(b.lots,'L-104').remaining,15);
 assert.equal(find(b.needs,'R-03').otherReserved,3);
 const draft=buildSupplement(opened,report,{closedPairs,otherReservations,day:opened.audit.planningDate,
  confirmedStock:[{lot:'L-104',cases:15}]});
 assert.deepEqual(draft.otherReservations,otherReservations);
 assert.throws(()=>buildSupplement(opened,report,{closedPairs,otherReservations,day:opened.audit.planningDate,
  confirmedStock:[{lot:'L-104',cases:16}]}));
 assert.throws(()=>supplementBalances(opened,report,closedPairs,[...otherReservations,...otherReservations]));
 assert.throws(()=>supplementBalances(opened,report,closedPairs,[{lot:'L-104',need:'R-03',cases:19}]));
 assert.throws(()=>readOtherReservations('lot_id,receiver_id,cases\nL-104,R-03,1.5'));
});
