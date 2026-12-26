import {conflicts,isAllergen} from "./allergens.js";
import {validSchedule} from "./schedule.js";
import {validItemCode,validAcceptedItems} from "./items.js";
import {siteCaps} from "./site-capacity.js";
import {requestWindowIssue} from './request-window.js';
import {reviewDateIssue} from './intake-review.js';
// Integer min-cost flow. All dates are UTC calendar dates, and all units are cases.
const DAY=86400000;
export function daysBetween(a,b){
  const parse=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw Error("Invalid date"); const n=Date.parse(s+"T00:00:00Z"); if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==s) throw Error("Invalid date"); return n;};
  return (parse(b)-parse(a))/DAY;
}
export function reasons(lot,need,day){
  const out=[];
  const reviewIssue=requestWindowIssue(need.requestWindow,day,need.transit);if(reviewIssue)out.push(reviewIssue);
  if(lot.evidence!=="verified") out.push("Intake evidence pending");
  if(lot.evidence==='verified'&&lot.intakeReview!==undefined){const issue=reviewDateIssue(lot.intakeReview,day);if(issue)out.push(issue);}
  if(lot.packaging!==undefined&&lot.packaging!=="intact")out.push("Packaging damaged or unknown");
  if(lot.recall!==undefined&&lot.recall!=="clear")out.push("Recall status held or unknown");
  if(need.category!=="Any" && need.category!==lot.category) out.push("Category mismatch");
  if(need.acceptedItems!==undefined){
    if(!validAcceptedItems(need.acceptedItems))out.push("Item requirements invalid");
    else if(!validItemCode(lot.itemCode))out.push("Item identity not recorded");
    else if(!need.acceptedItems.includes(lot.itemCode))out.push("Item not requested");
  }
  if(!Array.isArray(lot.allergens)||!Array.isArray(need.avoid)||lot.allergens.some(a=>!isAllergen(a))||need.avoid.some(a=>!isAllergen(a)))out.push("Allergen declarations invalid");
  else if(conflicts(lot.allergens,need.avoid))out.push("Excluded allergen");
  if(Array.isArray(need.avoid)&&need.avoid.length){
    if(lot.crossContact!=="documented"||!Array.isArray(lot.crossContactAllergens))out.push("Cross-contact information unknown");
    else if(lot.crossContactAllergens.some(a=>!isAllergen(a)))out.push("Cross-contact information unknown");
    else if(conflicts(lot.crossContactAllergens,need.avoid))out.push("Excluded cross-contact allergen");
  }
  if(daysBetween(day,lot.expires)-need.transit<need.minDays) out.push("Insufficient days on arrival");
  const arrival=new Date(Date.parse(day+"T00:00:00Z")+need.transit*DAY);
  if((need.closedWeekdays||[]).includes(arrival.getUTCDay()))out.push("Receiver closed on arrival");
  if(!validSchedule(need))out.push("Receiving schedule invalid");
  else if(need.receivingWindows!==undefined){
    if(need.arrivalMinute==null)out.push("Arrival time not recorded");
    else if(!need.receivingWindows.some(w=>w.day===arrival.getUTCDay()&&need.arrivalMinute>=w.start&&need.arrivalMinute<w.end))out.push("Outside receiving hours");
  }
  return out;
}
// A suggestion only. Changing the planning date can also reduce shelf life,
// so each candidate must pass every current constraint.
export function nextCompatibleDay(lot,need,day,horizon=14){
 daysBetween(day,day);
 if(!Number.isInteger(horizon)||horizon<1||horizon>30)throw Error("Invalid search horizon");
 if(!reasons(lot,need,day).length)return day;
 const start=Date.parse(day+"T00:00:00Z");
 for(let offset=1;offset<=horizon;offset++){
  const candidate=new Date(start+offset*DAY).toISOString().slice(0,10);
  if(!reasons(lot,need,candidate).length)return candidate;
 }
 return null;
}
// Transparent comparison policy. It visits lots by expiry and receivers in
// their displayed order, allocating each compatible case immediately.
export function expiryFirstPlan(lots,needs,day){
 const remaining=needs.map(n=>n.cases);
 const siteRemaining=siteCaps(needs);
 const allocations=[];let allocated=0;
 for(const lot of [...lots].sort((a,b)=>a.expires.localeCompare(b.expires)||a.id.localeCompare(b.id))){
  let available=lot.cases;
  for(let i=0;i<needs.length;i++){
   if(reasons(lot,needs[i],day).length)continue;
   const site=needs[i].siteId;
   const cases=Math.min(available,remaining[i],site===undefined?Infinity:siteRemaining.get(site));
   available-=cases;remaining[i]-=cases;allocated+=cases;
   if(site!==undefined)siteRemaining.set(site,siteRemaining.get(site)-cases);
   if(cases)allocations.push({lot:lot.id,need:needs[i].id,cases});
  }
 }
 return {allocated,allocations};
}
export function expiryFirstBaseline(lots,needs,day){return expiryFirstPlan(lots,needs,day).allocated;}
function quantity(n){if(!Number.isSafeInteger(n)||n<0||n>100000) throw Error("Invalid case quantity");}
export function plan(lots,needs,day,mode="priority"){
  if(!["priority","coverage"].includes(mode))throw Error("Unknown allocation policy");
  daysBetween(day,day);
  if(new Set(lots.map(x=>x.id)).size!==lots.length||new Set(needs.map(x=>x.id)).size!==needs.length) throw Error("Duplicate IDs");
  lots.forEach(l=>{quantity(l.cases);daysBetween(day,l.expires);});
  needs.forEach(n=>{quantity(n.cases);quantity(n.transit);quantity(n.minDays);if(!Number.isInteger(n.priority)||n.priority<1||n.priority>3) throw Error("Invalid priority");});
  const caps=siteCaps(needs),siteNodes=new Map([...caps.keys()].map((id,i)=>[id,lots.length+needs.length+i]));
  const N=lots.length+needs.length+caps.size+2, s=N-2,t=N-1,g=Array.from({length:N},()=>[]);
  function edge(a,b,cap,cost){const f={to:b,cap,cost,rev:g[b].length,initial:cap},r={to:a,cap:0,cost:-cost,rev:g[a].length,initial:0};g[a].push(f);g[b].push(r);return f;}
  const ordered=[...lots].sort((a,b)=>a.expires.localeCompare(b.expires)||a.id.localeCompare(b.id));
  const rank=new Map(ordered.map((l,i)=>[l.id,i]));
  const pairs=[];
  lots.forEach((l,i)=>edge(s,i,l.cases,rank.get(l.id)*10));
  for(const [id,cap] of caps)edge(siteNodes.get(id),t,cap,0);
  needs.forEach((n,j)=>{
    const destination=n.siteId===undefined?t:siteNodes.get(n.siteId);
    if(mode==="priority"){edge(lots.length+j,destination,n.cases,-n.priority*10000);return;}
    // Ten decreasing utility bands favor serving low-coverage receivers.
    // This is a weighted policy, not a guarantee of equal coverage.
    let used=0;
    for(let band=0;band<10;band++){
      const end=Math.ceil(n.cases*(band+1)/10),capacity=end-used;
      if(capacity>0)edge(lots.length+j,destination,capacity,-(40000+(10-band)*10000+n.priority*100));
      used=end;
    }
  });
  lots.forEach((l,i)=>needs.forEach((n,j)=>{if(!reasons(l,n,day).length) pairs.push({lot:l.id,need:n.id,e:edge(i,lots.length+j,Math.min(l.cases,n.cases),0)});}));
  let iterations=0;
  while(iterations++<10000){
    const d=Array(N).fill(Infinity),prev=Array(N),inQ=Array(N).fill(false),q=[s]; d[s]=0;inQ[s]=true;
    for(let p=0;p<q.length;p++){const u=q[p];inQ[u]=false;g[u].forEach((e,k)=>{if(e.cap>0&&d[u]+e.cost<d[e.to]){d[e.to]=d[u]+e.cost;prev[e.to]=[u,k];if(!inQ[e.to]){q.push(e.to);inQ[e.to]=true;}}});}
    // Serve the maximum feasible number of cases first. A shortest augment
    // may have positive cost when reaching another case requires rerouting.
    if(!Number.isFinite(d[t])) break;
    let v=t,amount=Infinity;
    while(v!==s){const [u,k]=prev[v];amount=Math.min(amount,g[u][k].cap);v=u;}
    v=t;while(v!==s){const [u,k]=prev[v],e=g[u][k];e.cap-=amount;g[v][e.rev].cap+=amount;v=u;}
  }
  if(iterations>=10000) throw Error("Allocation limit reached");
  const allocations=pairs.filter(p=>p.e.initial>p.e.cap).map(p=>({lot:p.lot,need:p.need,cases:p.e.initial-p.e.cap}));
  return {allocations,allocated:allocations.reduce((a,b)=>a+b.cases,0),requested:needs.reduce((a,b)=>a+b.cases,0),
    held:lots.filter(l=>l.evidence!=="verified").map(l=>l.id),
    unfilled:needs.map(n=>({id:n.id,cases:n.cases-allocations.filter(a=>a.need===n.id).reduce((s,a)=>s+a.cases,0)})),
    policy:mode==="coverage"?"Maximum feasible cases; verified intake and compatibility, then weighted coverage bands, priority and expiry.":"Maximum feasible cases; verified intake and compatibility, then weighted priority and earliest expiry."};
}

