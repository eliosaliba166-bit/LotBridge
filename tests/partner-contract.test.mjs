import test from 'node:test';
import assert from 'node:assert/strict';
import {digest,partnerCheckerSha256,verifyPartner} from '../judging/partner-contract.mjs';

function fixture(){
 const source={files:10,sha256:'source'},network='http://127.0.0.1:1234/lotbridge',origin='https://partner.example';
 const output=['/agent-manifest.json','/lotbridge.network.json','/links.json','/bridge/action-bridge.html',
  '/bridge/agent-manifest.json','/bridge/bridge-actions.js'].map(p=>'Read: http://127.0.0.1:1234'+p+' (200)').join('\n')+
  '\nOK: '+network+' can be called from '+origin+'.\n';
 const record={version:1,source,network,origin,scope:'local public-file inspection',checkerSha256:partnerCheckerSha256,outputSha256:digest(output)};
 return {source,output,record};
}
test('partner evidence verifies only the pinned local public-file check',()=>{
 const f=fixture();assert.equal(verifyPartner(f.record,f.output,f.source).publicHosting,'unverified');
});
test('partner evidence rejects stale sources, changed output and changed checker',()=>{
 const f=fixture();
 assert.throws(()=>verifyPartner(f.record,f.output,{...f.source,sha256:'new'}),/fingerprint/);
 assert.throws(()=>verifyPartner(f.record,f.output+'changed',f.source),/digest/);
 assert.throws(()=>verifyPartner({...f.record,checkerSha256:'other'},f.output,f.source),/digest/);
});
test('partner evidence rejects incomplete, failed or inflated checks even with a recomputed digest',()=>{
 const f=fixture();
 for(const output of [f.output.replace('/bridge/bridge-actions.js','/missing.js'),f.output+'ERROR: missing\n',f.output.replace('OK:','NOTICE:')]){
  assert.throws(()=>verifyPartner({...f.record,outputSha256:digest(output)},output,f.source),/did not pass/);
 }
 assert.throws(()=>verifyPartner({...f.record,scope:'public HTTPS'},f.output,f.source),/scope/);
 assert.throws(()=>verifyPartner({...f.record,network:'https://example.org/lotbridge'},f.output,f.source),/scope/);
});
