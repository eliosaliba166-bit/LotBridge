import {inspectLabel,exampleLabel} from "./label-inspection.js";
import {crossContactNotice} from './allergens.js';
import {openAllocationReview} from './allocation-review-ui.js';
import {scheduleText} from "./schedule.js";
import {inspectDemand,compareDemandHistory} from "./demand-inspection.js";
import {flowDiagram} from "./flow.js";
import {answerQuestion} from "./questions.js";
import {groundedDisplay} from "./grounding.js";
import {parseCapacityRequest} from './agent-capacity.js';
import {installQuestionRouting} from "./question-routing.js";
import {explainRemainders,remainderExplanation} from "./remainders.js";
import {explainShortage} from "./shortage.js";
import {siteCaps} from "./site-capacity.js";
import {sitePacket,exampleSitePacket,previewSitePacket} from "./site-exchange.js";
import {applySitePacket} from "./state.js";
import {spreadsheetScenario,spreadsheetExample} from "./spreadsheet.js";
import {donationScenario,donationExample} from "./donation-import.js";
import {triageReport,triageChecklist,triageBatch,triageExample} from './report-triage.js';
import {parseScenario,scenarioTemplate,serializeScenario} from "./scenario.js";
import {assessProposal,decisionBrief,intakeBlockers} from "./assessment.js";
import {loadLocalScenario,getBoard,checkPair,resetBoard,setEvidence,setDay,previewReview,validatePeerProfile,previewPeerProfile,applyPeerProfile,previewCapacity,setCapacity,previewPolicy,setPolicy,previewRequestWindow,setRequestWindow} from "./state.js";
import {reasons,expiryFirstBaseline,nextCompatibleDay} from "./planner.js";
import {baselineOrderReview} from './baseline-order.js';
import {compareCaseWeights,formatKg} from './weight-comparison.js';
import {runLocalGuide} from './local-guide.js';
import {requestWindowIssue} from './request-window.js';
import {makeAudit,digestAudit} from "./audit.js";
import {REVIEW_PROTOCOL,REVIEW_CHECKS} from "./intake-review.js";
import {reviewQueueSensitivity} from './review-queue.js';
const icons={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 file:'<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h7"/>',
 network:'<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="m10.8 7.2-4.5 8.5m6.9-8.5 4.5 8.5M7.5 18h9"/>',
 play:'<path d="m8 4 12 8-12 8z"/>',arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
 box:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zm0 0 9 4 9-4m-9 4v10M7.5 5l9 4"/>',
 check:'<path d="m4 12 5 5L20 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 alert:'<path d="m12 3 10 18H2zM12 9v5m0 3v.5"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 shield:'<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/><path d="m8 12 3 3 5-6"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',
 refresh:'<path d="M20 8a8 8 0 1 0 0 8M20 3v5h-5"/>',sliders:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="white"/><circle cx="15" cy="17" r="2" fill="white"/>',
 link:'<path d="m10 14 4-4m-5 7-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m3-1 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.5"/>'
};
const icon=n=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">'+(icons[n]||icons.info)+'</svg>';
document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const main=document.querySelector("main"), modal=document.querySelector("#modal"), dc=document.querySelector("#dialog-content");
let capacityPreview=null,capacityUndo=null,pendingScenario=null,demandSnapshot=null,demandHistory=null,pendingSitePacket=null;
let requestPreview=null;
let view="board", runCount=1, imported=false, timer, engine=null, agentBusy=false, pendingPeer=null;
let agentSession=null;
const titles={board:"Allocation board",evidence:"Evidence register",agents:"Agent workbench"};
const btn=(label,action,ic="",extra="")=>'<button class="btn '+extra+'" data-action="'+action+'">'+(ic?icon(ic):"")+label+'</button>';
function notice(t){const n=document.querySelector("#notice");n.textContent=t;clearTimeout(timer);timer=setTimeout(()=>n.textContent="",3000);}
function clearWeightView(){
 const form=dc.querySelector('#weight-form');if(!form)return;
 form.reset();weightReport=null;const result=dc.querySelector('#weight-result');if(result)result.textContent='';
}
function dialog(title,html){clearWeightView();dc.innerHTML='<h2 id="dialog-title">'+esc(title)+'</h2>'+html;modal.showModal();}
function close(){clearWeightView();modal.close();}
modal.addEventListener('cancel',clearWeightView);
modal.addEventListener('close',()=>{if(!modal.open)clearWeightView();});
function hero(k,title,sub,actions=""){return '<div class="hero"><div><div class="eyebrow">'+k+'</div><h1>'+title+'</h1><p class="sub">'+sub+'</p></div><div class="actions">'+actions+'</div></div>';}
function panelHead(title,sub,tag=""){return '<div class="panel-head"><div><h2>'+title+'</h2><p>'+sub+'</p></div>'+tag+'</div>';}
const weekdays=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const closedText=n=>(n.closedWeekdays||[]).map(i=>weekdays[i]).join(", ")||"None recorded";
function weeklySchedule(n,b){
 const names=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
 const issue=requestWindowIssue(n.requestWindow,b.day,n.transit);
 return '<p class="muted">'+(n.requestWindow?'Request review '+esc(n.requestWindow.confirmedOn)+' through '+esc(n.requestWindow.reviewBy)+(issue?' · '+esc(issue):''):'Request review date not recorded')+'</p><div class="week-grid" aria-label="Recorded weekly closures">'+names.map((name,i)=>'<div class="week-day"><strong>'+name.slice(0,3)+'</strong><span>'+((n.closedWeekdays||[]).includes(i)?"Closed":"No closure")+'</span></div>').join('')+'</div>'+(b.localOnly?'<div class="dialog-actions"><button class="btn" data-action="request-review" data-id="'+esc(n.id)+'">Record request dates</button></div>':'');
}
const pill=(t,cls="")=>'<span class="pill '+cls+'">'+esc(t)+'</span>';
const flowMap=flowDiagram;
function metric(label,val,sub,ic,highlight=false){return '<div class="metric '+(highlight?"highlight":"")+'"><div class="metric-top">'+label+icon(ic)+'</div><div class="value">'+val+'</div><small>'+sub+'</small></div>';}

function agentEntry(){
 return '<section class="panel section agent-entry" aria-labelledby="agent-entry-title"><div class="panel-head"><div><h2 id="agent-entry-title" tabindex="-1">Ask the allocation guide</h2><p>Inspect recorded constraints in the synthetic proposal.</p></div>'+pill("Agent")+'</div>'+
 '<form id="landing-agent-form" class="agent-form"><label for="landing-prompt">Question for the agent</label>'+
 '<textarea id="landing-prompt" data-agent-check="input" rows="1" maxlength="500" required>Why can L-107 not go to R-03?</textarea>'+
 '<details><summary>Live model settings and API key</summary><div class="agent-form"><p class="muted">Using a key sends the synthetic question and relevant board facts to the selected provider when you ask. Provider charges may apply. The key stays in this tab’s memory.</p>'+
 '<label for="landing-endpoint">OpenAI-compatible base URL</label><input id="landing-endpoint" type="url" value="'+esc(agentSession?.endpoint||"https://api.openai.com/v1")+'">'+
 '<label for="landing-model">Model name</label><input id="landing-model" value="'+esc(agentSession?.model||"gpt-4o-mini")+'">'+
 '<label for="landing-key">API key</label><input id="landing-key" data-agent-check="key" type="password" autocomplete="off">'+
 '<button type="button" class="btn" data-agent-check="key-save" data-action="landing-key-save">Use key for this session</button>'+
 '<button type="button" class="btn" data-action="landing-key-forget">Forget key</button></div></details>'+
 '<div class="dialog-actions"><span id="landing-key-status" class="muted">'+(agentSession?'Live key set for this tab.':'Scripted demo · no key set')+'</span>'+
 '<button type="submit" class="btn primary" data-agent-check="send">'+icon("play")+' Ask agent</button></div></form></section>';
}

function briefPanel(b){
 const brief=decisionBrief(b,previewReview);
 let title,description,action;
 if(brief.kind==="review"){
  const lot=b.lots.find(l=>l.id===brief.id);
  title="Check "+(lot?.name||brief.id)+(lot?" · "+brief.id:"");
  description=(lot?.name||brief.id)+" ("+(lot?.cases||0)+" cases) are waiting for an intake check. "+(brief.gain>0?"If they pass, "+brief.gain+" more cases can be proposed.":"A review may still leave other constraints.");
  action='<button class="btn primary" data-action="lot" data-id="'+esc(brief.id)+'">Review lot</button>';
 }else if(brief.kind==="hold"){
  const lot=b.lots.find(l=>l.id===brief.id);
  title="Keep "+(lot?.name||brief.id)+" on hold";
  description=brief.blockers.join(". ")+". Ask the responsible lead to resolve the record before considering release.";
  action='<button class="btn" data-action="lot" data-id="'+esc(brief.id)+'">Inspect hold</button>'; }else if(brief.kind==="unfilled"){
  title=brief.unfilled+" cases remain unfilled";
  description="Inspect compatibility and compare allocation policies before changing the draft.";
  action=btn("Inspect a match","pair","shield");
 }else{
  title="All recorded demand is included in the proposal";
  description="Review the proposal and export its audit when ready.";
  action=btn("Export plan","export","download");
 }
 return '<section class="decision-brief" aria-labelledby="brief-title"><div><div class="label">NEXT DECISION · LOCAL DRAFT</div><h2 id="brief-title">'+esc(title)+'</h2><p>'+esc(description)+'</p></div><div class="brief-actions">'+action+
  (b.localOnly?'<button class="btn" data-view="agents">Ask local guide</button>':'<a class="btn mobile-guide-link" href="#agent-entry-title">Ask guide</a>')+'</div></section>';
}

function reviewQueueDialog(){
 const q=reviewQueueSensitivity(getBoard());
 const effect=s=>{
  const change=s.gain>0?'+'+s.gain:String(s.gain);
  const receivers=s.receivers.map(r=>'<li>'+esc(r.name)+' · '+r.before+' → '+r.after+' cases'+
   (r.after<r.before?' · loses '+(r.before-r.after):'')+'</li>').join('');
  return '<p><strong>'+q.before+' → '+s.allocated+' proposed cases</strong> · '+change+' change</p>'+
   (receivers?'<ul>'+receivers+'</ul>':'<p>Receiver totals stay the same.</p>');
 };
 dialog('Compare intake checks',
  '<p>See how the current proposal could change if a qualified lead completes a fresh review by the planning date. Each check is hypothetical and must still meet the other recorded constraints.</p>'+
  '<p class="notice-box"><strong>Proposal only.</strong> This comparison does not approve a lot, certify safety or change the board. Individual gains may overlap and should not be added together.</p>'+
  '<p>Active policy · '+(q.policy==='coverage'?'Coverage bands':'Priority-based')+'</p>'+
  (q.combined?'<h3>All candidate checks together</h3>'+effect(q.combined)+'<h3>One check at a time</h3>'+
  q.individual.map(s=>'<details><summary>'+esc(s.name)+' · '+esc(s.id)+' · '+s.cases+' cases</summary>'+effect(s)+'</details>').join(''):
   '<p>No pending lots can be compared until their recorded blockers are resolved.</p>')+
  (q.blocked.length?'<h3>Excluded from the comparison</h3><ul>'+q.blocked.map(l=>'<li>'+esc(l.name)+' · '+esc(l.id)+' · '+esc(l.blockers.join('. '))+'</li>').join('')+'</ul>':'')+
  '<div class="dialog-actions">'+btn('Close','close')+'</div>');
}

function remainderPanel(b){
 const {remaining,unfilled}=explainRemainders(b);
 const gapCard=n=>{
  const e=remainderExplanation(n),arrival=e.closed?'Closed on the planned '+e.arrival+' arrival.':
   'Planned arrival is '+e.arrival+'. '+(e.closedDays.length?'Recorded closures: '+e.closedDays.join(', ')+'. This arrival is not on a recorded closed day.':'No closed weekdays recorded.');
  const stock=e.eligibleUnassigned?e.eligibleUnassigned+' unassigned cases pass the recorded checks.':
   'No unassigned cases pass all recorded checks.';
  return '<div class="notice-box section"><strong>'+esc(n.name)+' · '+n.cases+' cases unfilled</strong><p>'+esc(arrival)+'</p><p>'+esc(stock)+
   (e.eligibleElsewhere?' '+e.eligibleElsewhere+' compatible cases are already proposed to '+esc(e.elsewhere.map(r=>r.name+' ('+r.cases+')').join(', '))+'.':'')+
   (e.siteFull?' The shared site limit of '+e.siteCapacity+' cases is filled.':'')+'</p>'+
   (e.blocked.length?'<ul>'+e.blocked.map(l=>'<li>'+esc(l.name)+' · '+l.cases+' unassigned · '+esc(l.reasons.join('; '))+'</li>').join('')+'</ul>':'')+
   '<details><summary>See all source checks</summary><ul>'+n.sources.map(s=>'<li><strong>'+esc(s.name)+'</strong> · '+s.remaining+' unassigned · '+esc(s.blocks.join('; ')||'Passes recorded checks')+'</li>').join('')+'</ul></details></div>';
 };
 const total=remaining.reduce((s,l)=>s+l.cases,0);
 if(!total&&!unfilled.length)return '';
 const shortage=unfilled.length?explainShortage(b.lots,b.needs,b.day):null;
 const witness=shortage?.witness;
 const bound=shortage?'<details class="notice-box section"><summary>Why can’t all demand be covered?</summary><p>At most '+shortage.maximum+' of '+shortage.requested+' cases can be matched under the recorded checks. '+shortage.shortfall+' cases cannot be covered by this inventory and these requirements.</p>'+
  (witness?'<p><strong>Limiting group</strong> · '+witness.demand+' requested cases</p><ul>'+witness.receivers.map(n=>'<li>'+esc(n.name)+' · '+n.cases+' requested</li>').join('')+'</ul><p>Compatible source lots in this group contain '+witness.available+' cases.</p>'+
  (witness.lots.length?'<ul>'+witness.lots.map(l=>'<li>'+esc(l.name)+' · '+l.cases+' cases</li>').join('')+'</ul>':'<p>No source lot passes the recorded checks for this group.</p>')+
  '<p>The difference is '+shortage.shortfall+' cases. Other groups may also be constrained.</p>':'')+
  (shortage.siteLimits?'<p><strong>Shared site limits</strong></p><ul>'+shortage.siteLimits.map(s=>'<li>'+esc(s.id)+' · '+s.requested+' requested / '+s.capacity+' capacity'+(s.onMinimumCut?' · limit on a minimum cut':'')+'</li>').join('')+'</ul>':'')+
  (shortage.maximum>b.result.allocated?'<p>The current proposal is '+(shortage.maximum-b.result.allocated)+' cases below this upper bound.</p>':'')+
  '<p class="muted">This calculation treats cases as interchangeable and uses recorded constraints only. It does not verify safety or delivery.</p></details>':'';
 return '<section id="remaining" class="panel section">'+panelHead("What remains","These cases stay unassigned in the draft. No destination or disposal is confirmed.")+
 bound+
 '<h3>'+total+' unallocated cases</h3><div class="stack">'+(remaining.map(l=>'<p><strong>'+esc(l.name)+'</strong> · '+l.cases+' cases · '+(l.evidence!=="verified"?"waiting for intake review":"reviewed, still unassigned")+'</p>').join('')||'<p>No inventory remains unassigned.</p>')+'</div>'+
 '<h3 class="section">Unfilled receiver demand</h3>'+(unfilled.map(gapCard).join('')||'<p>All recorded demand is included in the proposal.</p>')+'</section>';
}

function printDraftPickList(){
 const b=getBoard(),sheet=document.querySelector("#print-sheet");
 sheet.innerHTML='<h1>Draft pick list</h1><p>Planning date: '+esc(b.day)+' · Proposal only. No shipment is authorized.</p>'+
 '<p>Food-safety lead must review labels, cross-contact, handling and recalls before release.</p>'+
 '<table><thead><tr><th>Source lot</th><th>Receiver</th><th>Cases</th></tr></thead><tbody>'+
 b.result.allocations.map(a=>{const l=b.lots.find(l=>l.id===a.lot);return '<tr><td>'+esc(l?.name||a.lot)+' · '+esc(a.lot)+'<br><small>'+esc(crossContactNotice(l))+'</small></td><td>'+esc(b.needs.find(n=>n.id===a.need)?.name||a.need)+' · '+esc(a.need)+'</td><td>'+a.cases+'</td></tr>';}).join('')+
 '</tbody></table><p>Total proposed: '+b.result.allocated+' cases. Check actual package sizes at the source.</p>';
 window.print();
}

function sharedSitePanel(b){
 const caps=siteCaps(b.needs);
 if(!caps.size)return '';
 return '<section class="panel section">'+panelHead("Shared site capacity","Request lines at the same site share one limit for this planning window.")+
 '<div class="stack">'+[...caps].map(([id,capacity])=>{
  const lines=b.needs.filter(n=>n.siteId===id),requested=lines.reduce((s,n)=>s+n.cases,0);
  const proposed=b.result.allocations.filter(a=>lines.some(n=>n.id===a.need)).reduce((s,a)=>s+a.cases,0);
  return '<div class="notice-box"><strong>'+esc(id)+'</strong> · '+proposed+' / '+capacity+' cases proposed · '+requested+' requested across '+lines.length+' lines</div>';
 }).join('')+'</div></section>';
}
function renderBoard(){
 const b=getBoard(),r=b.result, lot=id=>b.lots.find(l=>l.id===id),need=id=>b.needs.find(n=>n.id===id);
 if(b.localOnly)agentSession=null;
 const total=b.lots.reduce((s,l)=>s+l.cases,0), pct=r.requested?Math.round(100*r.allocated/r.requested):0;
 const rows=r.allocations.map(a=>{const l=lot(a.lot),flag=crossContactNotice(l);return '<div class="alloc-row"><div><strong>'+esc(l.name)+'</strong><small>'+esc(a.lot)+' · intake reviewed</small>'+(!flag.startsWith('No cross-contact')?'<small class="cross-contact-flag">'+esc(flag)+'</small>':'')+'</div><div class="route">'+icon("arrow")+'</div><div><strong>'+esc(need(a.need).name)+'</strong><small>'+esc(a.need)+' · receiver</small></div><div class="quantity">'+a.cases+'<small>cases</small></div></div>';}).join("");
 const held=r.held.length,baseline=expiryFirstBaseline(b.lots,b.needs,b.day);
 const priorityTotal=previewPolicy("priority").after,coverageTotal=previewPolicy("coverage").after;
 const requestHolds=b.localOnly?b.needs.filter(n=>requestWindowIssue(n.requestWindow,b.day,n.transit)):[];
 const pendingCases=b.lots.filter(l=>l.evidence!=="verified").reduce((s,l)=>s+l.cases,0);
 const metrics='<div class="metrics">'+metric("Proposed coverage",pct+"%",r.allocated+" of "+r.requested+" requested cases","check",true)+metric("Cases proposed",r.allocated,"Across "+r.allocations.length+" matches","box")+metric("Recorded inventory",total,pendingCases?pendingCases+" cases pending intake review":"No cases pending intake review","users")+metric("Lots awaiting check",held,held?"Intake review pending":"No pending lots","shield")+'</div>';
 const actions='<div class="board-actions"><div class="actions">'+btn("Review allocation","allocation-review","sliders")+btn("Export plan","export","download")+btn("Run assessment","run","play")+
 '<button class="btn" data-action="pick-list">Print draft pick list</button></div><details class="board-import"><summary>Import or exchange data</summary><div class="actions">'+btn("Import spreadsheet","spreadsheet","file")+btn("Import scenario","scenario","file")+btn("Exchange site requests","site-exchange","users")+'</div></details></div>';
 main.innerHTML=hero("OPERATIONS / 01","Surplus allocation","Match shelf-stable lots to receiver needs with a reviewable draft.")+
 briefPanel(b)+
 (requestHolds.length?'<div class="notice-box section"><strong>'+requestHolds.length+' receiver request'+(requestHolds.length===1?' is':'s are')+' on hold</strong><p>Confirm the request dates before these receivers can receive a proposal.</p><button class="btn" data-action="request-review" data-id="'+esc(requestHolds[0].id)+'">Review '+esc(requestHolds[0].name)+'</button></div>':'')+
 '<div class="board-context"><p><strong>Food-safety review required.</strong> Cross-contact information is unverified. A qualified lead decides whether a lot is safe to release.</p>'+
 '<details><summary>Board guide</summary><p>Start with the next decision, inspect the proposed matches, then check what remains. A case is the inventory unit in these records. Box or pallet size varies.</p></details>'+
 '<details><summary>Safety limits</summary><p>Unknown information blocks receivers with recorded allergen exclusions. Best-before is a quality date and does not establish safety.</p></details></div>'+
 metrics+(b.localOnly?"":agentEntry())+actions+
 '<p class="remaining-link"><a href="#remaining">See '+(total-r.allocated)+' unallocated cases and '+(r.requested-r.allocated)+' unfilled cases ↓</a></p>'+
 '<div class="layout"><section class="panel">'+panelHead("Proposed allocation","Case movements across the exchange.",pill("Draft plan"))+flowMap(b)+'<details class="flow-details"'+(b.localOnly?" open":"")+'><summary>Allocation details · '+r.allocations.length+' matches</summary><div class="alloc">'+(rows||'<div class="empty">No compatible matches. Review the evidence register.</div>')+'</div></details><div class="mobile-alloc alloc">'+(rows||'<div class="empty">No compatible matches.</div>')+'</div><div class="panel-note">'+icon("shield")+'<span>Proposal only · No shipments or commitments are made.</span></div></section>'+
 '<section class="panel">'+panelHead("Decision trace","How this plan was calculated.",btn("Ask about plan","question","info","small"))+
 '<ol class="trace"><li><span class="step">01</span><div><strong>Inspect evidence</strong><p>'+b.lots.filter(l=>l.evidence==="verified").length+' lots have reviewed intake records.</p></div></li><li><span class="step">02</span><div><strong>Check constraints</strong><p>Category, declared allergens, cross-contact records, arrival days and receiving weekdays.</p></div></li><li><span class="step">03</span><div><strong>Allocate cases</strong><p>Prioritize demand and earlier expiry within compatible matches.</p></div></li></ol>'+
 (r.requested>r.allocated?'<div class="trace-alert">'+icon("alert")+'<div><strong>'+(r.requested-r.allocated)+' cases unfilled</strong><p>Check the unassigned lots and receiver requirements below.</p>'+(r.held.length?'<button class="linkbtn" data-action="lot" data-id="'+esc(r.held[0])+'">Review waiting lot</button>':"")+'</div></div>':"")+
 '<div class="panel-note">'+icon("info")+'<button class="linkbtn" data-action="pair">Inspect a match</button>'+(r.held.length?'<button class="linkbtn" data-action="review-queue">Compare intake checks</button>':'')+'</div></section></div>'+
 sharedSitePanel(b)+remainderPanel(b)+
 '<section class="panel section">'+panelHead("Policy comparison","The simple baseline assigns each lot to the first compatible receiver.")+
 '<div class="notice-box">Current proposal: <strong>'+r.allocated+'</strong> cases · Simple baseline: <strong>'+baseline+'</strong> cases</div>'+
 '<p>Priority policy: <strong>'+priorityTotal+'</strong> cases. Coverage policy: <strong>'+coverageTotal+'</strong> cases. '+(priorityTotal===coverageTotal?'Both policies allocate the same total. Compare who receives the cases.':'The totals differ under these records.')+'</p>'+
 '<p class="muted">The baseline visits lots by best-before date and uses displayed receiver order. Results depend on the scenario and ordering. Active policy: '+(b.policy==="coverage"?"Coverage bands":"Priority-based")+'.</p><div class="dialog-actions">'+btn("Compare allocation policies","policy","sliders")+btn("Try a capacity change","capacity","sliders")+btn("Compare case weights","weight-compare","box")+'</div></section>'+
 '<div class="notice-box section">No participant study results are included in this release. <a href="./study.html" target="_blank" rel="noopener">Open the paired study</a> to record and compare voluntary sessions.</div>'+
 '<section class="panel section">'+panelHead("Policy comparison","Compare policies using the same recorded constraints.")+
 '<section class="panel section">'+panelHead("Receiver demand","Capacity and requirements from each receiving site.",(b.localOnly?"":btn(imported?"Refresh peer":"Read receiver profile","peer","link","small")))+
 '<div class="need-grid">'+b.needs.map(n=>{const filled=n.cases-(r.unfilled.find(x=>x.id===n.id)?.cases||0);return '<article class="need-card"><div class="label">'+esc(n.id)+(b.capacityOverrides.some(o=>o.id===n.id)?' · Scenario override':'')+'</div><h3>'+esc(n.name)+'</h3><p>'+esc(n.category)+' · '+n.minDays+' days on arrival · Closed: '+esc(closedText(n))+'</p>'+(n.siteId!==undefined?'<p>Shared site: '+esc(n.siteId)+' · '+n.siteCapacity+' cases total</p>':'')+(n.acceptedItems!==undefined?'<p>Requested item codes: '+esc(n.acceptedItems.join(', ')||'None')+'</p>':'')+(scheduleText(n)?'<p>'+esc(scheduleText(n))+'</p>':'')+'<div class="need-count"><span>'+filled+' / '+n.cases+' cases</span>'+pill(filled===n.cases?"Covered":"Partial",filled===n.cases?"":"warn")+'</div><div class="bar"><span style="width:'+(n.cases?Math.min(100,100*filled/n.cases):100)+'%"></span></div>'+weeklySchedule(n,b)+'</article>';}).join("")+'</div></section>'+
 '<section class="panel section">'+panelHead("Source inventory","Inspect the records behind the proposal.",btn("Scenario settings","settings","sliders","small"))+
 '<div class="table-wrap"><table><thead><tr><th>Lot</th><th>Cases</th><th>Best before</th><th>Evidence</th><th></th></tr></thead><tbody>'+b.lots.map(l=>'<tr><td><strong>'+esc(l.name)+'</strong><div class="muted">'+esc(l.id)+'</div></td><td>'+l.cases+'</td><td>'+esc(l.expires)+'</td><td>'+pill(l.evidence==="verified"?"Reviewed":"Pending",l.evidence==="verified"?"":"warn")+'</td><td><button class="linkbtn" data-action="lot" data-id="'+esc(l.id)+'">Inspect</button></td></tr>').join("")+'</tbody></table></div></section>'+
 '<p class="footnote">'+(b.localOnly?"Local records":"Synthetic scenario")+' · As of '+esc(b.day)+' · Assessment '+runCount+' · '+(b.localOnly?"Review status is a local assertion":"Intake review is simulated")+' and does not certify food safety.</p>';
}
function renderEvidence(){
 const b=getBoard();
 main.innerHTML=hero("RECORDS / 02","Evidence register","Review the source records and inspect why a lot can or cannot meet a receiver's requirements.",btn("Inspect a match","pair","shield"))+
 '<section class="panel">'+panelHead("Intake records",b.localOnly?"Review status is a local assertion.":"Evidence status is controlled by the reviewer in this sandbox.")+
 '<div class="table-wrap"><table><thead><tr><th>Lot</th><th>Record</th><th>Declared allergens</th><th>Status</th><th></th></tr></thead><tbody>'+b.lots.map(l=>'<tr><td><strong>'+esc(l.name)+'</strong><div class="muted">'+esc(l.id)+'</div></td><td>'+esc(l.source)+'</td><td>'+esc(l.allergens.join(", ")||"No allergens declared")+'</td><td>'+pill(l.evidence==="verified"?"Reviewed":"Pending",l.evidence==="verified"?"":"warn")+'</td><td><button class="linkbtn" data-action="lot" data-id="'+esc(l.id)+'">Review</button></td></tr>').join("")+'</tbody></table></div></section>'+
 '<section class="panel section">'+panelHead("Compatibility matrix","Every cell shows the current policy result.")+
 '<div class="table-wrap"><table><thead><tr><th>Lot</th>'+b.needs.map(n=>'<th>'+esc(n.name)+'</th>').join("")+'</tr></thead><tbody>'+b.lots.map(l=>'<tr><td><strong>'+esc(l.name)+'</strong></td>'+b.needs.map(n=>{const why=reasons(l,n,b.day);return '<td>'+pill(why.length?"Blocked":"Eligible",why.length?"warn":"")+'<div class="muted">'+esc(why.join(" · ")||"All checks passed")+'</div></td>';}).join("")+'</tr>').join("")+'</tbody></table></div></section>';
}
function renderAgents(){
 if(getBoard().localOnly){
  main.innerHTML=hero("WORKSPACE / 03","Agent workbench","Use the local guide to inspect the imported draft.")+
   '<section class="panel"><h2>Local data stays in this tab</h2><p>The guide uses fixed local rules for recorded questions and hypothetical capacity previews. It makes no model or network calls and cannot change the draft.</p>'+
   '<form id="local-guide-form" class="agent-form"><label for="local-guide-prompt">Question or preview request</label><textarea id="local-guide-prompt" maxlength="500" rows="3" required>How many cases are allocated?</textarea>'+
   '<button type="button" class="btn" data-action="local-guide-example">Fill a capacity preview request</button><button class="btn primary">Run local guide</button></form>'+
   '<div id="local-guide-result" aria-live="polite"></div></section>';return;
 }
 main.innerHTML=hero("NETWORK / 03","Agent workbench","Inspect the portable network and run the reference browser runtime against the current board.")+
 '<div class="layout"><section class="panel">'+panelHead("Run the network","The default uses the reference runtime’s scripted mock model.",pill("Local"))+
 '<form class="agent-form" id="agent-form"><label for="prompt">Request</label><textarea id="prompt" data-agent-check="input" rows="3" required>Why can L-107 not go to R-03?</textarea>'+
 '<button class="btn" type="button" data-action="agent-capacity-example">Fill a capacity preview request</button><p class="muted">Preview requests calculate a hypothetical change without applying it.</p>'+
 '<details><summary>Live model settings</summary><div class="agent-form"><p class="sub">A live request sends board data to the endpoint you choose. Keys stay in this page’s memory. Provider usage may incur charges.</p><label for="endpoint">OpenAI-compatible base URL</label><input id="endpoint" type="url" value="'+esc(agentSession?.endpoint||"https://api.openai.com/v1")+'"><label for="model">Model name</label><input id="model" value="'+esc(agentSession?.model||"")+'" placeholder="Model supported by your provider"><label for="key">API key</label><input id="key" type="password" autocomplete="off">'+(agentSession?'<p class="muted">A key is set for this session and endpoint.</p><button type="button" class="btn" data-action="landing-key-forget">Forget key</button>':'')+'<label><input id="guided-routing" type="checkbox" style="width:auto" checked> Ask the model to use the read-only question tool first for supported questions</label><p class="sub">This uses named tool selection. If your provider does not support it, turn it off to use automatic routing.</p><label><input id="live" type="checkbox" style="width:auto"'+(agentSession?' checked':'')+'> I consent to send this synthetic board to the selected provider</label></div></details>'+
 '<button class="btn primary" type="submit" data-agent-check="send">'+icon("play")+' Run network</button></form><div id="agent-result" aria-live="polite"></div></section>'+
 '<section class="panel">'+panelHead("Published artifacts","Files available to an external caller.")+
 '<div class="stack"><a href="./agent-manifest.json" target="_blank" rel="noreferrer">Agent manifest ↗</a><a href="./lotbridge.network.json" target="_blank" rel="noreferrer">Network definition ↗</a><a href="./receiver/agent-manifest.json" target="_blank" rel="noreferrer">Receiver manifest ↗</a><a href="./receiver/availability.json" target="_blank" rel="noreferrer">Receiver profile ↗</a></div>'+
 '<div class="panel-note">'+icon("info")+'<span>Mock responses verify wiring only. Live inference requires your own provider access.</span></div></section></div>';
}
function render(){
 document.querySelector("#crumb").textContent=titles[view];
 document.querySelectorAll("[data-view]").forEach(b=>{b.classList.toggle("active",b.dataset.view===view);if(b.dataset.view===view)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
 ({board:renderBoard,evidence:renderEvidence,agents:renderAgents}[view])();
}
function pairDialog(){
 const b=getBoard();
 dialog("Inspect compatibility",'<p>Choose a source and receiver to see every policy check.</p><form id="pair-form" class="agent-form"><label for="lot">Source lot</label><select id="lot">'+b.lots.map(l=>'<option value="'+esc(l.id)+'">'+esc(l.name)+' · '+esc(l.id)+'</option>').join("")+'</select><label for="need">Receiver</label><select id="need">'+b.needs.map(n=>'<option value="'+esc(n.id)+'">'+esc(n.name)+'</option>').join("")+'</select><button class="btn primary">Check compatibility</button></form><div id="pair-result" aria-live="polite"></div><div class="dialog-actions">'+btn("Close","close")+'</div>');
}
function lotDialog(id){
 const l=getBoard().lots.find(x=>x.id===id);if(!l)return;
 const b=getBoard(),blockers=intakeBlockers(l),after=l.evidence==="pending"&&!blockers.length?previewReview(id):null;
 const packaging=l.evidence==="verified"?esc(l.packaging||"Not recorded"):(blockers.length&&l.packaging!=="intact"?esc(l.packaging)+" declared · ":"")+"Not yet checked";
 const recall=l.evidence==="verified"?esc(l.recall||"Not recorded"):(blockers.length&&l.recall!=="clear"?esc(l.recall)+" declared · ":"")+"Not yet checked";
 dialog(l.name,'<p>'+esc(l.id)+' · '+esc(l.source)+'</p><div class="notice-box">'+(l.itemCode?'Item code: '+esc(l.itemCode)+'<br>':'')+'Best before '+esc(l.expires)+' · '+l.cases+' cases<br>Declared allergens: '+esc(l.allergens.join(", ")||"No allergens declared")+'<br>Packaging: '+packaging+'<br>Recall: '+recall+'<br>Cross-contact: '+(l.evidence==="verified"&&l.crossContact==="documented"?"Documented possibilities: "+esc((l.crossContactAllergens||[]).join(", ")||"None listed in the record"):"Unknown or not yet checked")+' </div>'+
 (l.intakeReview?'<p class="notice-box">Local lead attestation · '+esc(l.intakeReview.reference)+' · '+esc(l.intakeReview.date)+'. Credentials and source records are unverified.</p>':"")+
 (blockers.length?'<p class="notice-box">Recorded blocker: '+esc(blockers.join(". "))+'. Keep on hold until the responsible lead resolves the record.</p>':"")+(after?'<p class="notice-box">If the '+(b.localOnly?"lead records a review":"simulated check passes")+', the draft changes from '+b.result.allocated+' to '+after.allocated+' proposed cases.</p>':"")+
 '<p class="notice-box"><strong>Safety decision required.</strong> A qualified food-safety lead must check labels, handling, cross-contact and recalls before deciding whether to release a lot. Best-before describes quality. Changing this status only changes the draft.</p><div class="dialog-actions">'+btn("Close","close")+'<button class="btn primary" data-action="evidence-toggle" '+(blockers.length&&l.evidence==="pending"?"disabled ":"")+'data-id="'+esc(id)+'">'+(l.evidence==="verified"?"Mark pending":b.localOnly?"Mark reviewed locally":"Simulate intake check")+'</button></div>');
}
function requestReviewDialog(id){
 const b=getBoard(),n=b.needs.find(x=>x.id===id);if(!b.localOnly||!n)return;
 requestPreview=null;
 dialog('Record receiver request dates','<p>'+esc(n.name)+' · '+esc(n.id)+'</p><p class="notice-box">Record dates from the receiver’s request. The review date must cover arrival, '+n.transit+' day'+(n.transit===1?'':'s')+' after the planning date. This is a local assertion.</p>'+
  '<form id="request-review-form" class="agent-form" data-id="'+esc(id)+'"><label for="request-confirmed">Confirmed on</label><input id="request-confirmed" type="date" required value="'+esc(n.requestWindow?.confirmedOn||'')+'">'+
  '<label for="request-by">Review due by</label><input id="request-by" type="date" required value="'+esc(n.requestWindow?.reviewBy||'')+'">'+
  '<label><input id="request-attest" type="checkbox" required style="width:auto"> I checked these dates against the receiver’s request</label>'+
  '<button class="btn primary" type="submit">Preview effect</button></form><div id="request-preview" aria-live="polite"></div><div class="dialog-actions">'+btn('Cancel','close')+'</div>');
}
function showRequestPreview(form){
 requestPreview=null;const out=dc.querySelector('#request-preview');
 try{
  if(!dc.querySelector('#request-attest').checked)throw Error('Check the receiver’s request first.');
  const p=previewRequestWindow(form.dataset.id,{confirmedOn:dc.querySelector('#request-confirmed').value,reviewBy:dc.querySelector('#request-by').value});
  requestPreview=p;
  out.innerHTML='<div class="notice-box section"><strong>'+p.before+' → '+p.after+' proposed cases</strong><p>'+esc(p.issue||'The dates cover the planned arrival.')+'</p><ul>'+p.receivers.filter(r=>r.before!==r.after).map(r=>'<li>'+esc(r.name)+': '+r.before+' → '+r.after+'</li>').join('')+'</ul><button class="btn primary" data-action="request-apply">Record dates in draft</button></div>';
 }catch(err){out.textContent=err.message;}
}
function intakeReviewDialog(id){
 const labels={labels:"Product labels and declared allergens",handling:"Packaging and handling records",recall:"Current recall status",crossContact:"Cross-contact information, including unknowns"};
 const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
 const planningDay=getBoard().day,latest=today<planningDay?today:planningDay;
 dialog("Record a local intake review",'<p class="notice-box"><strong>Lead attestation only.</strong> This records a reported check. It does not certify safety or authorize a shipment.</p>'+
 '<p><a href="./parcel.html#donation-timing" target="_blank" rel="noopener noreferrer">Open optional Lebanon timing comparison in a new tab</a> · No lot data is transferred.</p>'+
 '<form id="intake-review-form" class="agent-form" data-id="'+esc(id)+'"><label for="review-ref">Anonymous review record reference</label><input id="review-ref" required minlength="2" maxlength="48" pattern="[A-Za-z0-9][A-Za-z0-9_-]{1,47}" placeholder="REVIEW-01">'+
 '<label for="review-date">Review date</label><input id="review-date" type="date" required max="'+esc(latest)+'" value="'+(today<=planningDay?today:'')+'"><small>Record the date the lead actually checked the lot, on or before the planning date.</small>'+
 '<fieldset><legend>Checks reported by the responsible lead</legend>'+REVIEW_CHECKS.map(key=>'<label><input type="checkbox" name="'+key+'" required style="width:auto"> '+labels[key]+'</label>').join("")+
 '</fieldset><label><input id="review-role" type="checkbox" required style="width:auto"> I am recording the responsible food-safety lead’s attestation</label><div id="review-error" role="alert"></div><div class="dialog-actions">'+btn("Close","close")+'<button class="btn primary" type="submit">Record review in draft</button></div></form>');
}
let fallbackQuestion="";
function offerLocalCheck(out,question){
 fallbackQuestion=String(question||"").slice(0,500);
 const button=document.createElement("button");button.type="button";button.className="btn section";button.dataset.action="question-fallback";button.textContent="Check question locally";out.append(button);
}
// Keep a supported question useful when a provider fails to read a fact.
// This answer is computed locally and is explicitly separate from model prose.
function showLocalRecovery(out,question,reason){
 const answer=answerQuestion(getBoard(),question);
 if(answer.status!=="answered")return false;
 const label=document.createElement("div"),body=document.createElement("p"),sources=document.createElement("p");
 label.className="label section";label.textContent="Local recorded answer · "+reason;
 body.textContent=answer.answer;sources.className="muted";
 sources.textContent="Sources: "+answer.sources.map(s=>s.kind+" "+s.id).join(" · ");
 out.replaceChildren(label,body,sources);offerLocalCheck(out,question);return true;
}
function questionDialog(prefill=""){
 dialog("Ask about the plan",'<p>Ask about a lot, a receiver, a compatible pair, totals or policy trade-offs. Answers use the current local draft.</p><div class="dialog-actions"><button class="btn" data-action="question-example">Try an example</button></div><form id="question-form" class="agent-form"><label for="question-input">Question</label><textarea id="question-input" rows="3" maxlength="500" required placeholder="Why can L-107 not go to R-03?"></textarea><button class="btn primary">Check recorded facts</button></form><div id="question-result" aria-live="polite"></div><div class="dialog-actions">'+btn("Close","close")+'</div>');
 if(prefill)dc.querySelector("#question-input").value=prefill;
}
function showDemand(index){
 const out=dc.querySelector("#demand-result");
 try{
  const r=inspectDemand(demandSnapshot,index);
  out.innerHTML='<div class="notice-box section"><strong>'+esc(r.name)+'</strong><p>Give Food observed this text at '+esc(r.found)+' (source timestamp).</p><p>Requested items as recorded</p><pre class="demand-text">'+esc(r.needs||"No request text in snapshot")+'</pre><p>Excess items as recorded</p><pre class="demand-text">'+esc(r.excess||"No excess text in snapshot")+'</pre><p><a href="'+esc(r.source)+'" target="_blank" rel="noopener noreferrer">Check the current Give Food page</a></p><p>Confirm quantities, timing, restrictions and safety with the receiver. This text does not create a request or allocation.</p></div>';
  if(demandHistory){
   const h=compareDemandHistory(demandSnapshot,demandHistory,index);
   const detail=h.status==='unavailable'?'<p>No matching record in the earlier rolling snapshot. Its prior request is unknown.</p>':
    '<p>'+(h.status==='changed'?'Request or excess text changed between snapshots.':'Request and excess text match across these snapshots.')+'</p><details><summary>Earlier text · '+esc(h.previous.found)+'</summary><p>Requested items as recorded</p><pre class="demand-text">'+esc(h.previous.needs||'No request text in snapshot')+'</pre><p>Excess items as recorded</p><pre class="demand-text">'+esc(h.previous.excess||'No excess text in snapshot')+'</pre></details>';
   out.insertAdjacentHTML('beforeend','<div class="notice-box section"><strong>Earlier snapshot comparison</strong>'+detail+'<p>These are public hints. Matching text does not confirm current needs.</p></div>');
  }
 }catch{out.textContent="This snapshot record could not be read.";}
}
function downloadSitePacket(packet){
 const blob=new Blob([JSON.stringify(packet,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='lotbridge-site-request-'+packet.siteId+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function siteExchangeDialog(){
 const sites=[...siteCaps(getBoard().needs).keys()];pendingSitePacket=null;
 dialog('Exchange site requests','<p>Share only one site’s request lines and capacity. The file excludes inventory and agent settings. Verify the sender and current requirements separately.</p>'+
 '<section class="notice-box section"><h3>Export a site</h3>'+(sites.length?'<label for="site-export">Shared site</label><select id="site-export">'+sites.map(id=>'<option value="'+esc(id)+'">'+esc(id)+'</option>').join('')+'</select><button type="button" class="btn" data-action="site-download">Download site request</button>':'<p>No shared sites are recorded on this board.</p>')+
 '<button type="button" class="btn" data-action="site-template">Download synthetic template</button></section>'+
 '<form id="site-form" class="agent-form"><h3>Review an incoming request</h3><label for="site-file">Open request JSON</label><input id="site-file" type="file" accept=".json,application/json"><label for="site-text">Request JSON</label><textarea id="site-text" rows="7" required></textarea>'+
 '<p>To set a common review window for all lines, enter both dates after checking with the site.</p><label for="site-confirmed">Confirmed on</label><input id="site-confirmed" type="date"><label for="site-review-by">Review by</label><input id="site-review-by" type="date"><label><input id="site-confirm" type="checkbox" style="width:auto"> I checked the current requirements with the site.</label>'+
 '<div class="dialog-actions"><button type="button" class="btn" data-action="site-example">Fill synthetic example</button><button class="btn primary">Validate and preview</button></div></form><div id="site-preview" aria-live="polite"></div><div class="dialog-actions">'+btn('Cancel','close')+'</div>');
}
function previewIncomingSite(){
 pendingSitePacket=null;const out=dc.querySelector('#site-preview');
 try{
  let input=dc.querySelector('#site-text').value;
  const confirmedOn=dc.querySelector('#site-confirmed').value,reviewBy=dc.querySelector('#site-review-by').value;
  if(confirmedOn||reviewBy){const packet=JSON.parse(input);if(!Array.isArray(packet.lines))throw Error('Invalid site request.');
   packet.lines=packet.lines.map(n=>({...n,requestWindow:{confirmedOn,reviewBy}}));input=JSON.stringify(packet);}
  const p=previewSitePacket(getBoard(),input),confirmed=dc.querySelector('#site-confirm').checked;
  const current=p.packet.lines.every(n=>n.requestWindow&&!requestWindowIssue(n.requestWindow,getBoard().day,n.transit));
  if(confirmed&&current)pendingSitePacket=input;
  out.innerHTML='<div class="notice-box section"><strong>'+esc(p.packet.siteId)+' · '+p.packet.siteCapacity+' cases shared capacity</strong><p>'+
   (p.replacing?'This replaces all existing lines for this site.':'This adds a new site.')+' '+(!getBoard().localOnly?'The demo will switch to local mode and all intake reviews will reset.':'Existing local intake reviews are retained.')+'</p><ul>'+
   p.changes.map(c=>{const line=p.packet.lines.find(n=>n.id===c.id),fields=p.details.find(d=>d.id===c.id).fields;return '<li>'+esc(c.id)+' · '+esc(c.status)+(line?' · '+esc(line.name)+' · '+line.cases+' cases · '+esc(line.category):'')+
    (fields.length?'<details><summary>Review field changes</summary><ul style="overflow-wrap:anywhere">'+fields.map(f=>'<li><strong>'+esc(f.field)+'</strong> · '+esc(f.before)+' → '+esc(f.after)+'</li>').join('')+'</ul></details>':'')+'</li>';}).join('')+
   '</ul><h3>Who gains or loses cases?</h3>'+
   (p.otherCasesLost?'<p class="notice-box"><strong>Other receivers lose '+p.otherCasesLost+' proposed cases.</strong> Review the changes before applying.</p>':'<p>No other receiver loses proposed cases.</p>')+
   (p.allocationChanges.length?'<ul>'+p.allocationChanges.map(r=>'<li>'+esc(r.name)+' ('+esc(r.id)+') · '+r.before+' → '+r.after+' proposed cases · '+r.requestedBefore+' → '+r.requestedAfter+' requested'+(r.incomingSite?' · Incoming site':'')+'</li>').join('')+'</ul>':'<p>No requested or proposed case counts change.</p>')+
   '<p>Comparison uses current intake reviews. Total proposed with those reviews: '+p.beforeAllocated+' → '+p.comparisonAllocated+'.</p>'+
   '<p>Proposed cases after import: '+p.afterAllocated+'. Requirements and sender are unverified.</p><p>'+(!current?'A current review window covering arrival is required for every line.':!confirmed?'Confirm the requirements with the site, then validate again.':'Review dates are recorded as your assertion.')+'</p>'+
   (pendingSitePacket?'<button type="button" class="btn primary" data-action="site-apply">Apply to local board</button>':'')+'</div>';
 }catch(err){out.textContent=err.message;}
}
function scenarioDialog(){
 pendingScenario=null;
 dialog("Import a local scenario",'<p>Use anonymized records only. Imported data stays in this tab, is lost on reload, and cannot be sent to network actions or model providers.</p><div class="dialog-actions">'+btn("Download template","scenario-template","download")+btn("Fill with mixed-week example","scenario-mixed","file")+btn("Try receiving hours","scenario-hours","clock")+btn("Try item matching","scenario-items","file")+btn("Try shared site capacity","scenario-sites","users")+'</div><details class="notice-box section"><summary>Inspect a public demand hint</summary><p>Historical Give Food snapshot, shared under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. <a href="https://github.com/givefood/data" target="_blank" rel="noopener noreferrer">Give Food source</a>. Text is preserved in source order. Check the linked page for current needs.</p><button type="button" class="btn" data-action="demand-example">Load snapshot</button><div id="demand-picker"></div><div id="demand-result" aria-live="polite"></div></details><details class="notice-box section"><summary>Inspect a public label record</summary><p>Paste an Open Food Facts product JSON response. This local check cannot approve a lot or populate a safety decision. The example uses historical Open Food Facts catalogue fields.</p><p><a href="https://github.com/openfoodfacts/openfoodfacts-apirestpython#example" target="_blank" rel="noopener noreferrer">Example source</a> · <a href="https://world.openfoodfacts.org/data" target="_blank" rel="noopener noreferrer">Data and licensing</a></p><form id="label-form" class="agent-form"><label for="label-text">Product JSON</label><textarea id="label-text" rows="5" required></textarea><div class="dialog-actions"><button type="button" class="btn" data-action="label-example">Fill historical example</button><button class="btn primary">Inspect label</button></div></form><div id="label-result" aria-live="polite"></div></details><p class="muted">Examples use synthetic records. The mixed-week example has 12 lots and 8 receivers. All imported lots start pending.</p><form id="scenario-form" class="agent-form"><label for="scenario-file">Open JSON file</label><input id="scenario-file" type="file" accept=".json,application/json"><label for="scenario-text">Scenario JSON</label><textarea id="scenario-text" rows="8" required placeholder="Paste a lotbridge-scenario/1 document"></textarea><button class="btn primary">Validate and preview</button></form><div id="scenario-preview" aria-live="polite"></div><div class="dialog-actions">'+btn("Cancel","close")+'</div>');
}
function spreadsheetDialog(){
 pendingScenario=null;
 dialog("Import spreadsheet records",'<p>Paste two tables from a spreadsheet or CSV. Use anonymized records only. All lots start pending review. Data stays in this tab.</p>'+
 '<div class="notice-box"><p>Use the example to copy the column headers. Cases must use the same unit across records. Categories are Grains, Pulses, Vegetables, Fruit, Protein, Dairy or Oils. Receivers may also use Any.</p>'+
 '<p>Separate list values with |. Use none-declared for an empty allergen declaration, none-recorded for empty receiver exclusions or closed days, and unknown for unknown cross-contact. Confirm all declarations against source records.</p>'+
 '<p>Weekdays run from 0 (Sunday) to 6 (Saturday). Optional acceptedItems uses exact item codes. Optional receivingWindows uses JSON. To block expired requests, include requestConfirmedOn and requestReviewBy as YYYY-MM-DD dates.</p></div>'+
 '<div class="dialog-actions">'+btn("Fill synthetic example","spreadsheet-example","file")+btn("Convert a weight report","donation-import","file")+'</div>'+
 '<form id="spreadsheet-form" class="agent-form"><label for="sheet-day">Planning date</label><input id="sheet-day" type="date" required>'+
 '<label for="sheet-lots">Source lots table</label><textarea id="sheet-lots" rows="5" required></textarea>'+
 '<label for="sheet-needs">Receiver requirements table</label><textarea id="sheet-needs" rows="5" required></textarea>'+
 '<button class="btn primary">Validate and preview</button></form><div id="sheet-preview" aria-live="polite"></div><div class="dialog-actions">'+btn("Cancel","close")+'</div>');
}
function donationDialog(){
 pendingScenario=null;
 dialog("Convert a weight report",'<p>Prepare a local scenario from a dry goods report. Use anonymized records. Enter the measured weight of one whole case for each lot. Partial cases and refrigerated rows are blocked.</p>'+
 '<div class="notice-box"><p>Complete the fields from your own lot records. A report alone cannot establish item identity, expiry or safety. All imported lots start pending review.</p>'+
 '<p>Required headers are reference, storage, pounds, casePounds, lotId, name, category, expires, allergens, packaging, recall, crossContact, crossContactAllergens. Optional itemCode uses an exact item code. Use DRY for dry storage. See the spreadsheet import guide for safety values.</p></div>'+
 '<div class="dialog-actions">'+btn("Fill synthetic example","donation-example","file")+btn("Check an incomplete report","report-triage","file")+btn("Back to spreadsheet import","spreadsheet","file")+'</div>'+
 '<form id="donation-form" class="agent-form"><label for="donation-day">Planning date</label><input id="donation-day" type="date" required>'+
 '<label for="donation-report">Completed weight report CSV or tabs</label><p class="muted">Use a unique source line reference for each row, such as a transaction ID plus line number. Repeated references stop the import for review.</p><textarea id="donation-report" rows="6" required></textarea>'+
 '<label for="donation-needs">Receiver requirements table</label><textarea id="donation-needs" rows="5" required></textarea>'+
 '<button class="btn primary">Validate and preview</button></form><div id="donation-preview" aria-live="polite"></div><div class="dialog-actions">'+btn("Cancel","close")+'</div>');
}
let triageRows=null,triageContext=null;
function triageDialog(){
 triageRows=null;
 triageContext={day:dc.querySelector('#donation-day')?.value||'',needs:dc.querySelector('#donation-needs')?.value||''};
 dialog('Check an incomplete weight report','<p>Find missing information before preparing a local intake. This worklist never creates inventory or approves food.</p>'+
  '<div class="notice-box">Use anonymous references. Required columns are reference, storage and pounds. Optional casePounds is the measured weight of one whole case. Use DRY, REFRIG or FROZEN for storage. Dry storage alone does not establish shelf stability.</div>'+
  '<div class="dialog-actions">'+btn('Fill synthetic example','triage-example','file')+'</div>'+
  '<form id="triage-form" class="agent-form"><label for="triage-input">Report CSV or tabs</label><textarea id="triage-input" rows="6" required></textarea><button class="btn primary">Check report</button></form>'+
  '<div id="triage-result" aria-live="polite"></div><div class="dialog-actions">'+btn('Back to weight conversion','triage-back','file')+btn('Close','close')+'</div>');
}
function showTriage(){
 const out=dc.querySelector('#triage-result');
 try{
  triageRows=triageReport(dc.querySelector('#triage-input').value);
  const dry=triageRows.filter(r=>r.preparable).length,batches=Math.ceil(dry/12);
  out.innerHTML='<div class="notice-box section"><strong>'+triageRows.length+' report rows checked</strong><p>'+dry+' dry rows can be prepared for further review. '+(triageRows.length-dry)+' need separation or correction first.</p>'+
   '<p>Case counts are arithmetic estimates from the supplied weights. Confirm the physical count, lot identity and safety records.</p>'+
   '<div class="table-wrap"><table><thead><tr><th>Reference</th><th>Calculated cases</th><th>Next steps</th></tr></thead><tbody>'+triageRows.slice(0,50).map(r=>'<tr><th scope="row">'+esc(r.reference)+'</th><td>'+(r.cases??'Unknown')+'</td><td>'+esc(r.tasks.join(' · '))+'</td></tr>').join('')+'</tbody></table></div>'+
   (triageRows.length>50?'<p>Showing the first 50 rows. Download the checklist for all rows.</p>':'')+
   '<div class="dialog-actions">'+btn('Download checklist','triage-download','download')+'</div>'+
   (batches?'<label for="triage-batch">Dry batch</label><select id="triage-batch">'+Array.from({length:batches},(_,i)=>'<option value="'+i+'">Batch '+(i+1)+'</option>').join('')+'</select>'+btn('Prepare intake template','triage-prepare','file','primary'):'')+'</div>';
 }catch(err){triageRows=null;out.textContent=err.message;}
}
function downloadTriage(){
 if(!triageRows)return;
 const url=URL.createObjectURL(new Blob([triageChecklist(triageRows)],{type:'text/csv'})),a=document.createElement('a');
 a.href=url;a.download='lotbridge-intake-checklist.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function returnToDonation(batch){
 const report=batch===undefined?'':triageBatch(triageRows,batch);
 donationDialog();dc.querySelector('#donation-day').value=triageContext?.day||'';
 dc.querySelector('#donation-needs').value=triageContext?.needs||'';
 dc.querySelector('#donation-report').value=report;
 if(report)dc.querySelector('#donation-preview').textContent='Complete the blank lot and safety fields from source records, then validate. Nothing has been imported.';
}
function downloadTemplate(local=false){
 const url=URL.createObjectURL(new Blob([local?serializeScenario(getBoard()):scenarioTemplate()],{type:"application/json"})),a=document.createElement("a");
 a.href=url;a.download=local?"lotbridge-local-scenario.json":"lotbridge-scenario-template.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function settings(){
 const b=getBoard();dialog("Scenario settings",'<p>Change the planning date to test shelf life sensitivity.</p><form id="date-form" class="agent-form"><label for="day">Planning date</label><input type="date" id="day" required value="'+esc(b.day)+'"><button class="btn primary">Apply date</button></form><div class="dialog-actions">'+(b.localOnly?btn("Download scenario inputs","scenario-save","download"):"")+btn("Reset scenario","reset","refresh")+btn("Close","close")+'</div>');
}


let weightReport=null;
function weightDialog(){
 const b=getBoard();weightReport=null;
 dialog('Compare case weights','<p>Cases can have different sizes. Enter the gross weight of one whole case for each lot you know. Leave unknown weights blank. This view does not change the allocation.</p>'+
 '<form id="weight-form" class="agent-form"><h3>Weight per case</h3>'+b.lots.map((l,i)=>'<label for="weight-'+i+'">'+esc(l.name)+' · '+esc(l.id)+'</label><input id="weight-'+i+'" inputmode="decimal" type="text" placeholder="Unknown (kg)" maxlength="8" aria-describedby="weight-help">').join('')+
 '<p id="weight-help">Use kilograms, from 0.001 to 1000, with up to three decimal places. Enter the same gross weight only if all cases in that lot are alike.</p><button class="btn primary">Compare weights</button></form>'+
 '<div id="weight-result" aria-live="polite"></div><div class="dialog-actions">'+btn('Close','close')+'</div>');
}
function showWeightComparison(form){
 const b=getBoard(),out=dc.querySelector('#weight-result');weightReport=null;out.textContent='';
 try{
  const entries=Object.fromEntries(b.lots.map((l,i)=>[l.id,form.querySelector('#weight-'+i).value]));
  const r=compareCaseWeights(b,entries);weightReport=r;
  const amount=x=>formatKg(x.knownGrams)+' known · '+x.unknownCases+' cases with unknown weight';
  out.innerHTML='<section class="notice-box section"><h3>Weight comparison</h3><p>Weights are entered estimates. Known subtotals exclude unknown cases. Neither policy optimizes weight.</p>'+
   '<div class="table-wrap"><table><thead><tr><th>Receiver</th><th>Priority</th><th>Coverage bands</th></tr></thead><tbody>'+b.needs.map(n=>'<tr><th scope="row">'+esc(n.name)+'</th><td>'+amount(r.policies.priority.receivers[n.id])+'</td><td>'+amount(r.policies.coverage.receivers[n.id])+'</td></tr>').join('')+
   '</tbody></table></div><p>Proposed under priority · '+amount(r.policies.priority.proposed)+'</p><p>Proposed under coverage bands · '+amount(r.policies.coverage.proposed)+'</p>'+
   '<h4>Unassigned inventory</h4>'+['priority','coverage'].map(p=>'<p>'+(p==='priority'?'Priority':'Coverage bands')+' · '+amount(r.policies[p].remaining)+'</p>').join('')+
   '<details><summary>Lot quantities and entered weights</summary><ul>'+b.lots.map(l=>'<li>'+esc(l.name)+' · '+esc(l.id)+' · '+l.cases+' cases · '+(r.weights[l.id]===null?'Weight unknown':formatKg(r.weights[l.id])+' per case')+' · '+r.policies.priority.lots[l.id].remaining+' unassigned under priority · '+r.policies.coverage.lots[l.id].remaining+' under coverage bands</li>').join('')+
   '</ul></details><button type="button" class="btn" data-action="weight-download">Download weight comparison</button></section>';
 }catch(err){out.textContent=err.message;}
}
function downloadWeightComparison(){
 if(!weightReport)return;
 const blob=new Blob([JSON.stringify(weightReport,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='lotbridge-weight-comparison.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function policyDialog(){
 const priority=previewPolicy("priority"),coverage=previewPolicy("coverage");
 const b=getBoard(),orderReview=baselineOrderReview(b.lots,b.needs,b.day);
 const pct=(n,d)=>d?Math.round(100*n/d)+"%":"—";
 const changes=priority.receivers.flatMap((r,i)=>{const delta=coverage.receivers[i].after-r.after;return delta?[esc(r.name)+" "+(delta>0?"gains ":"loses ")+Math.abs(delta)+" cases"]:[];});
 dialog("Compare allocation policies",'<p>Both policies first serve the maximum feasible number of cases under the recorded checks. They then use different weights to decide who receives them. Coverage bands give the first portions of each receiver’s demand more weight, which can move cases away from a fully covered receiver.</p><div class="table-wrap"><table><thead><tr><th>Receiver</th><th>Priority</th><th>Coverage bands</th></tr></thead><tbody>'+priority.receivers.map((r,i)=>'<tr><th scope="row">'+esc(r.name)+'</th><td>'+r.after+' / '+r.requested+' · '+pct(r.after,r.requested)+'</td><td>'+coverage.receivers[i].after+' / '+r.requested+' · '+pct(coverage.receivers[i].after,r.requested)+'</td></tr>').join("")+'</tbody></table></div><p>Switching to coverage bands: '+(changes.join("; ")||"No receiver changes")+'.</p><p>Totals: '+priority.after+' priority cases · '+coverage.after+' coverage-band cases. Results depend on the recorded constraints. Coverage bands do not guarantee equal shares.</p><div class="dialog-actions"><button class="btn" data-action="policy-apply" data-policy="priority">Use priority</button><button class="btn primary" data-action="policy-apply" data-policy="coverage">Use coverage bands</button>'+btn("Close","close")+'</div>');
 const label=orderReview.exhaustive?'receiver orders in total':'rotations in both directions';
 dc.querySelector('.dialog-actions').insertAdjacentHTML('beforebegin',
  '<div class="notice-box section"><strong>How sensitive is the simple baseline?</strong><p>Across '+orderReview.orders+' '+label+', it proposes '+orderReview.allocated[0]+'–'+orderReview.allocated[1]+' cases. The displayed order proposes '+orderReview.displayed.allocated+'.</p><p>Priority-weighted cases range from '+orderReview.weighted[0]+' to '+orderReview.weighted[1]+'. This sums cases multiplied by receiver priority. '+(orderReview.exhaustive?'All possible receiver orders were checked.':'Other orders may fall outside this sampled range.')+' Lot order and constraints stay fixed.</p></div>');
}

function capacityDialog(){
 const b=getBoard();capacityPreview=null;
 dialog("Try a receiver capacity change",'<p>Explore a capacity change before applying it to the local draft.</p><form id="capacity-form" class="agent-form"><label for="capacity-need">Receiver</label><select id="capacity-need">'+b.needs.map(n=>'<option value="'+esc(n.id)+'">'+esc(n.name)+' · '+n.cases+' cases</option>').join("")+'</select><label for="capacity-cases">New capacity (cases)</label><input id="capacity-cases" type="number" min="0" max="1000" step="1" required value="'+b.needs[0].cases+'"><button class="btn primary">Preview changes</button></form><div id="capacity-result" aria-live="polite"></div><div class="dialog-actions">'+(capacityUndo?btn("Undo last change","capacity-undo","refresh"):"")+btn("Close","close")+'</div>');
 dc.querySelector("#capacity-need").onchange=e=>{dc.querySelector("#capacity-cases").value=b.needs.find(n=>n.id===e.target.value).cases;capacityPreview=null;dc.querySelector("#capacity-result").innerHTML="";};
 dc.querySelector("#capacity-cases").oninput=()=>{capacityPreview=null;dc.querySelector("#capacity-result").innerHTML="";};
}
function showCapacityPreview(id,cases){
 try{
  const p=previewCapacity(id,cases);capacityPreview=p;
  const result=dc.querySelector("#capacity-result");
  result.innerHTML='<div class="notice-box section"><strong>'+p.before+' → '+p.after+' allocated cases</strong><p>Capacity '+p.previous+' → '+p.cases+'. Receiver allocations change as follows.</p><ul>'+p.receivers.map(r=>'<li>'+esc(r.name)+': '+r.before+' → '+r.after+' cases</li>').join("")+'</ul><button class="btn primary" data-action="capacity-apply">Apply to draft</button></div>';
 }catch(e){dc.querySelector("#capacity-result").textContent=e.message;capacityPreview=null;}
}

  function peerDiffHtml(profile){
   const p=previewPeerProfile(profile);
   const rows=p.changes.map(c=>'<li><strong>'+esc(c.field)+'</strong> · '+esc(c.before)+' → '+esc(c.after)+'</li>').join("");
   return '<div class="notice-box section"><strong>Changes to this draft</strong>'+
    (rows?'<ul>'+rows+'</ul>':'<p>No recorded fields change.</p>')+
    '<p>Newly eligible lots: '+esc(p.newlyEligible.join(", ")||"None")+'<br>Lots no longer eligible: '+esc(p.noLongerEligible.join(", ")||"None")+'</p>'+
    '<p>Check changes with the receiver before applying. Eligibility here uses recorded constraints only.</p></div>';
  }
  function peerDialog(){
 dialog("Read receiver profile",'<p>Read the bundled Community Shelf profile. This demo fetches a local public JSON file and shares no board data.</p><div class="notice-box">Destination: '+esc(new URL('./receiver/availability.json',location.href).href)+'</div><div class="dialog-actions">'+btn("Cancel","close")+btn("Allow and read","peer-confirm","link","primary")+'</div>');
}
function requestNetworkConsent(info){
 // The reference runtime supplies a host; display the configured full origin.
 const candidates=engine?.top?.manifest?.allowed_peers||[];
 const destination=candidates.map(x=>{try{return new URL(x);}catch{return null;}}).find(u=>u?.host===info.peerOrigin||u?.origin===info.peerOrigin)?.origin||info.peerOrigin;
 return new Promise(resolve=>{
  let decision="decline";
  dialog("Allow network request?",'<p>Another site will receive the request text shown below.</p><div class="notice-box"><strong>'+esc(info.peerLabel||"Receiver network")+'</strong><br>'+esc(destination)+'<p>'+esc(info.requestText||"")+'</p></div><div class="dialog-actions"><button class="btn" id="network-decline">Decline</button><button class="btn primary" id="network-allow">Allow once</button></div>');
  const finish=value=>{decision=value;modal.close();};
  dc.querySelector("#network-decline").onclick=()=>finish("decline");
  dc.querySelector("#network-allow").onclick=()=>finish("allow");
  modal.addEventListener("close",()=>resolve(decision),{once:true});
 });
}
async function connectPeer(){
 try{
  const res=await fetch("./receiver/availability.json",{credentials:"omit"});if(!res.ok)throw Error("Profile unavailable");
  const n=validatePeerProfile(await res.json());
  const current=getBoard().needs.find(x=>x.id===n.id);
  if(!current)throw Error("Unknown receiver");
  pendingPeer=n;dc.innerHTML='<h2 id="dialog-title">Review receiver profile</h2><p>'+esc(n.name)+' · '+esc(n.id)+'</p><div class="notice-box">Capacity '+n.cases+' cases<br>Minimum arrival life '+n.minDays+' days<br>Transit '+n.transit+' days<br>Closed weekdays: '+esc(closedText(n))+'<br>Excluded declarations: '+esc(n.avoid.join(", ")||"None")+(n.acceptedItems!==undefined?'<br>Requested item codes: '+esc(n.acceptedItems.join(', ')||'None'):'')+(scheduleText(n)?'<br>'+esc(scheduleText(n)):'')+'</div>'+peerDiffHtml(n)+'<p>Apply this validated profile to the local draft?</p><div class="dialog-actions">'+btn("Cancel","close")+btn("Apply profile","peer-apply","check","primary")+'</div>';
 }catch(e){notice(e.message);}
}
async function exportPlan(){
 let audit,digest;
 try{audit=makeAudit(getBoard());digest=await digestAudit(audit);}catch{notice("Export requires a secure context such as localhost or HTTPS.");return;}
 const blob=new Blob([JSON.stringify({audit,sha256:digest},null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="lotbridge-draft.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notice("Draft exported");
}
document.addEventListener("input",e=>{
 if(e.target.id==='local-guide-prompt'){const out=document.querySelector('#local-guide-result');if(out)out.textContent='';}
 if(e.target.id.startsWith('weight-')&&e.target.id!=='weight-result'){
  weightReport=null;const out=dc.querySelector('#weight-result');if(out)out.textContent='';
 }
 if(['request-confirmed','request-by','request-attest'].includes(e.target.id)){
  requestPreview=null;const out=dc.querySelector('#request-preview');if(out)out.textContent='';
  if(e.target.id!=='request-attest')dc.querySelector('#request-attest').checked=false;
 }
 if(e.target.id==='triage-input'){triageRows=null;const out=dc.querySelector('#triage-result');if(out)out.textContent='';}
 if(["landing-endpoint","landing-model","landing-key"].includes(e.target.id)&&agentSession){
  agentSession=null;const status=document.querySelector("#landing-key-status");
  if(status)status.textContent="Settings changed. Set the key again to use live inference.";
 }
 if(e.target.id==="scenario-text"){pendingScenario=null;const out=dc.querySelector("#scenario-preview");if(out)out.textContent="";}
 if(["site-text","site-confirmed","site-review-by","site-confirm"].includes(e.target.id)){pendingSitePacket=null;if(e.target.id!=="site-confirm")dc.querySelector('#site-confirm').checked=false;const out=dc.querySelector("#site-preview");if(out)out.textContent="";}
 if(["sheet-day","sheet-lots","sheet-needs"].includes(e.target.id)){pendingScenario=null;const out=dc.querySelector("#sheet-preview");if(out)out.textContent="";}
 if(["donation-day","donation-report","donation-needs"].includes(e.target.id)){pendingScenario=null;const out=dc.querySelector("#donation-preview");if(out)out.textContent="";}
});
document.addEventListener("change",async e=>{
 if(e.target.id==="demand-record"){showDemand(Number(e.target.value));return;}
 if(e.target.id==="site-file"){
  const file=e.target.files[0],input=dc.querySelector('#site-text'),out=dc.querySelector('#site-preview');
  if(!file)return;pendingSitePacket=null;out.textContent='';
  if(file.size>30000){out.textContent='File exceeds 30,000 bytes.';return;}
  try{const content=await file.text();if(input.isConnected&&e.target.files[0]===file){input.value=content;dc.querySelector('#site-confirm').checked=false;pendingSitePacket=null;out.textContent='';}}catch{if(out.isConnected)out.textContent='Could not read file.';}return;
 }
 if(e.target.id!=="scenario-file")return;
 const file=e.target.files[0];if(!file)return;
 const input=dc.querySelector("#scenario-text"),out=dc.querySelector("#scenario-preview");pendingScenario=null;out.textContent="";
 if(file.size>100000){out.textContent="File exceeds 100,000 bytes.";return;}
 try{const content=await file.text();if(!input.isConnected)return;if(e.target.files[0]!==file)return;pendingScenario=null;out.textContent="";input.value=content;}catch{out.textContent="Could not read file.";}
});
document.addEventListener("click",async e=>{
 const nav=e.target.closest("[data-view]");if(nav){
  const wasOpen=closeWorkspaceMenu();view=nav.dataset.view;render();
  if(wasOpen)main.focus();return;
 }
 if(e.target.closest("#workspace-nav a")&&closeWorkspaceMenu())navToggle.focus();
 const el=e.target.closest("[data-action]");if(!el)return;
 switch(el.dataset.action){
 case "close":close();break;
 case "site-exchange":siteExchangeDialog();break;
 case 'request-review':requestReviewDialog(el.dataset.id);break;
 case 'request-apply':{
  if(!requestPreview||!dc.querySelector('#request-attest')?.checked)break;
  try{setRequestWindow(requestPreview.id,requestPreview.window);requestPreview=null;close();render();notice('Receiver request dates recorded');}catch(err){notice(err.message);}
  break;
 }
 case "site-template":downloadSitePacket(exampleSitePacket());break;
 case "site-download":try{downloadSitePacket(sitePacket(getBoard(),dc.querySelector('#site-export').value));}catch(err){notice(err.message);}break;
 case "site-example":dc.querySelector('#site-text').value=JSON.stringify(exampleSitePacket(),null,2);dc.querySelector('#site-confirm').checked=false;dc.querySelector('#site-confirmed').value='';dc.querySelector('#site-review-by').value='';pendingSitePacket=null;dc.querySelector('#site-preview').textContent='Synthetic example filled. Validate before applying.';break;
 case "site-apply":{
  if(!pendingSitePacket||agentBusy){notice('Validate the request and wait for any network run.');break;}
  try{applySitePacket(pendingSitePacket);pendingSitePacket=null;pendingPeer=null;capacityUndo=null;capacityPreview=null;imported=false;runCount=1;view='board';close();render();notice('Site request applied locally');}catch(err){notice(err.message);}break;
 }
 case "landing-key-save":{
  const key=document.querySelector("#landing-key").value.trim(),endpoint=document.querySelector("#landing-endpoint").value.trim(),model=document.querySelector("#landing-model").value.trim();
  const status=document.querySelector("#landing-key-status");
  if(!key||!model||!/^https:\/\/[^/]+/.test(endpoint)){status.textContent="Enter an HTTPS endpoint, model and key.";break;}
  agentSession={key,endpoint,model};document.querySelector("#landing-key").value="";
  status.textContent="Live key set for this tab.";break;
 }
 case "landing-key-forget":{
  agentSession=null;
  const status=document.querySelector("#landing-key-status");
  if(status)status.textContent="Scripted demo · no key set";
  const live=document.querySelector("#live");if(live)live.checked=false;
  el.closest("details")?.removeAttribute("open");break;
 }
 case 'agent-capacity-example':{
  const input=document.querySelector('#prompt');input.value='Preview receiver R-03 at 10 cases.';input.focus();break;
 }
 case "run":{
  const report=assessProposal(getBoard());runCount++;render();
  dialog("Assessment results",'<p>Independent checks of the current local proposal.</p><div class="notice-box"><strong>'+ (report.passed?"Checks passed":"Checks need attention")+'</strong><p>'+report.checkedPairs+' lot–receiver pairs checked · '+report.blockedPairs+' blocked · '+report.matchCount+' proposed matches · '+report.allocated+' cases.</p></div>'+(report.issues.length?'<ul>'+report.issues.map(i=>'<li>'+esc(i)+'</li>').join("")+'</ul>': '<p>Proposed matches satisfy recorded compatibility and capacity limits.</p>')+'<p>These checks do not certify food safety or confirm shipments.</p><div class="dialog-actions">'+btn("Close","close")+'</div>');
  break;
 }
 case "export":exportPlan();break;
 case "allocation-review":openAllocationReview(getBoard(),dialog);break;
 case "pick-list":printDraftPickList();break;
 case "pair":pairDialog();break;
 case "lot":lotDialog(el.dataset.id);break;
 case "review-queue":reviewQueueDialog();break;
 case "evidence-toggle":{const b=getBoard(),l=b.lots.find(x=>x.id===el.dataset.id);if(b.localOnly&&l.evidence==="pending"){intakeReviewDialog(l.id);break;}setEvidence(l.id,l.evidence==="verified"?"pending":"verified");close();render();notice("Evidence status updated");break;}
 case "policy":policyDialog();break;
 case "local-guide-example":{
  const input=document.querySelector('#local-guide-prompt');if(!input||!getBoard().localOnly)break;
  input.value='Preview receiver '+getBoard().needs[0].id+' at 10 cases.';
  document.querySelector('#local-guide-result').textContent='';input.focus();break;
 }
 case "weight-compare":weightDialog();break;
 case "weight-download":downloadWeightComparison();break;
 case "policy-apply":setPolicy(el.dataset.policy);close();render();notice("Allocation policy updated");break;
 case "capacity":capacityDialog();break;
 case "capacity-apply":if(capacityPreview){const p=capacityPreview;setCapacity(p.id,p.cases);capacityUndo={id:p.id,cases:p.previous};capacityPreview=null;close();render();notice("Capacity scenario applied");}break;
 case "capacity-undo":if(capacityUndo){setCapacity(capacityUndo.id,capacityUndo.cases);capacityUndo=null;capacityPreview=null;close();render();notice("Capacity change undone");}break;
 case "settings":settings();break;
 case "question":questionDialog();break;
 case "question-fallback":questionDialog(fallbackQuestion);break;
 case "question-example":{const b=getBoard();dc.querySelector("#question-input").value=b.localOnly?"Check "+b.lots[0].id+" for "+b.needs[0].id+"?":"Why can L-107 not go to R-03?";dc.querySelector("#question-input").focus();break;}
 case "scenario":scenarioDialog();break;
 case "spreadsheet":spreadsheetDialog();break;
 case "donation-import":donationDialog();break;
 case 'report-triage':triageDialog();break;
 case 'triage-example':dc.querySelector('#triage-input').value=triageExample();triageRows=null;dc.querySelector('#triage-result').textContent='Synthetic example filled. Check the report to continue.';break;
 case 'triage-download':downloadTriage();break;
 case 'triage-back':returnToDonation();break;
 case 'triage-prepare':if(triageRows)returnToDonation(Number(dc.querySelector('#triage-batch').value));break;
 case "donation-example":{
  const sample=donationExample();dc.querySelector('#donation-day').value=sample.day;
  dc.querySelector('#donation-report').value=sample.report;dc.querySelector('#donation-needs').value=sample.needs;
  pendingScenario=null;dc.querySelector('#donation-preview').textContent='Synthetic example filled. Validate before loading.';break;
 }
 case "spreadsheet-example":{
  const sample=spreadsheetExample();dc.querySelector("#sheet-day").value=sample.day;
  dc.querySelector("#sheet-lots").value=sample.lots;dc.querySelector("#sheet-needs").value=sample.needs;
  pendingScenario=null;dc.querySelector("#sheet-preview").textContent="Synthetic example filled. Validate before loading.";break;
 }
 case "demand-example":{
   const picker=dc.querySelector("#demand-picker"),out=dc.querySelector("#demand-result");
   try{const response=await fetch("./research/givefood/requests.json",{credentials:"omit"});if(!response.ok)throw Error();const data=await response.json();if(!picker.isConnected)return;demandSnapshot=data;
    picker.innerHTML='<label for="demand-record">Food bank in snapshot</label><select id="demand-record"></select>';const select=picker.querySelector("select");
    data.records.forEach((r,i)=>{const option=document.createElement("option");option.value=String(i);option.textContent=r.name;select.append(option);});demandHistory=null;showDemand(0);
    try{const h=await fetch('./research/givefood/previous-requests.json',{credentials:'omit'});if(!h.ok)throw Error();const history=await h.json();
     if(picker.isConnected&&demandSnapshot===data){demandHistory=history;showDemand(Number(select.value));}
    }catch{/* The current snapshot remains usable without the optional history. */}
   }catch{if(out.isConnected)out.textContent="Snapshot could not be loaded.";}break;
  }
  case "label-example":dc.querySelector("#label-text").value=exampleLabel;dc.querySelector("#label-result").textContent="Historical example filled. Inspect to see the limits.";break;
 case "scenario-template":downloadTemplate();break;
case "scenario-mixed":
  case "scenario-hours":
  case "scenario-sites":
  case "scenario-items":{
 const input=dc.querySelector("#scenario-text"),out=dc.querySelector("#scenario-preview"),before=input.value;
 try{const response=await fetch(el.dataset.action==="scenario-sites"?"./examples/shared-site.json":el.dataset.action==="scenario-hours"?"./examples/receiving-window.json":el.dataset.action==="scenario-items"?"./examples/item-mismatch.json":"./examples/mixed-week.json",{credentials:"omit"});if(!response.ok)throw Error();const sample=await response.text();parseScenario(sample);
  if(input.isConnected&&input.value===before){input.value=sample;pendingScenario=null;out.textContent="Example filled in. Validate and preview before loading.";}}
 catch{if(out.isConnected)out.textContent="Example could not be loaded. Try the template or a local file.";}
 break;
}
 case "scenario-save":if(getBoard().localOnly)downloadTemplate(true);break;
 case "scenario-apply":{
  if(!pendingScenario||agentBusy){notice("Wait for the current network run to finish");break;}
  try{loadLocalScenario(pendingScenario);pendingScenario=null;pendingPeer=null;capacityUndo=null;capacityPreview=null;imported=false;runCount=1;view="board";close();render();notice("Local scenario loaded");}catch(err){notice(err.message);}
  break;
 }
 case "reset":if(getBoard().localOnly&&!confirm("Discard this local scenario and return to the demo?"))break;resetBoard();capacityUndo=null;capacityPreview=null;imported=false;runCount=1;close();render();notice("Scenario reset");break;
 case "peer":if(!getBoard().localOnly)peerDialog();break;
 case "peer-confirm":if(!getBoard().localOnly)await connectPeer();break;
 case "peer-apply":if(!getBoard().localOnly&&pendingPeer){if(capacityUndo?.id===pendingPeer.id)capacityUndo=null;applyPeerProfile(pendingPeer,new URL("./receiver/availability.json",location.href).href);pendingPeer=null;imported=true;close();render();notice("Receiver profile applied");}break;
 }
});
document.addEventListener("submit",async e=>{
 if(e.target.id==='local-guide-form'){
  e.preventDefault();const out=document.querySelector('#local-guide-result');
  try{
   const r=runLocalGuide(getBoard(),document.querySelector('#local-guide-prompt').value);
   out.innerHTML='<section class="notice-box section"><h3>Local guide result</h3><p>'+esc(r.answer.answer)+'</p>'+
    (r.answer.sources.length?'<p>Records: '+r.answer.sources.map(s=>esc(s.kind+' '+s.id)).join(' · ')+'</p>':'')+
    '<details><summary>Local execution trace</summary><ul>'+r.steps.map(s=>'<li>'+esc(s.tool+' · '+s.status)+'</li>').join('')+'</ul><p>No network calls or draft changes.</p></details></section>';
  }catch(err){out.textContent=err.message;}
  return;
 }
 if(e.target.id==='weight-form'){e.preventDefault();showWeightComparison(e.target);return;}
 if(e.target.id==='request-review-form'){e.preventDefault();showRequestPreview(e.target);return;}
 if(e.target.id==='triage-form'){e.preventDefault();showTriage();return;}
 if(e.target.id==="intake-review-form"){
  e.preventDefault();const form=e.target;
  try{
   const checks=Object.fromEntries(REVIEW_CHECKS.map(key=>[key,form.elements.namedItem(key).checked]));
   if(!dc.querySelector("#review-role").checked)throw Error("Record the responsible lead’s attestation first");
   setEvidence(form.dataset.id,"verified",{protocol:REVIEW_PROTOCOL,role:"food-safety lead",reference:dc.querySelector("#review-ref").value.trim(),date:dc.querySelector("#review-date").value,checks});
   close();render();notice("Local review recorded in draft");
  }catch(err){dc.querySelector("#review-error").textContent=err.message;}
  return;
 }
 if(e.target.id==="donation-form"){
  e.preventDefault();pendingScenario=null;const out=dc.querySelector('#donation-preview');
  try{
   const r=donationScenario(dc.querySelector('#donation-day').value,dc.querySelector('#donation-report').value,dc.querySelector('#donation-needs').value);
   pendingScenario=r.json;
   out.innerHTML='<div class="notice-box section"><strong>Valid weight conversion</strong><ul>'+r.rows.map(x=>'<li>'+esc(x.reference)+' · '+esc(x.id)+' · '+esc(x.pounds)+' lb ÷ '+esc(x.casePounds)+' lb per case = '+x.cases+' cases</li>').join('')+
    '</ul><p>All lots start pending review. Loading replaces the current draft.</p><button class="btn primary" data-action="scenario-apply">Load local scenario</button></div>';
  }catch(err){out.textContent=err.message;}
 }else if(e.target.id==="site-form"){
  e.preventDefault();previewIncomingSite();
 }else if(e.target.id==="spreadsheet-form"){
  e.preventDefault();pendingScenario=null;const out=dc.querySelector("#sheet-preview");
  try{
   const json=spreadsheetScenario(dc.querySelector("#sheet-day").value,dc.querySelector("#sheet-lots").value,dc.querySelector("#sheet-needs").value);
   const parsed=parseScenario(json);pendingScenario=json;
   out.innerHTML='<div class="notice-box section"><strong>Valid spreadsheet</strong><p>'+parsed.lots.length+' lots · '+parsed.needs.length+' receivers. All lots begin pending review. Loading replaces the current draft.</p><button class="btn primary" data-action="scenario-apply">Load local scenario</button></div>';
  }catch(err){out.textContent=err.message;}
  return;
 }
 if(e.target.id==="question-form"){
  e.preventDefault();const r=answerQuestion(getBoard(),dc.querySelector("#question-input").value);
  dc.querySelector("#question-result").innerHTML='<div class="notice-box section"><strong>'+(r.status==="answered"?"Recorded answer":"More information needed")+'</strong><p>'+esc(r.answer)+'</p>'+(r.sources.length?'<p>Sources: '+r.sources.map(x=>esc(x.kind+" "+x.id)).join(" · ")+'</p>':"")+"</div>";
 }else if(e.target.id==="label-form"){
  e.preventDefault();const out=dc.querySelector("#label-result");
  try{
   const r=inspectLabel(dc.querySelector("#label-text").value);
   const describe=x=>!x.known?"Unknown or not listed":(x.tags.join(", ")+(x.unmapped.length?" · Includes unsupported tags":""));
     out.innerHTML='<div class="notice-box section"><strong>'+esc(r.name)+' · '+esc(r.code)+'</strong><p>Declared tags: '+esc(describe(r.declared))+'</p><p>Trace tags: '+esc(describe(r.traces))+'</p><p>Supported declared tags: '+esc(r.declared.mapped.join(", ")||"None mapped")+'</p><p>Supported trace tags: '+esc(r.traces.mapped.join(", ")||"None mapped")+'</p><p>Manual review required. '+esc(r.limitations.join(" "))+'</p><a href="https://world.openfoodfacts.org/product/'+r.code+'" target="_blank" rel="noopener noreferrer">View catalogue record</a></div>';
  }catch(err){out.textContent=err.message;}
 }else if(e.target.id==="scenario-form"){
  e.preventDefault();pendingScenario=null;const input=dc.querySelector("#scenario-text").value,out=dc.querySelector("#scenario-preview");
  try{const parsed=parseScenario(input);pendingScenario=input;out.innerHTML='<div class="notice-box section"><strong>Valid scenario</strong><p>'+parsed.lots.length+' lots · '+parsed.needs.length+' receivers · '+esc(parsed.day)+'. All lots begin pending review. This replaces the current draft.</p><button class="btn primary" data-action="scenario-apply">Load local scenario</button></div>';}catch(err){out.textContent=err.message;}
 }else if(e.target.id==="capacity-form"){e.preventDefault();showCapacityPreview(dc.querySelector("#capacity-need").value,Number(dc.querySelector("#capacity-cases").value));
 }else if(e.target.id==="pair-form"){
  e.preventDefault();const r=checkPair(document.querySelector("#lot").value,document.querySelector("#need").value);
  const b=getBoard(),lot=b.lots.find(l=>l.id===r.lot),need=b.needs.find(n=>n.id===r.need);
  const next=!r.eligible&&lot&&need?nextCompatibleDay(lot,need,b.day):null;
  document.querySelector("#pair-result").innerHTML='<div class="notice-box section">'+pill(r.eligible?"Eligible":"Blocked",r.eligible?"":"warn")+'<p>'+esc(r.reasons.join(" · ")||"All recorded constraints passed.")+'</p>'+(!r.eligible?'<p>'+(next?'Earliest compatible planning date within 14 days: <strong>'+esc(next)+'</strong>.':'No compatible planning date found in the next 14 days.')+' This is a hypothetical check; capacity and shipment approval remain unconfirmed.</p>':"")+'</div>';
 }else if(e.target.id==="date-form"){
  e.preventDefault();try{setDay(document.querySelector("#day").value);close();render();notice("Planning date updated");}catch(err){notice(err.message);}
 }else if(e.target.id==="landing-agent-form"){
  e.preventDefault();if(agentBusy||getBoard().localOnly)return;
  const prompt=document.querySelector("#landing-prompt").value;
  view="agents";render();
  document.querySelector("#prompt").value=prompt;
  if(agentSession)document.querySelector("#live").closest("details").open=true;
  document.querySelector("#agent-form").requestSubmit();
 }else if(e.target.id==="agent-form"){
  e.preventDefault();if(agentBusy||getBoard().localOnly)return;
  const keyField=document.querySelector("#key");
  const live=document.querySelector("#live").checked,guided=document.querySelector('#guided-routing')?.checked===true,model=document.querySelector("#model").value.trim(),endpoint=document.querySelector("#endpoint").value.trim(),
   key=keyField.value||(agentSession?.endpoint===endpoint?agentSession.key:""),prompt=document.querySelector("#prompt").value;
  const out=document.querySelector("#agent-result");
  if(live&&(!key||!model||!/^https:\/\/[^/]+/.test(endpoint))){out.textContent="Enter a model, key and HTTPS endpoint for live inference.";return;}
  agentBusy=true;out.textContent="Loading browser network…";
  try{
   const {Engine}=await import("./runtime/engine.js");
   const {TraceBus}=await import("./runtime/trace.js");
   const trace=new TraceBus();
   engine=new Engine({originUrl:new URL(".",location.href).href.replace(/\/$/,""),trace,byokKey:live?key:"",routerOverride:live?endpoint:"",modelOverride:live?model:""});
   engine.onConsent=requestNetworkConsent;
   const loaded=await engine.loadTop();
   const routing=live&&guided?installQuestionRouting(engine.top.llm,getBoard):null;
   const result=await engine.run(prompt);
   const capacityRequest=parseCapacityRequest(prompt);
   const checked=live||capacityRequest?groundedDisplay(getBoard(),prompt,trace.spans.values(),{questionReadOnly:routing?.state.guided===true}):null;
   if(capacityRequest&&!live&&checked.status!=='verified'){
    out.textContent='The capacity preview could not be verified. Check the receiver ID and case count.';return;
   }
   if(live&&checked.status==="unread"){
    if(showLocalRecovery(out,prompt,routing?.state.guided?"model did not read the requested question":"model did not read local facts"))return;
    out.textContent="The model returned without a successful local fact read. Its answer is withheld. Check the question locally or inspect the network settings.";
    offerLocalCheck(out,prompt);return;
   }
   if(live&&checked.status==="unsupported"){
    out.textContent="The model's answer is withheld because this question has no supported local answer. "+checked.answer.answer;
    offerLocalCheck(out,prompt);return;
   }
   out.innerHTML='<div class="section"><div class="label">'+(live?"Live model run · recorded answer":"Scripted mock response")+'</div><pre class="output"></pre><div class="muted"></div></div>';
   const board=getBoard();
   out.querySelector("pre").textContent=live||capacityRequest?checked.answer.answer+"\n\nSources: "+checked.answer.sources.map(s=>s.kind+" "+s.id).join(" · "):(typeof result==="string"?result:"Scripted run completed. Open the trace to inspect tool and receiver calls.");
   out.querySelector(".muted").textContent="Network loaded · "+loaded.validation.errors.length+" validation errors";
 const spans=[...trace.spans.values()].filter(s=>s.status!=="running"&&["tool","remote_call","remote_fetch","model_call"].includes(s.kind));
   const details=document.createElement("details");details.className="section";
   const summary=document.createElement("summary");summary.textContent="Execution trace ("+spans.length+" steps)";details.append(summary);
   const traceList=document.createElement("pre");traceList.className="output";traceList.textContent=spans.map(s=>s.kind+(s.tool?" "+s.tool:"")+" · "+s.status+(s.error?" · "+s.error:"")).join("\n");
   details.append(traceList);out.append(details);
   if(!live){
   const responseDetails=document.createElement("details");responseDetails.className="section";
   const responseTitle=document.createElement("summary");responseTitle.textContent="Raw runtime response";
   const responseBody=document.createElement("pre");responseBody.className="output";
   responseBody.textContent=typeof result==="string"?result:JSON.stringify(result,null,2);
   responseDetails.append(responseTitle,responseBody);out.append(responseDetails);
   }
  }catch(err){
   if(!live||!showLocalRecovery(out,prompt,"network run failed")){out.textContent="Network run failed: "+err.message;offerLocalCheck(out,prompt);}
  }
  finally{keyField.value="";engine=null;agentBusy=false;}
 }
});
const navToggle=document.querySelector("#nav-toggle"),sidebar=document.querySelector(".sidebar");
function closeWorkspaceMenu(){
 const wasOpen=navToggle.getAttribute("aria-expanded")==="true";
 navToggle.setAttribute("aria-expanded","false");sidebar.removeAttribute("data-nav-open");
 return wasOpen;
}
navToggle.addEventListener("click",()=>{
 if(navToggle.getAttribute("aria-expanded")==="true"){closeWorkspaceMenu();return;}
 navToggle.setAttribute("aria-expanded","true");sidebar.dataset.navOpen="true";
});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&navToggle.getAttribute("aria-expanded")==="true"){
  closeWorkspaceMenu();navToggle.focus();
 }
});
matchMedia("(min-width:701px)").addEventListener("change",e=>{if(e.matches)closeWorkspaceMenu();});
render();

