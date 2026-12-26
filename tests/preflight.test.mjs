import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {preflight} from '../tools/preflight.mjs';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));

test('published local networks pass offline preflight with explicit warnings',async()=>{
  for(const dir of [root,path.join(root,'receiver')]) {
    const checks=await preflight(dir);
    assert.deepEqual(checks.filter(c=>c.level==='error'),[]);
    assert.ok(checks.some(c=>c.code==='network-validation'&&c.level==='pass'));
    assert.ok(checks.some(c=>c.code==='publication'&&c.level==='warning'));
  }
});

test('preflight rejects broken data and paths outside the site',async()=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),'lotbridge-preflight-'));
  try {
    const manifest={networks:[{name:'bad',front_man:'wrong',hocon:'../outside.json'}]};
    await writeFile(path.join(dir,'agent-manifest.json'),JSON.stringify(manifest));
    assert.ok((await preflight(dir)).some(c=>c.level==='error'&&c.code==='file'));
    manifest.networks[0].hocon='network.json';
    await writeFile(path.join(dir,'agent-manifest.json'),JSON.stringify(manifest));
    await writeFile(path.join(dir,'network.json'),'{invalid');
    assert.ok((await preflight(dir)).some(c=>c.level==='error'&&c.code==='network-parse'));
    await writeFile(path.join(dir,'network.json'),'include "local.conf"');
    assert.ok((await preflight(dir)).some(c=>c.level==='error'&&c.code==='unresolved'));
    await writeFile(path.join(dir,'agent-manifest.json'),'{');
    assert.ok((await preflight(dir)).some(c=>c.level==='error'&&c.code==='manifest-json'));
  } finally {
    if(path.dirname(dir)===os.tmpdir()&&path.basename(dir).startsWith('lotbridge-preflight-'))await rm(dir,{recursive:true,force:true});
  }
});
