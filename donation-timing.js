// A planning comparison with the published 2020 reference. This is not a legal
// determination. Calendar months are clamped to the last day of the month.
export const TIMING_SOURCE='https://faolex.fao.org/docs/pdf/leb237087.pdf';
export const TIMING_LIMIT='Date comparison only. Confirm current law, applicability, documents and food safety with qualified local reviewers.';

function parseDay(value) {
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))throw Error('Enter a complete calendar date.');
 const [year,month,day]=value.split('-').map(Number);
 if(year<1900||year>9998)throw Error('Use a year from 1900 to 9998.');
 const date=new Date(Date.UTC(year,month-1,day));
 if(date.toISOString().slice(0,10)!==value)throw Error('Enter a valid calendar date.');
 return {year,month,day,ms:date.getTime()};
}
function namedDay(value,label){
 try{return parseDay(value);}catch(e){throw Error(label+' · '+e.message);}
}

export function addCalendarMonths(value,months) {
 const {year,month,day}=parseDay(value);
 if(!Number.isInteger(months)||months<0||months>12)throw Error('Invalid month interval.');
 const first=new Date(Date.UTC(year,month-1+months,1));
 const last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
 return new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth(),Math.min(day,last))).toISOString().slice(0,10);
}

export function compareDonationTiming(input) {
 if(!input||!['unknown','applicable','other'].includes(input.scope))throw Error('Choose the reviewed pathway status.');
 if(input.scope!=='applicable')return {
  status:input.scope==='unknown'?'review':'outside',
  summary:input.scope==='unknown'?'Applicability needs local review. No timing comparison was made.':'Reference not applied. Follow the rules for the chosen pathway.',
  rows:[],source:TIMING_SOURCE,limit:TIMING_LIMIT,inputs:{scope:input.scope}
 };
 if(!['expiry','best-before'].includes(input.dateType))throw Error('Choose the printed date type.');
 const printed=namedDay(input.printed,'Printed date'),transfer=namedDay(input.transfer,'Donor transfer'),handoff=namedDay(input.handoff,'Beneficiary handoff');
 if(handoff.ms<transfer.ms)throw Error('Beneficiary handoff cannot precede donor transfer.');
 const earliest=addCalendarMonths(input.transfer,2);
 const transferWithin=earliest<=input.printed;
 const handoffBefore=handoff.ms<printed.ms;
 const rows=[
  {label:'Donor transfer to association',pass:transferWithin,detail:'Two calendar months after transfer is '+earliest+'.'},
  {label:'Association to beneficiary',pass:handoffBefore,detail:'Handoff must be before the printed date in this reference comparison.'}
 ];
 return {status:transferWithin&&handoffBefore?'within':'review',
  summary:transferWithin&&handoffBefore?'Dates match the published timing reference under this calendar convention.':'One or more dates need review against the published reference.',
  rows,source:TIMING_SOURCE,limit:TIMING_LIMIT,
  inputs:{scope:input.scope,dateType:input.dateType,printed:input.printed,transfer:input.transfer,handoff:input.handoff}};
}

export function timingReport(result) {
 return ['LotBridge · Donation timing comparison',result.summary,
  ...Object.entries(result.inputs||{}).map(([k,v])=>k+': '+v),
  ...result.rows.map(r=>r.label+': '+(r.pass?'Matches reference':'Review needed')+' — '+r.detail),
  'Source: '+result.source,result.limit].join('\n')+'\n';
}
