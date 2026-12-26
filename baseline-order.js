import {expiryFirstPlan} from './planner.js';

// Vary receiver order while keeping the lot order and all constraints fixed.
// Enumerate small boards and use rotations in both directions for larger ones.
export function baselineOrderReview(lots,needs,day){
 if(!needs.length||needs.length>8)throw Error('Use 1 to 8 receivers.');
 const orders=[];
 function visit(prefix,remaining){
  if(!remaining.length){orders.push(prefix);return;}
  remaining.forEach((n,i)=>visit([...prefix,n],remaining.filter((_,j)=>j!==i)));
 }
 const exhaustive=needs.length<=4;
 if(exhaustive)visit([],needs);
 else{
  const seen=new Set();
  for(const direction of [needs,[...needs].reverse()])for(let i=0;i<needs.length;i++){
   const order=[...direction.slice(i),...direction.slice(0,i)],key=JSON.stringify(order.map(n=>n.id));
   if(!seen.has(key)){seen.add(key);orders.push(order);}
  }
 }
 const byId=new Map(needs.map(n=>[n.id,n]));
 const rows=orders.map(order=>{
  const p=expiryFirstPlan(lots,order,day);
  return {order:order.map(n=>n.id),allocated:p.allocated,
   weighted:p.allocations.reduce((sum,a)=>sum+a.cases*byId.get(a.need).priority,0)};
 });
 const range=key=>[Math.min(...rows.map(r=>r[key])),Math.max(...rows.map(r=>r[key]))];
 return {exhaustive,orders:rows.length,displayed:rows.find(r=>r.order.every((id,i)=>id===needs[i].id)),
  allocated:range('allocated'),weighted:range('weighted')};
}
