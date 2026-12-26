import {plan} from './planner.js';
import {intakeBlockers} from './assessment.js';

// Compare hypothetical checks independently and together. The board is read only.
// A candidate still has to satisfy every other recorded compatibility constraint.
export function reviewQueueSensitivity(board){
 const pending=board.lots.filter(l=>l.evidence==='pending');
 const blocked=pending.filter(l=>intakeBlockers(l).length).map(l=>({
  id:l.id,name:l.name,blockers:intakeBlockers(l)
 }));
 const candidates=pending.filter(l=>!intakeBlockers(l).length);
 const counts=result=>{
  const totals=new Map();
  for(const a of result.allocations)totals.set(a.need,(totals.get(a.need)||0)+a.cases);
  return totals;
 };
 const before=counts(board.result);
 function compare(ids){
  const selected=new Set(ids);
  const lots=board.lots.map(l=>{
   if(!selected.has(l.id))return l;
   const copy={...l,evidence:'verified'};
   // This is a hypothetical fresh review, not reuse of a previous attestation.
   delete copy.intakeReview;
   return copy;
  });
  const result=plan(lots,board.needs,board.day,board.policy||'priority'),after=counts(result);
  return {allocated:result.allocated,gain:result.allocated-board.result.allocated,
   receivers:board.needs.map(n=>({id:n.id,name:n.name,before:before.get(n.id)||0,after:after.get(n.id)||0}))
    .filter(n=>n.before!==n.after)};
 }
 const individual=candidates.map(l=>({id:l.id,name:l.name,cases:l.cases,...compare([l.id])}));
 return {before:board.result.allocated,policy:board.policy||'priority',individual,blocked,
  combined:candidates.length?compare(candidates.map(l=>l.id)):null};
}
