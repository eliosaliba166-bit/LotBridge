import {readTable} from './spreadsheet.js';
import {weight} from './donation-import.js';

const fields=['reference','storage','pounds','casePounds','lotId','name','category','expires','allergens','packaging','recall','crossContact','crossContactAllergens','itemCode'];
const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
const csv=rows=>rows.map(row=>row.map(quote).join(',')).join('\r\n');

// This is an intake worklist. No row becomes inventory or a safety decision.
export function triageReport(input){
 const rows=readTable(input,['reference','storage','pounds'],['casePounds']);
 if(rows.length>500)throw Error('Use at most 500 report rows.');
 const seen=new Set();
 return rows.map((r,i)=>{
  if(!/^[A-Za-z0-9][A-Za-z0-9_-]{0,47}$/.test(r.reference)||seen.has(r.reference))throw Error('Row '+(i+2)+' needs a unique anonymous reference using letters, numbers, hyphens or underscores.');
  seen.add(r.reference);
  const tasks=[];let pounds=null,casePounds=null,cases=null;
  if(r.storage!=='DRY')tasks.push('Separate from dry-goods workflow');
  else tasks.push('Confirm shelf stability');
  try{pounds=weight(r.pounds,'Pounds');}catch{tasks.push('Confirm total pounds');}
  if(!r.casePounds)tasks.push('Measure one whole case');
  else try{casePounds=weight(r.casePounds,'Case pounds');}catch{tasks.push('Correct case weight');}
  if(pounds!==null&&casePounds!==null){
   if(pounds%casePounds)tasks.push('Count whole cases separately');
   else if(pounds/casePounds>1000)tasks.push('Split into verified lots of at most 1,000 cases');
   else cases=pounds/casePounds;
  }
  if(r.storage==='DRY')tasks.push('Add lot identity, date and safety declarations');
  return {reference:r.reference,storage:r.storage,pounds:r.pounds,casePounds:r.casePounds||'',cases,tasks,
   preparable:r.storage==='DRY'&&pounds!==null&&(casePounds!==null?cases!==null:!r.casePounds)};
 });
}
export function triageChecklist(rows){
 // Only validated identifiers, numeric input and fixed task text enter the export.
 const safe=v=>/^[A-Za-z0-9_. -]*$/.test(String(v))&&!/^\s*[=+\-@]/.test(String(v))?v:'';
 return csv([['reference','storage','pounds','casePounds','calculatedCases','nextSteps'],
  ...rows.map(r=>[safe(r.reference),safe(r.storage),safe(r.pounds),safe(r.casePounds),r.cases??'',r.tasks.join(' | ')])]);
}
export function triageBatch(rows,index=0){
 if(!Number.isSafeInteger(index)||index<0)throw Error('Invalid batch.');
 const eligible=rows.filter(r=>r.preparable),batch=eligible.slice(index*12,index*12+12);
 if(!batch.length)throw Error('No dry rows available for this batch.');
 // Fill only source measurements. All identity and safety fields remain blank.
 return csv([fields,...batch.map(r=>[r.reference,'DRY',r.pounds,r.casePounds,...Array(10).fill('')])]);
}
export const triageExample=()=>`reference,storage,pounds,casePounds\nREPORT-01,DRY,125,25\nREPORT-02,DRY,48,\nREPORT-03,REFRIG,60,\nREPORT-04,DRY,124,25`;
