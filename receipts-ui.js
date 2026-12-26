import {openReceiptAudit,reconcileReceipts,restoreReceipts,receiptCsv,RECEIPT_REASONS} from './receipts.js';
import {makeAudit,digestAudit} from './audit.js';
import {getBoard} from './state.js';
import {supplementBalances,buildSupplement,supplementCsv,readOtherReservations} from './supplement.js';
import {reviewHistory,historyExample,historyCsv} from './history-review.js';
import {reviewDispositions,restoreDispositions,dispositionCsv,DISPOSITION_REASONS} from './dispositions.js';
import {reviewSuitability,restoreSuitability,suitabilityCsv,SUITABILITY_REASONS} from './suitability.js';
const $=id=>document.getElementById(id);
let opened=null,rows=[],report=null,loadVersion=0,supplement=null,historyReview=null,historyKind='unverified-local',closureControls=[],stockControls=[];
let disposition=null,dispositionVersion=0,dispositionControls=[];
let suitability=null,suitabilityVersion=0,suitabilityControls=[];
const key=(a,b)=>JSON.stringify([a,b]);
function invalidateHistory(){historyReview=null;$('history-result').hidden=true;$('history-confirm').checked=false;}
function invalidateSupplement(){supplement=null;$('supplement-result').hidden=true;$('history-panel').hidden=true;$('supplement-confirm').checked=false;invalidateHistory();}
function invalidateDisposition(){disposition=null;dispositionVersion++;$('disposition-result').hidden=true;}
function invalidateSuitability(){suitability=null;suitabilityVersion++;$('suitability-result').hidden=true;}
function invalidate(){report=null;$('receipt-result').hidden=true;$('disposition-panel').hidden=true;invalidateDisposition();$('suitability-panel').hidden=true;invalidateSuitability();$('supplement-panel').hidden=true;invalidateSupplement();}
function status(message){$('receipt-status').textContent=message;}
function option(value,label){const o=document.createElement('option');o.value=value;o.textContent=label;return o;}
function selectRecords(){
 for(const [id,list] of [['extra-lot',opened.audit.inventory],['extra-need',opened.audit.receiverProfiles]]){
  $(id).replaceChildren(...list.map(r=>option(r.id,r.id+' · '+r.name)));
 }
}
function draw(){
 const parent=$('receipt-rows');parent.replaceChildren();
 rows.forEach((r,i)=>{
  const card=document.createElement('fieldset'),legend=document.createElement('legend');
  legend.textContent=r.lot+' → '+r.need+' · '+r.planned+' proposed cases';card.append(legend);
  const qLabel=document.createElement('label'),q=document.createElement('input'),rLabel=document.createElement('label'),reason=document.createElement('select');
  q.id='received-'+i;q.type='number';q.min='0';q.max='100000';q.step='1';q.value=r.received===null?'':String(r.received);
  qLabel.htmlFor=q.id;qLabel.textContent='Reported cases (blank means unknown)';
  reason.id='reason-'+i;rLabel.htmlFor=reason.id;rLabel.textContent='Receipt reason';
  reason.append(option('','Choose a reason'),...Object.entries(RECEIPT_REASONS).map(([v,l])=>option(v,l)));
  reason.value=r.reason||'';
  q.oninput=()=>{r.received=q.value===''?null:Number(q.value);r.reason=r.received===null?null:r.received===r.planned&&r.planned>0?'as-planned':null;reason.value=r.reason||'';invalidate();};
  reason.onchange=()=>{r.reason=reason.value||null;invalidate();};
  card.append(qLabel,q,rLabel,reason);
  if(r.planned===0){const remove=document.createElement('button');remove.type='button';remove.className='btn';remove.textContent='Remove unexpected pair';remove.onclick=()=>{rows.splice(i,1);invalidate();draw();};card.append(remove);}
  parent.append(card);
 });
}
function setOpened(value){
 opened=value;rows=reconcileReceipts(opened,[]).entries;invalidate();$('anonymous').checked=false;
 $('report-file').value='';selectRecords();draw();$('receipt-entry').hidden=false;
 status((opened.audit.scenario==='Synthetic shelf-stable inventory'?'Synthetic proposal opened.':'Local proposal opened. Source authenticity remains unverified.')+
  (opened.audit.allocationReview?' Coordinator-reviewed draft · '+opened.audit.allocationReview.reason+'.':''));
}
function beginLoad(){opened=null;rows=[];invalidate();$('receipt-entry').hidden=true;return ++loadVersion;}
async function readJson(file){if(!file||file.size>2*1024*1024)throw Error('Choose a JSON file under 2 MiB.');return JSON.parse(await file.text());}
$('audit-file').onchange=async e=>{
 const version=beginLoad();
 const requireLocal=$('require-local').checked;
 try{const value=await openReceiptAudit(await readJson(e.target.files[0]),{requireLocal});if(version===loadVersion)setOpened(value);}catch(err){if(version===loadVersion){e.target.value='';status(err.message);}}
};
$('require-local').onchange=()=>{beginLoad();$('audit-file').value='';status('Selection changed. Open a proposal again.');};
$('receipt-example').onclick=async()=>{
 const version=beginLoad();
 try{const audit=makeAudit(getBoard()),value=await openReceiptAudit({audit,sha256:await digestAudit(audit)},{requireLocal:$('require-local').checked});if(version===loadVersion)setOpened(value);}
 catch(err){if(version===loadVersion)status(err.message);}
};
$('report-file').onchange=async e=>{
 if(!opened)return;
 const current=opened;
 try{const input=await readJson(e.target.files[0]);if(opened!==current)return;const restored=restoreReceipts(current,input);rows=restored.entries;invalidate();draw();$('anonymous').checked=false;status('Matching report restored. Review the entries before calculating.');}
 catch(err){if(opened===current)status(err.message);}
};
$('add-receipt').onclick=()=>{
 const lot=$('extra-lot').value,need=$('extra-need').value;
 if(rows.some(r=>key(r.lot,r.need)===key(lot,need))){status('This pair is already listed. Edit its reported quantity above.');return;}
 rows.push({lot,need,planned:0,received:null,reason:null});invalidate();draw();status('Unexpected pair added. Enter its reported quantity.');
 $('received-'+(rows.length-1)).focus();
};
function renderSummary(s){
 const out=$('receipt-summary'),p=document.createElement('p');
 p.textContent=s.plannedCases+' proposed cases · '+s.reportedCases+' reported received across '+s.reportedPairs+' pairs. '+s.unreportedPlannedCases+' proposed cases have no reported quantity.';
 const p2=document.createElement('p');p2.textContent='For pairs with reports, '+s.plannedOnReportedPairs+' cases were proposed. '+s.unplannedReportedCases+' reported cases were on unplanned pairs.';
 out.replaceChildren(p,p2);
 const h=document.createElement('h3'),wrap=document.createElement('div'),table=document.createElement('table'),head=document.createElement('thead'),tr=document.createElement('tr'),body=document.createElement('tbody');
 h.textContent='By receiver';wrap.className='table-wrap';
 for(const title of ['Receiver','Proposed','Reported','Proposed on reported pairs','Unreported proposal']){const th=document.createElement('th');th.scope='col';th.textContent=title;tr.append(th);}
 head.append(tr);table.append(head,body);
 for(const r of s.byReceiver){const row=document.createElement('tr'),id=document.createElement('th');id.scope='row';id.textContent=r.id;row.append(id);
  for(const v of [r.planned,r.reportedPairs?r.reported:'No report',r.plannedOnReportedPairs,r.unreportedPlanned]){const td=document.createElement('td');td.textContent=v;row.append(td);}body.append(row);}
 wrap.append(table);out.append(h,wrap);
 const discrepancies=document.createElement('p');discrepancies.textContent=s.discrepancyPairs+' reported pairs differ from the proposal.';out.append(discrepancies);
 if(s.warnings.length){const h=document.createElement('h3'),ul=document.createElement('ul');h.textContent='Counts needing review';
  for(const w of s.warnings){const li=document.createElement('li');li.textContent=w.kind==='compatibility'
   ?w.lot+' → '+w.need+' · '+w.reported+' reported despite recorded blockers: '+w.blocks.join(', ')
   :w.kind+' '+w.id+' · '+w.reported+' reported versus '+w.recorded+' recorded';ul.append(li);}out.append(h,ul);
 }
 const note=document.createElement('p');note.className='muted';note.textContent='These are entered reports. Unknown quantities are excluded from reported totals. No delivery is independently verified.';out.append(note);
}
function prepareDispositions(){
 invalidateDisposition();dispositionControls=[];$('disposition-rows').replaceChildren();$('disposition-status').textContent='';
 $('disposition-file').value='';
 for(const r of report.entries.filter(r=>r.received>0)){
  const card=document.createElement('fieldset'),legend=document.createElement('legend');
  legend.textContent=r.lot+' → '+r.need+' · '+r.received+' reported received';card.append(legend);
  const controls={lot:r.lot,need:r.need};
  for(const [field,title] of [['retained','Retained for distribution'],['returned','Returned after receipt'],['discarded','Discarded after receipt']]){
   const label=document.createElement('label'),input=document.createElement('input');
   input.id='disposition-'+dispositionControls.length+'-'+field;input.type='number';input.min='0';input.max=String(r.received);input.step='1';
   label.htmlFor=input.id;label.textContent=title;card.append(label,input);controls[field]=input;
  }
  const label=document.createElement('label'),select=document.createElement('select');select.id='disposition-reason-'+dispositionControls.length;
  label.htmlFor=select.id;label.textContent='Discard reason';select.append(option('','Choose if discarded'),...Object.entries(DISPOSITION_REASONS).map(([v,l])=>option(v,l)));
  card.append(label,select);controls.reason=select;dispositionControls.push(controls);$('disposition-rows').append(card);
 }
 $('disposition-panel').hidden=!dispositionControls.length;
}
function showDisposition(result){
 disposition=result;const s=result.summary;
 $('disposition-summary').textContent=s.received+' reported received · '+s.retained+' retained · '+s.returned+' returned · '+s.discarded+' discarded · '+s.unknown+' unknown disposition. '+result.receiptWarnings+' receipt warnings remain for review. No safety or impact is verified.';
 $('disposition-result').hidden=false;
}
$('disposition-file').onchange=async e=>{
 invalidateDisposition();const version=dispositionVersion,current=report;
 try{
  if(!current)throw Error('Calculate a receipt report first.');
  const saved=await readJson(e.target.files[0]),result=await restoreDispositions(current,saved);
  if(version!==dispositionVersion||current!==report)return;
  for(const c of dispositionControls){const r=result.rows.find(x=>key(x.lot,x.need)===key(c.lot,c.need));
   const has=r&&(r.retained||r.returned||r.discarded);
   for(const field of ['retained','returned','discarded'])c[field].value=has?String(r[field]):'';
   c.reason.value=has?r.reason||'':'';
  }
  showDisposition(result);$('disposition-status').textContent='Matching disposition report restored.';
 }catch(error){if(version===dispositionVersion)$('disposition-status').textContent=error.message;}
};
$('disposition-form').oninput=()=>{invalidateDisposition();$('disposition-status').textContent='';};
$('disposition-form').onchange=()=>{invalidateDisposition();$('disposition-status').textContent='';};
$('disposition-form').onsubmit=async e=>{
 e.preventDefault();invalidateDisposition();const version=dispositionVersion,current=report;
 try{
  if(!current)throw Error('Calculate a receipt report first.');
  const entries=dispositionControls.flatMap(c=>{
   const values=[c.retained,c.returned,c.discarded].map(x=>x.value);
   if(values.every(v=>v==='')&&!c.reason.value)return [];
   if(values.some(v=>v===''))throw Error('Enter all three quantities for a reported row, including zeros.');
   return [{lot:c.lot,need:c.need,retained:Number(values[0]),returned:Number(values[1]),discarded:Number(values[2]),reason:c.reason.value||null}];
  });
  const result=await reviewDispositions(current,entries);if(version!==dispositionVersion||current!==report)return;
  showDisposition(result);$('disposition-status').textContent='Disposition report calculated locally.';
 }catch(error){if(version===dispositionVersion)$('disposition-status').textContent=error.message;}
};
$('disposition-json').onclick=()=>{if(disposition)download(JSON.stringify(disposition,null,2),'application/json','lotbridge-dispositions.json');};
$('disposition-csv').onclick=()=>{if(disposition)download(dispositionCsv(disposition),'text/csv;charset=utf-8','lotbridge-dispositions.csv');};

function prepareSuitability(){
 invalidateSuitability();suitabilityControls=[];$('suitability-rows').replaceChildren();
 $('suitability-status').textContent='';$('suitability-file').value='';
 for(const r of report.entries.filter(r=>r.received>0)){
  const card=document.createElement('fieldset'),legend=document.createElement('legend');
  legend.textContent=r.lot+' → '+r.need+' · '+r.received+' reported received';card.append(legend);
  const c={lot:r.lot,need:r.need,reasons:{}};
  for(const [field,title] of [['assessed','Cases assessed for intended use'],['suitable','Assessed cases reported suitable']]){
   const label=document.createElement('label'),input=document.createElement('input');
   input.id='suitability-'+suitabilityControls.length+'-'+field;input.type='number';input.min='0';input.max=String(r.received);input.step='1';
   label.htmlFor=input.id;label.textContent=title;card.append(label,input);c[field]=input;
  }
  const group=document.createElement('fieldset'),heading=document.createElement('legend');heading.textContent='Reported barriers, if any';group.append(heading);
  for(const [value,title] of Object.entries(SUITABILITY_REASONS)){
   const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.style.width='auto';
   label.append(input,document.createTextNode(' '+title));group.append(label);c.reasons[value]=input;
  }
  card.append(group);suitabilityControls.push(c);$('suitability-rows').append(card);
 }
 $('suitability-panel').hidden=!suitabilityControls.length;
}
function showSuitability(result){
 suitability=result;const s=result.summary;
 $('suitability-summary').textContent=s.suitable+' suitable of '+s.assessed+' assessed cases · '+s.unsuitable+
  ' reported unsuitable · '+s.unassessed+' unassessed. Site reports are unverified and do not establish consumption or safety.';
 $('suitability-result').hidden=false;
}
$('suitability-form').oninput=()=>{invalidateSuitability();$('suitability-status').textContent='';};
$('suitability-form').onchange=()=>{invalidateSuitability();$('suitability-status').textContent='';};
$('suitability-form').onsubmit=async e=>{
 e.preventDefault();invalidateSuitability();const version=suitabilityVersion,current=report;
 try{
  const entries=suitabilityControls.flatMap(c=>{
   const reasons=Object.entries(c.reasons).filter(([,v])=>v.checked).map(([k])=>k);
   if(c.assessed.value===''&&c.suitable.value===''&&!reasons.length)return [];
   if(c.assessed.value===''||c.suitable.value==='')throw Error('Enter both counts or leave the entire row blank.');
   return [{lot:c.lot,need:c.need,assessed:Number(c.assessed.value),suitable:Number(c.suitable.value),reasons}];
  });
  const result=await reviewSuitability(current,entries);if(version!==suitabilityVersion||current!==report)return;
  showSuitability(result);$('suitability-status').textContent='Suitability reports calculated locally.';
 }catch(err){if(version===suitabilityVersion)$('suitability-status').textContent=err.message;}
};
$('suitability-file').onchange=async e=>{
 invalidateSuitability();const version=suitabilityVersion,current=report;
 try{
  const result=await restoreSuitability(current,await readJson(e.target.files[0]));
  if(version!==suitabilityVersion||current!==report)return;
  for(const c of suitabilityControls){
   const r=result.rows.find(x=>key(x.lot,x.need)===key(c.lot,c.need));
   c.assessed.value=r?.assessed??'';c.suitable.value=r?.suitable??'';
   for(const [k,v] of Object.entries(c.reasons))v.checked=!!r?.reasons.includes(k);
  }
  showSuitability(result);$('suitability-status').textContent='Matching suitability report restored.';
 }catch(err){if(version===suitabilityVersion)$('suitability-status').textContent=err.message;}
};
$('suitability-json').onclick=()=>{if(suitability)download(JSON.stringify(suitability,null,2),'application/json','lotbridge-suitability.json');};
$('suitability-csv').onclick=()=>{if(suitability)download(suitabilityCsv(suitability),'text/csv;charset=utf-8','lotbridge-suitability.csv');};
function closedPairs(){return closureControls.filter(c=>c.input.checked).map(c=>({lot:c.lot,need:c.need}));}
function refreshBalances(){
 try{
  const balances=supplementBalances(opened,report,closedPairs(),readOtherReservations($('other-reservations').value));
  for(const control of stockControls){
   const b=balances.lots.find(l=>l.id===control.id);
   control.input.max=String(b.heldForReview?0:b.remaining);
   control.input.disabled=b.heldForReview;
   control.note.textContent=b.reported+' reported · '+b.reserved+' original reserved · '+b.otherReserved+' other reserved · '+
    (b.heldForReview?'Rejected lot, fresh review required':b.remaining+' potentially available in records');
  }
  $('supplement-status').textContent='Recorded balances are limits. Confirm physical stock separately.';
  $('supplement-form').querySelector('button[type="submit"]').disabled=false;
 }catch(error){
  $('supplement-status').textContent=error.message;
  $('supplement-form').querySelector('button[type="submit"]').disabled=true;
  for(const c of stockControls){c.input.disabled=true;c.note.textContent='Balance unavailable until the conflict is resolved.';}
 }
}
function prepareSupplementForm(){
 closureControls=[];stockControls=[];invalidateSupplement();$('other-reservations').value='';
 const closureRoot=$('supplement-closures'),stockRoot=$('supplement-stock');
 closureRoot.replaceChildren();stockRoot.replaceChildren();
 for(const row of report.entries.filter(r=>r.received!==null&&r.received<r.planned)){
  const label=document.createElement('label'),input=document.createElement('input');
  input.type='checkbox';input.style.width='auto';
  label.append(input,document.createTextNode(' '+row.lot+' → '+row.need+' · '+row.received+' of '+row.planned+' reported. No further cases expected.'));
  closureRoot.append(label);closureControls.push({input,lot:row.lot,need:row.need});
  input.onchange=()=>{invalidateSupplement();refreshBalances();};
 }
 if(!closureControls.length){const p=document.createElement('p');p.textContent='No reported shortfalls to close.';closureRoot.append(p);}
 for(const [i,lot] of opened.audit.inventory.entries()){
  const label=document.createElement('label'),input=document.createElement('input'),note=document.createElement('p');
  input.type='number';input.min='0';input.step='1';input.required=true;input.value='0';input.id='supplement-stock-'+i;
  label.htmlFor=input.id;label.textContent=lot.id+' · Confirmed available cases';
  note.className='muted';stockRoot.append(label,input,note);stockControls.push({id:lot.id,input,note});
 }
 $('supplement-day').min=opened.audit.planningDate;$('supplement-day').value=opened.audit.planningDate;
 $('supplement-policy').value=opened.audit.policy==='lotbridge-policy/2-coverage'?'coverage':'priority';
 $('supplement-panel').hidden=false;refreshBalances();
}
function renderSupplement(draft){
 const root=$('supplement-summary'),p=document.createElement('p'),list=document.createElement('ul');
 p.textContent=draft.allocated+' additional cases proposed. The original proposal remains unchanged.';
 for(const a of draft.allocations){const li=document.createElement('li');li.textContent=a.lot+' → '+a.need+' · '+a.cases+' cases';list.append(li);}
 const note=document.createElement('p');note.className='muted';note.textContent='Proposal only. Review current safety, stock and receiving conditions before any action.';
 root.replaceChildren(p,list,note);
}
$('supplement-form').oninput=e=>{
 if(e.target!==$('supplement-confirm')||!e.target.checked)invalidateSupplement();
 if(e.target===$('other-reservations'))refreshBalances();
};
$('supplement-form').onsubmit=e=>{
 e.preventDefault();supplement=null;$('supplement-result').hidden=true;
 try{
  if(!report||!$('supplement-confirm').checked)throw Error('Confirm the current records first.');
  supplement=buildSupplement(opened,report,{closedPairs:closedPairs(),otherReservations:readOtherReservations($('other-reservations').value),
   confirmedStock:stockControls.map(c=>({lot:c.id,cases:Number(c.input.value)})),
   day:$('supplement-day').value,mode:$('supplement-policy').value});
  renderSupplement(supplement);$('supplement-result').hidden=false;$('history-panel').hidden=false;
  $('history-form').reset();historyKind='unverified-local';invalidateHistory();$('history-status').textContent='';
  const end=new Date(Date.parse(supplement.originalPlanningDate+'T00:00:00Z')-86400000).toISOString().slice(0,10);
  $('history-end').max=end;$('history-start').max=end;
  $('supplement-status').textContent='Supplemental proposal prepared locally.';
 }catch(error){$('supplement-status').textContent=error.message;}
};
$('supplement-json').onclick=()=>{if(supplement)download(JSON.stringify(supplement,null,2),'application/json','lotbridge-supplement.json');};
$('supplement-csv').onclick=()=>{if(supplement)download(supplementCsv(supplement),'text/csv;charset=utf-8','lotbridge-supplement.csv');};
$('history-form').oninput=e=>{
 if(e.target!==$('history-confirm')||!e.target.checked)invalidateHistory();
};
$('history-example').onclick=()=>{
 if(!supplement)return;
 const end=Date.parse(supplement.originalPlanningDate+'T00:00:00Z')-86400000;
 $('history-end').value=new Date(end).toISOString().slice(0,10);
 $('history-start').value=new Date(end-29*86400000).toISOString().slice(0,10);
 $('history-table').value=historyExample(supplement);historyKind='synthetic';invalidateHistory();
 $('history-status').textContent='Synthetic example loaded. These are invented history counts.';
};
$('history-clear').onclick=()=>{
 $('history-form').reset();historyKind='unverified-local';invalidateHistory();
 $('history-status').textContent='History cleared. Enter anonymous local records.';
};
function renderHistory(review){
 const root=$('history-summary'),p=document.createElement('p'),wrap=document.createElement('div'),table=document.createElement('table');
 p.textContent=(review.inputKind==='synthetic'?'Synthetic example':'Unverified review')+' · History '+review.historyKind+' · Proposal '+review.proposalKind+' · '+review.start+' to '+review.end;
 wrap.className='table-wrap';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Historical coverage by receiver');
 const head=document.createElement('thead'),tr=document.createElement('tr'),body=document.createElement('tbody');
 for(const title of ['Receiver','Past requested','Past received','Days with receipt','Current requested','Current reported','Original reserved','Other reserved','Additional','Reported coverage','Projected coverage']){
  const th=document.createElement('th');th.scope='col';th.textContent=title;tr.append(th);
 }
 head.append(tr);table.append(head,body);
 const percent=n=>n===null?'No requests':(n*100).toFixed(1)+'%';
 for(const r of review.receivers){
  const row=document.createElement('tr'),id=document.createElement('th');id.scope='row';id.textContent=r.receiver;row.append(id);
  for(const v of [r.historicalRequested,r.historicalReceived,r.historicalDaysReceived,r.currentRequested,r.currentReported,r.stillReserved,r.otherReserved,r.additionalProposed,percent(r.reportedCoverage),percent(r.projectedCoverage)]){
   const td=document.createElement('td');td.textContent=v;row.append(td);
  }body.append(row);
 }
 wrap.append(table);const note=document.createElement('p');note.className='muted';
 note.textContent='Coverage uses historical and current requested cases. The projection assumes all reservations and additional cases are received. Days count dates with any receipt, not deliveries.';
 root.replaceChildren(p,wrap,note);
}
$('history-form').onsubmit=e=>{
 e.preventDefault();invalidateHistory();
 try{
  // Native required validation ran before the submit event.
  if(!supplement)throw Error('Prepare a supplemental draft first.');
  historyReview=reviewHistory(supplement,{table:$('history-table').value,start:$('history-start').value,end:$('history-end').value,kind:historyKind});
  renderHistory(historyReview);$('history-result').hidden=false;$('history-status').textContent='Coverage review calculated locally.';
 }catch(error){$('history-status').textContent=error.message;}
};
$('history-json').onclick=()=>{if(historyReview)download(JSON.stringify(historyReview,null,2),'application/json','lotbridge-history-review.json');};
$('history-csv').onclick=()=>{if(historyReview)download(historyCsv(historyReview),'text/csv;charset=utf-8','lotbridge-history-review.csv');};
$('receipt-form').onsubmit=e=>{
 e.preventDefault();invalidate();
 try{
  if(rows.some(r=>r.planned===0&&r.received===null))throw Error('Enter a quantity for each unexpected pair or remove it.');
   report=reconcileReceipts(opened,rows);renderSummary(report.summary);$('receipt-result').hidden=false;prepareDispositions();prepareSuitability();prepareSupplementForm();
  status('Reconciliation calculated. Download the report to keep it.');
 }catch(err){status(err.message);}
};
$('receipt-download').onclick=()=>{
 if(!report)return;
 download(JSON.stringify(report,null,2),'application/json','lotbridge-receipt-report.json');
};
$('receipt-csv').onclick=()=>{if(report)download(receiptCsv(report),'text/csv;charset=utf-8','lotbridge-receipt-report.csv');};
function download(content,type,name){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
