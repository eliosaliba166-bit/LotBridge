import {createHash} from 'node:crypto';

export const partnerCheckerSha256='7f6bf1aa7947f2dee3129a16ef6a57548bfaae81b8d851d59ad1cb20c289f145';
export const digest=value=>createHash('sha256').update(value).digest('hex');
export const normalizedDigest=value=>digest(value.replace(/\r\n/g,'\n'));

export function verifyPartner(record,output,source){
 if(record?.version!==1||record.source?.sha256!==source.sha256||record.source?.files!==source.files)
  throw Error('Partner evidence release fingerprint mismatch');
 if(record.checkerSha256!==partnerCheckerSha256||record.outputSha256!==digest(output))
  throw Error('Partner evidence digest mismatch');
 const url=new URL(record.network);
 if(url.protocol!=='http:'||url.hostname!=='127.0.0.1'||url.pathname!=='/lotbridge'||url.search||url.hash||
  record.origin!=='https://partner.example'||record.scope!=='local public-file inspection')
  throw Error('Unexpected partner check scope');
 if(!output.includes('OK: '+record.network+' can be called from '+record.origin+'.')||
  !['/agent-manifest.json','/lotbridge.network.json','/links.json','/bridge/action-bridge.html',
   '/bridge/agent-manifest.json','/bridge/bridge-actions.js'].every(p=>output.includes(p+' (200)'))||
  /^(ERROR:|FAILED)/m.test(output))throw Error('Partner checker did not pass');
 return {result:'PASS',scope:record.scope,publicHosting:'unverified'};
}
