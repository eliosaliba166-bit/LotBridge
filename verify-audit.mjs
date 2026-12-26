import {readFile,stat} from "node:fs/promises";
import {digestAudit} from "./audit.js";
import {checkAudit} from "./audit-check.js";
const args=process.argv.slice(2),requireLocal=args.includes('--require-local'),files=args.filter(a=>a!=='--require-local');
const file=files[0];
if(files.length!==1||!file||file.startsWith('--')||args.filter(a=>a==='--require-local').length>1){console.error("Usage: node verify-audit.mjs [--require-local] PATH_TO_JSON");process.exit(2);}
try{
 if((await stat(file)).size>2*1024*1024)throw Error("File exceeds 2 MiB.");
 const {audit,sha256}=JSON.parse(await readFile(file,"utf8"));
 if(!audit||typeof sha256!=="string"||await digestAudit(audit)!==sha256)throw Error("Digest mismatch.");
 const result=checkAudit(audit,{requireLocal});
 if(!result.passed)throw Error(result.issues.join(" "));
 console.log("Digest and recorded proposal checks passed. "+result.allocated+" of "+result.requested+" cases proposed. Source authenticity and food safety remain unverified.");
 console.log(audit.scenario==='Local user-provided scenario'?'Declared kind: local, unverified.':'Declared kind: synthetic.');
 if(audit.allocationReview)console.log('Coordinator-reviewed draft. Reason: '+audit.allocationReview.reason+'; reference: '+audit.allocationReview.reference+'.');
 if(result.legacy)console.log('Legacy synthetic draft. Current local review evidence is unavailable.');
}catch(e){console.error("Verification failed: "+e.message);process.exitCode=1;}
