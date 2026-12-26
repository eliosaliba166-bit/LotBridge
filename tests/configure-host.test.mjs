import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,copyFile,readFile,rm} from "node:fs/promises";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import path from "node:path";
import os from "node:os";
import {fileURLToPath} from "node:url";
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),run=promisify(execFile);
test("host configuration supports separate peers and repeated changes without replacing unrelated names",async()=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),"lotbridge-config-"));
 try{
  for(const f of ["configure-host.mjs","lotbridge.hocon","lotbridge.network.json","agent-manifest.json"])await copyFile(path.join(root,f),path.join(dir,f));
  const command=()=>path.join(dir,"configure-host.mjs");
  await run(process.execPath,[command(),"https://site.example","--peer","https://partner.example/receiver"]);
  await run(process.execPath,[command(),"https://site.example","--peer","https://partner.example/community/receiver"]);
  for(const f of ["lotbridge.hocon","lotbridge.network.json"]){
   const h=JSON.parse(await readFile(path.join(dir,f),"utf8"));
   assert.equal(h.tools[0].name,"allocation_guide");assert.equal(h.tools[1].name,"evidence_reviewer");
   assert.ok(h.tools[0].tools.includes("https://partner.example/community/receiver"));
   assert.ok(h.tools[0].instructions.includes("ask community_receiver for"));
   assert.ok(h.link_labels["https://partner.example/community/receiver"]);
  }
  const before=await readFile(path.join(dir,"lotbridge.hocon"),"utf8");
  await assert.rejects(run(process.execPath,[command(),"https://site.example","--peer","http://remote.example/receiver"]));
  assert.equal(await readFile(path.join(dir,"lotbridge.hocon"),"utf8"),before);
  const m=JSON.parse(await readFile(path.join(dir,"agent-manifest.json"),"utf8"));
  assert.deepEqual(m.allowed_peers,["https://partner.example"]);
 }finally{await rm(dir,{recursive:true,force:true});}
});
