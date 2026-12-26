import {readFile} from 'node:fs/promises';
import {compareDemandHistory} from '../demand-inspection.js';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

export async function demandHistoryReport(){
 const load=async name=>JSON.parse(await readFile(new URL('../research/givefood/'+name,import.meta.url),'utf8'));
 const current=await load('requests.json'),history=await load('previous-requests.json');
 const rows=current.records.map((_,i)=>compareDemandHistory(current,history,i));
 return {scope:'Selected public hints from two rolling Give Food snapshots; no field outcomes',
  previousCommit:history.previousCommit,currentCommit:current.commit,selected:rows.length,
  changed:rows.filter(r=>r.status==='changed').length,same:rows.filter(r=>r.status==='same').length,
  unavailable:rows.filter(r=>r.status==='unavailable').length,
  records:rows.map(r=>({source:r.current.source,status:r.status,
   ...(r.status==='unavailable'?{}:{needsChanged:r.needsChanged,excessChanged:r.excessChanged})}))};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(await demandHistoryReport(),null,2));
