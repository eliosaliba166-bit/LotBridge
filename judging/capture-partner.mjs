import {readFile,writeFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {once} from 'node:events';
import path from 'node:path';
import {server} from '../server.mjs';
import {root,snapshot} from './evidence-contract.mjs';
import {partnerCheckerSha256,normalizedDigest,digest,verifyPartner} from './partner-contract.mjs';

const arg=process.argv[2];
if(!arg)throw Error('Usage: node judging/capture-partner.mjs PATH_TO_CHECK_PARTNER_MJS');
const checker=path.resolve(arg);
if(normalizedDigest(await readFile(checker,'utf8'))!==partnerCheckerSha256)
 throw Error('Partner checker entrypoint does not match the pinned version');
const source=snapshot();server.listen(0,'127.0.0.1');await once(server,'listening');
try{
 const network='http://127.0.0.1:'+server.address().port+'/lotbridge',origin='https://partner.example';
 const {stdout}=await promisify(execFile)(process.execPath,[checker,network,'--origin',origin],
  {cwd:root,timeout:60000,maxBuffer:1024*1024,windowsHide:true});
 const after=snapshot();
 if(after.sha256!==source.sha256||after.files!==source.files)throw Error('Release changed during partner check');
 const record={version:1,capturedAt:new Date().toISOString(),source,checkerSha256:partnerCheckerSha256,
  outputSha256:digest(stdout),network,origin,scope:'local public-file inspection'};
 verifyPartner(record,stdout,after);
 await writeFile(path.join(root,'evidence/partner-local.txt'),stdout);
 await writeFile(path.join(root,'evidence/partner-local.json'),JSON.stringify(record,null,2)+'\n');
 console.log(JSON.stringify({result:'captured',source,scope:record.scope}));
}finally{server.close();}
