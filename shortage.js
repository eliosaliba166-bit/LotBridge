import {verifyPair} from './assessment.js';
import {siteCaps} from './site-capacity.js';

// A maximum-flow cut gives a checkable group-level shortage certificate.
// It uses recorded compatibility and treats cases as interchangeable units.
export function explainShortage(lots,needs,day){
 const total=rows=>rows.reduce((sum,r)=>{
  if(!Number.isSafeInteger(r.cases)||r.cases<0)throw Error('Invalid case quantity');
  const next=sum+r.cases;if(!Number.isSafeInteger(next))throw Error('Case total too large');
  return next;
 },0);
 const requested=total(needs),supply=total(lots);
 if(!Number.isSafeInteger(requested+1))throw Error('Case total too large');
 const caps=siteCaps(needs),siteNode=new Map([...caps.keys()].map((id,i)=>[id,1+needs.length+lots.length+i]));
 const source=0,receiver=i=>1+i,lot=i=>1+needs.length+i,sink=1+needs.length+lots.length+caps.size;
 const residual=Array.from({length:sink+1},()=>Array(sink+1).fill(0));
 const compatible=needs.map(n=>lots.map(l=>verifyPair(l,n,day).length===0));
 needs.forEach((n,i)=>{
  residual[n.siteId===undefined?source:siteNode.get(n.siteId)][receiver(i)]=n.cases;
  lots.forEach((l,j)=>{if(compatible[i][j])residual[receiver(i)][lot(j)]=requested+1;});
 });
 for(const [id,cap] of caps)residual[source][siteNode.get(id)]=cap;
 lots.forEach((l,j)=>{residual[lot(j)][sink]=l.cases;});
 let maximum=0,reachable;
 while(true){
  const prev=Array(sink+1).fill(-1),queue=[source];prev[source]=source;
  for(let k=0;k<queue.length;k++)for(let v=0;v<=sink;v++){
   const u=queue[k];if(prev[v]<0&&residual[u][v]>0){prev[v]=u;queue.push(v);}
  }
  if(prev[sink]<0){reachable=prev.map(p=>p>=0);break;}
  let amount=Infinity;
  for(let v=sink;v!==source;v=prev[v])amount=Math.min(amount,residual[prev[v]][v]);
  for(let v=sink;v!==source;v=prev[v]){residual[prev[v]][v]-=amount;residual[v][prev[v]]+=amount;}
  maximum+=amount;
 }
 const shortfall=requested-maximum;
 if(!shortfall)return {requested,supply,maximum,shortfall,witness:null};
 // The simple receiver/stock witness omits site edges. Report the actual
 // shared limits separately instead of presenting an invalid stock-only cut.
 if(caps.size)return {requested,supply,maximum,shortfall,witness:null,siteLimits:[...caps].map(([id,capacity])=>({
  id,capacity,requested:needs.filter(n=>n.siteId===id).reduce((s,n)=>s+n.cases,0),onMinimumCut:!reachable[siteNode.get(id)]
 }))};
 const group=needs.filter((n,i)=>reachable[receiver(i)]);
 const groupIndices=needs.map((n,i)=>i).filter(i=>reachable[receiver(i)]);
 const neighbors=lots.filter((l,j)=>groupIndices.some(i=>compatible[i][j]));
 const demand=total(group),available=total(neighbors);
 if(demand-available!==shortfall)throw Error('Shortage certificate mismatch');
 return {requested,supply,maximum,shortfall,witness:{
  receivers:group.map(({id,name,cases})=>({id,name,cases})),
  lots:neighbors.map(({id,name,cases})=>({id,name,cases})),demand,available
 }};
}
