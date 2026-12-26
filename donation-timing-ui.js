import {compareDonationTiming,timingReport} from './donation-timing.js';
const form=document.querySelector('#timing-form'),result=document.querySelector('#timing-result');
const content=document.querySelector('#timing-content'),error=document.querySelector('#timing-error');
let current=null;
function invalidate(){
 current=null;result.hidden=true;error.textContent='';
 const dates=document.querySelector('#timing-dates'),active=form.elements.scope.value==='applicable';
 dates.hidden=!active;dates.disabled=!active;
}
form.addEventListener('input',invalidate);
form.addEventListener('change',invalidate);
document.querySelector('#timing-example').addEventListener('click',()=>{
 form.elements.scope.value='applicable';form.elements.dateType.value='best-before';
 form.elements.printed.value='2027-03-10';form.elements.transfer.value='2027-01-10';form.elements.handoff.value='2027-03-09';
 invalidate();error.textContent='Synthetic example loaded. Compare the dates to see the reference result.';
});
form.addEventListener('submit',event=>{
 event.preventDefault();invalidate();
 try{
  const input=Object.fromEntries(new FormData(form));
  current=compareDonationTiming(input);
  content.replaceChildren();
  const p=document.createElement('p');p.textContent=current.summary;content.append(p);
  if(current.rows.length){const list=document.createElement('ul');
   for(const row of current.rows){const li=document.createElement('li');li.textContent=row.label+' · '+(row.pass?'Matches reference':'Review needed')+' — '+row.detail;list.append(li);}
   content.append(list);
  }
  result.hidden=false;result.focus();
 }catch(e){error.textContent=e.message;}
});
document.querySelector('#timing-download').addEventListener('click',()=>{
 if(!current)return;
 const url=URL.createObjectURL(new Blob([timingReport(current)],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='donation-timing.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
