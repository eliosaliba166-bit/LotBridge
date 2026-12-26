import {writeFile} from 'node:fs/promises';
import {getBoard,resetBoard} from '../state.js';
import {makeAudit,digestAudit} from '../audit.js';
import {reviewAllocation} from '../allocation-review.js';
import {checkAudit} from '../audit-check.js';

resetBoard();const original=makeAudit(getBoard()),rows=structuredClone(original.allocations);
rows.find(a=>a.lot==='L-105'&&a.need==='R-02').cases-=3;
rows.find(a=>a.lot==='L-105'&&a.need==='R-03').cases+=3;
const reviewed=reviewAllocation(original,rows,{reason:'site-preference',reference:'REHEARSAL-01'});
const sha256=await digestAudit(reviewed.audit),checked=checkAudit(reviewed.audit);
const report={kind:'synthetic rehearsal',baseAllocated:reviewed.baseAllocated,reviewedAllocated:reviewed.reviewedAllocated,
 changes:reviewed.changes,receivers:reviewed.receivers,checksPassed:checked.passed,sha256,
 limitation:'Illustrative adjustment only. No coordinator or delivery was observed.'};
if(process.argv.includes('--write')){
 await writeFile(new URL('../evidence/coordinator-reviewed-example.json',import.meta.url),JSON.stringify({audit:reviewed.audit,sha256},null,2)+'\n');
 await writeFile(new URL('../evidence/coordinator-review-rehearsal.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
}
console.log(JSON.stringify(report,null,2));
if(!checked.passed)process.exitCode=1;
