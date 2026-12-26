import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,copyFile,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {verifyQuantities} from '../community-tools/verify-quantities.mjs';
import {makeAudit,digestAudit} from '../audit.js';
import {getBoard,resetBoard} from '../state.js';

const example=JSON.parse(readFileSync(new URL('../community-tools/example.json',import.meta.url),'utf8'));
const tool=fileURLToPath(new URL('../community-tools/verify-quantities.mjs',import.meta.url));
test('standalone checker accepts the example and validates a real LotBridge export',async()=>{
 assert.deepEqual(verifyQuantities(example).summary,{proposed:9,requested:13,digestChecked:false});
 resetBoard();const audit=makeAudit(getBoard()),envelope={audit,sha256:await digestAudit(audit)};
 const result=verifyQuantities(envelope,{requireDigest:true});
 assert.equal(result.passed,true,JSON.stringify(result.issues));
 assert.equal(result.summary.proposed,getBoard().result.allocated);
 assert.equal(result.summary.digestChecked,true);
 envelope.audit.allocations[0].cases++;
 assert.ok(verifyQuantities(envelope).issues.some(x=>x.code==='digest_mismatch'));
 envelope.audit.allocations[0].cases=100000;envelope.sha256=await digestAudit(envelope.audit);
 assert.ok(verifyQuantities(envelope).issues.some(x=>x.code==='inventory_exceeded'));
});
test('quantity checker rejects over-allocation, duplicate pairs and inconsistent shared capacity',()=>{
 for(const [mutate,code] of [
  [x=>x.allocations[0].cases=9,'inventory_exceeded'],
  [x=>x.allocations[0].cases=8,'receiver_exceeded'],
  [x=>x.allocations[1].cases=3,'site_exceeded'],
  [x=>x.receivers[1].siteCapacity=10,'conflicting_site_capacity'],
  [x=>x.allocations.push({...x.allocations[0]}),'duplicate_pair'],
  [x=>x.allocations[0].need='missing','unknown_record'],
  [x=>x.allocations[0].cases=0,'invalid_allocation'],
  [x=>x.inventory[0].cases=-1,'invalid_record'],
  [x=>x.inventory.push({...x.inventory[0]}),'duplicate_id'],
  [x=>x.unfilled[0].cases=1,'invalid_unfilled'],
  [x=>delete x.receivers[0].siteCapacity,'invalid_site']
 ]){
  const x=structuredClone(example);mutate(x);const result=verifyQuantities(x);
  assert.equal(result.passed,false,code);assert.ok(result.issues.some(i=>i.code===code),code);
 }
 assert.equal(verifyQuantities(example,{requireDigest:true}).passed,false);
 for(const x of [null,[],{}, {schema:'unknown'}, {...example,allocations:[null]}])
  assert.equal(verifyQuantities(x).passed,false);
});
test('standalone CLI handles stdin, failure and usage without app dependencies',()=>{
 const run=(args,input)=>spawnSync(process.execPath,[tool,...args],{input,encoding:'utf8'});
 const ok=run(['-'],JSON.stringify(example));assert.equal(ok.status,0);assert.equal(JSON.parse(ok.stdout).passed,true);
 const bad=run(['--require-digest','-'],JSON.stringify(example));assert.equal(bad.status,1);
 assert.equal(run(['-'],'{').status,1);assert.equal(run([],'').status,2);
 assert.equal(run(['-'],' '.repeat(2*1024*1024+1)).status,1);
});
test('checker runs after copying only the standalone file',async()=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'lotbridge-quantity-test-'));
 try{
  const copy=path.join(dir,'verify-quantities.mjs');await copyFile(tool,copy);
  const result=spawnSync(process.execPath,[copy,'-'],{cwd:dir,input:JSON.stringify(example),encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);assert.equal(JSON.parse(result.stdout).passed,true);
 }finally{await rm(dir,{recursive:true,force:true});}
});
