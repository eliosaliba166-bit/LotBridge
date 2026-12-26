#!/usr/bin/env node
// MIT License. Copyright (c) 2026 LotBridge contributors.
// See LICENSE.txt in this directory for the full license.
import {createHash} from 'node:crypto';
import {readFile,stat} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';

const LIMIT=2*1024*1024;
const validId=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(x);
const quantity=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000;
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');

// Checks quantities only. It cannot establish identity, safety or source authenticity.
export function verifyQuantities(input,{requireDigest=false}={}){
 const issues=[];let issueCount=0;
 const fail=(code,where)=>{issueCount++;if(issues.length<100)issues.push({code,where});};
 const finish=summary=>({passed:issueCount===0,issueCount,issues,summary,
  limits:'Quantity checks only. A digest does not authenticate a source or establish food safety.'});
 let data=input,inventory,receivers,allocations,unfilled,digestChecked=false;
 if(object(input)&&Object.hasOwn(input,'audit')){
  if(!object(input.audit)||input.audit.schema!=='lotbridge-draft/2'){
   fail('unsupported_audit','audit');return finish(null);
  }
  if(typeof input.sha256!=='string'||!/^[a-f0-9]{64}$/.test(input.sha256)||hash(input.audit)!==input.sha256)
   fail('digest_mismatch','sha256');
  else digestChecked=true;
  data=input.audit;inventory=data.inventory;receivers=data.receiverProfiles;
  allocations=data.allocations;unfilled=data.unfilled;
 }else{
  if(!object(input)||input.schema!=='allocation-quantities/1'){
   fail('unsupported_schema','schema');return finish(null);
  }
  if(requireDigest)fail('digest_required','sha256');
  inventory=data.inventory;receivers=data.receivers;allocations=data.allocations;unfilled=data.unfilled;
 }
 if(!Array.isArray(inventory)||inventory.length>100||!Array.isArray(receivers)||receivers.length>100||
  !Array.isArray(allocations)||allocations.length>10000){
  fail('invalid_collections','records');return finish(null);
 }
 const lots=new Map(),needs=new Map(),sites=new Map(),lotUse=new Map(),needUse=new Map();
 for(const [label,rows,map] of [['inventory',inventory,lots],['receivers',receivers,needs]]){
  rows.forEach((row,i)=>{
   const at=label+'['+i+']';
   if(!object(row)||!validId(row.id)||!quantity(row.cases)){fail('invalid_record',at);return;}
   if(map.has(row.id)){fail('duplicate_id',at);return;}
   map.set(row.id,row);
   if(label==='receivers'&&(row.siteId!==undefined||row.siteCapacity!==undefined)){
    if(!validId(row.siteId)||!quantity(row.siteCapacity)){fail('invalid_site',at);return;}
    const previous=sites.get(row.siteId);
    if(previous!==undefined&&previous!==row.siteCapacity)fail('conflicting_site_capacity',at);
    else sites.set(row.siteId,row.siteCapacity);
   }
  });
 }
 const pairs=new Set();let proposed=0;
 allocations.forEach((a,i)=>{
  const at='allocations['+i+']';
  if(!object(a)||!validId(a.lot)||!validId(a.need)||!quantity(a.cases)||a.cases===0){fail('invalid_allocation',at);return;}
  if(!lots.has(a.lot)||!needs.has(a.need)){fail('unknown_record',at);return;}
  const pair=JSON.stringify([a.lot,a.need]);
  if(pairs.has(pair)){fail('duplicate_pair',at);return;}
  pairs.add(pair);proposed+=a.cases;
  lotUse.set(a.lot,(lotUse.get(a.lot)||0)+a.cases);
  needUse.set(a.need,(needUse.get(a.need)||0)+a.cases);
 });
 for(const [id,used] of lotUse)if(used>lots.get(id).cases)fail('inventory_exceeded',id);
 const siteUse=new Map();
 for(const [id,n] of needs){
  const used=needUse.get(id)||0;
  if(used>n.cases)fail('receiver_exceeded',id);
  if(validId(n.siteId))siteUse.set(n.siteId,(siteUse.get(n.siteId)||0)+used);
 }
 for(const [id,used] of siteUse)if(used>(sites.get(id)??-1))fail('site_exceeded',id);
 if(unfilled!==undefined){
  if(!Array.isArray(unfilled)||unfilled.length!==needs.size)fail('invalid_unfilled','unfilled');
  else{
   const seen=new Set();
   unfilled.forEach((u,i)=>{
    if(!object(u)||!needs.has(u.id)||seen.has(u.id)||!quantity(u.cases)||
     u.cases!==needs.get(u.id).cases-(needUse.get(u.id)||0))fail('invalid_unfilled','unfilled['+i+']');
    else seen.add(u.id);
   });
  }
 }
 const requested=[...needs.values()].reduce((s,n)=>s+n.cases,0);
 return finish({proposed,requested,digestChecked});
}

async function readInput(file){
 if(file!=='-'){
  if((await stat(file)).size>LIMIT)throw Error('Input exceeds 2 MiB');
  const bytes=await readFile(file);if(bytes.length>LIMIT)throw Error('Input exceeds 2 MiB');return bytes.toString('utf8');
 }
 const chunks=[];let size=0;
 for await(const chunk of process.stdin){size+=chunk.length;if(size>LIMIT)throw Error('Input exceeds 2 MiB');chunks.push(chunk);}
 return Buffer.concat(chunks).toString('utf8');
}
async function main(){
 const args=process.argv.slice(2),requireDigest=args.includes('--require-digest');
 const files=args.filter(x=>x!=='--require-digest');
 if(files.length!==1||files[0].startsWith('--')||args.filter(x=>x==='--require-digest').length>1){
  console.error('Usage: node verify-quantities.mjs [--require-digest] FILE.json|-');process.exitCode=2;return;
 }
 try{
  const result=verifyQuantities(JSON.parse(await readInput(files[0])),{requireDigest});
  console.log(JSON.stringify(result,null,2));if(!result.passed)process.exitCode=1;
 }catch(error){console.error('Verification failed: '+error.message);process.exitCode=1;}
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url)await main();
