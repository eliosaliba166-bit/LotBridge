import {makeAudit,digestAudit} from './audit.js';
import {reviewAllocation} from './allocation-review.js';
import {ALLOCATION_REASONS} from './allocation-review-contract.js';
import {crossContactNotice} from './allergens.js';

// This creates a separate reviewed export. It never changes the board or sends data.
export function openAllocationReview(board,showDialog){
 const original=makeAudit(board);
 showDialog('Review allocation with a coordinator',
  '<p>Revise the proposed case counts for recorded compatible pairs. The board stays unchanged. A reviewed export can contain fewer cases than the automatic proposal.</p>'+
  '<p class="notice-box">Proposal only. Check source records and receiver preferences with the responsible people. This does not authorize shipments or resolve safety holds.</p>'+
  '<form id="allocation-review-form" class="agent-form"><div id="allocation-review-pairs"></div>'+
  '<label for="allocation-review-reason">Reason for the adjustment</label><select id="allocation-review-reason" required><option value="">Choose a reason</option></select>'+
  '<label for="allocation-review-reference">Anonymous review reference</label><input id="allocation-review-reference" required minlength="2" maxlength="48" pattern="[A-Za-z0-9][A-Za-z0-9_-]{1,47}" placeholder="REVIEW-01">'+
  '<div class="dialog-actions"><button class="btn primary" type="submit">Preview reviewed draft</button><button class="btn" type="button" id="allocation-review-reset">Restore counts</button></div></form>'+
  '<div id="allocation-review-result" aria-live="polite"></div><div class="dialog-actions"><button class="btn" data-action="close">Close</button></div>');
 const form=document.querySelector('#allocation-review-form'),root=document.querySelector('#allocation-review-pairs');
 const reason=document.querySelector('#allocation-review-reason'),reference=document.querySelector('#allocation-review-reference');
 const output=document.querySelector('#allocation-review-result'),controls=[];
 let preview=null,version=0;
 const el=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;};
 for(const [value,label] of Object.entries(ALLOCATION_REASONS)){const option=el('option',label);option.value=value;reason.append(option);}
 const initial=new Map(original.allocations.map(a=>[JSON.stringify([a.lot,a.need]),a.cases]));
 for(const need of board.needs){
  const pairs=original.checks.filter(c=>c.receiver===need.id&&!c.blocks.length);
  if(!pairs.length)continue;
  const group=el('fieldset'),legend=el('legend',need.name+' · '+need.id+' · '+need.cases+' requested');group.append(legend);
  for(const c of pairs){
   const lot=board.lots.find(l=>l.id===c.lot),label=el('label'),input=el('input');
   const id='allocation-review-count-'+controls.length;label.htmlFor=id;input.id=id;input.type='number';input.min='0';
   input.max=String(Math.min(lot.cases,need.cases));input.step='1';input.required=true;
   const value=initial.get(JSON.stringify([lot.id,need.id]))||0;input.value=String(value);
   label.textContent=lot.name+' · '+lot.id+' · '+lot.cases+' available · '+value+' originally proposed';
   if(crossContactNotice(lot).includes('unknown'))label.append(el('small',' · Cross-contact unknown, lead review required'));
   group.append(label,input);controls.push({lot:lot.id,need:need.id,input,value});
  }
  root.append(group);
 }
 if(!controls.length)root.append(el('p','No compatible pairs are available to revise.'));
 const invalidate=()=>{version++;preview=null;output.replaceChildren();};
 form.addEventListener('input',invalidate);form.addEventListener('change',invalidate);
 document.querySelector('#allocation-review-reset').onclick=()=>{for(const c of controls)c.input.value=String(c.value);invalidate();};
 form.onsubmit=e=>{
  e.preventDefault();invalidate();
  try{
   const rows=controls.map(c=>({lot:c.lot,need:c.need,cases:c.input.value===''?NaN:Number(c.input.value)}));
   preview=reviewAllocation(original,rows,{reason:reason.value,reference:reference.value.trim()});
   const p=el('p',preview.baseAllocated+' automatic cases → '+preview.reviewedAllocated+' reviewed cases. '+
    preview.unassignedBefore+' → '+preview.unassignedAfter+' cases remain unassigned.');
   const coverage=(n,requested)=>requested?Math.round(100*n/requested)+'%':'not applicable';
   const list=el('ul');for(const r of preview.receivers.filter(r=>r.before!==r.after))list.append(el('li',r.name+' · priority '+r.priority+'/3 · '+r.before+' → '+r.after+' of '+r.requested+' cases ('+coverage(r.before,r.requested)+' → '+coverage(r.after,r.requested)+')'));
   if(!list.children.length)list.append(el('li','Receiver totals are unchanged.'));
   const warning=el('p',preview.highPriorityLosses.length?'Highest-priority receivers lose proposed cases: '+preview.highPriorityLosses.map(r=>r.name+' ('+r.cases+')').join(', ')+'. Check the reason before exporting.':'');
   if(preview.highPriorityLosses.length)warning.className='notice-box';
   const pairs=el('ul');for(const c of preview.changes)pairs.append(el('li',c.lot+' → '+c.need+' · '+c.before+' → '+c.after+' cases'));
   const button=el('button','Download reviewed draft');button.type='button';button.className='btn primary';
   button.onclick=async()=>{
    const current=preview,v=version;if(!current)return;
    try{
     const sha256=await digestAudit(current.audit);if(v!==version||preview!==current)return;
     const url=URL.createObjectURL(new Blob([JSON.stringify({audit:current.audit,sha256},null,2)],{type:'application/json'}));
     const a=el('a');a.href=url;a.download='lotbridge-reviewed-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }catch{output.append(el('p','Download requires localhost or HTTPS.'));}
   };
   output.append(p);if(preview.highPriorityLosses.length)output.append(warning);
   output.append(el('h3','Receiver totals that changed'),list,el('h3','Changed assignments'),pairs,button);
  }catch(error){output.append(el('p',error.message));}
 };
}
