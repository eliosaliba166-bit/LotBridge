import {readFile} from 'node:fs/promises';
import {triageReport,triageChecklist,triageBatch} from '../report-triage.js';

try{
 const [file,mode,index,...extra]=process.argv.slice(2);
 if(!file||!['checklist','batch'].includes(mode)||extra.length||
    (mode==='checklist'&&index!==undefined)||(mode==='batch'&&!/^[1-9]\d*$/.test(index||'')))
  throw Error('Usage: node tools/triage-report.mjs FILE|- checklist | FILE|- batch NUMBER');
 const input=file==='-'?await new Promise((resolve,reject)=>{let s='';process.stdin.setEncoding('utf8');process.stdin.on('data',c=>{s+=c;if(s.length>100000)reject(Error('Report exceeds 100,000 characters.'));});process.stdin.on('end',()=>resolve(s));process.stdin.on('error',reject);}):await readFile(file,'utf8');
 const rows=triageReport(input);
 process.stdout.write((mode==='checklist'?triageChecklist(rows):triageBatch(rows,Number(index)-1))+'\n');
}catch(error){console.error(error.message);process.exitCode=1;}
