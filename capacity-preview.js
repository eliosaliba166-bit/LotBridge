import {plan} from './planner.js';

// Pure counterfactual calculation for both the local workspace and public example.
export function previewCapacityOnBoard(current,id,cases){
 const target=current.needs.find(n=>n.id===id);
 if(!target)throw Error('Unknown receiver');
 if(!Number.isSafeInteger(cases)||cases<0||cases>1000)throw Error('Capacity must be a whole number from 0 to 1000');
 const needs=current.needs.map(n=>n.id===id?{...n,cases}:n);
 const result=plan(current.lots,needs,current.day,current.policy||'priority');
 const count=(rows,key)=>rows.filter(a=>a.need===key).reduce((s,a)=>s+a.cases,0);
 const receivers=needs.map(n=>{const before=count(current.result.allocations,n.id),after=count(result.allocations,n.id);
  return {id:n.id,name:n.name,before,after,delta:after-before};});
 return {id,cases,previous:target.cases,before:current.result.allocated,after:result.allocated,receivers,result};
}
