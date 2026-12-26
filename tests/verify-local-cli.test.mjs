import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {makeAudit,digestAudit} from '../audit.js';
import {getBoard,resetBoard,loadLocalScenario} from '../state.js';
import {scenarioTemplate} from '../scenario.js';

test('CLI enforces the recipient local-kind requirement after digest verification',async()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'lotbridge-cli-'));
 const cli=fileURLToPath(new URL('../verify-audit.mjs',import.meta.url));
 const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});
 const save=async(name,audit)=>{const file=path.join(dir,name);writeFileSync(file,JSON.stringify({audit,sha256:await digestAudit(audit)}));return file;};
 try{
  resetBoard();const synthetic=await save('synthetic.json',makeAudit(getBoard()));
  assert.equal(run(synthetic).status,0);assert.equal(run('--require-local',synthetic).status,1);
  loadLocalScenario(scenarioTemplate());const audit=makeAudit(getBoard()),local=await save('local.json',audit);
  const accepted=run(local,'--require-local');assert.equal(accepted.status,0,accepted.stderr);assert.match(accepted.stdout,/local, unverified/);
  const fake=structuredClone(audit);fake.scenario='Synthetic shelf-stable inventory';delete fake.reviewProtocol;
  const downgraded=await save('downgraded.json',fake);
  assert.equal(run(downgraded).status,0);assert.equal(run('--require-local',downgraded).status,1);
  assert.equal(run('--unknown',local).status,2);
 }finally{resetBoard();rmSync(dir,{recursive:true,force:true});}
});
