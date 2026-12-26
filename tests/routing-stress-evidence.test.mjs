import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('local routing stress report distinguishes exact calls, displays and recoveries',async()=>{
 const report=JSON.parse(await readFile(new URL('../evidence/qwen-routing-stress.json',import.meta.url),'utf8'));
 assert.match(report.scope,/author-designed synthetic/);
 for(const mode of ['auto','guided']){
  const rows=report.results.filter(r=>r.mode===mode);
  assert.equal(rows.length,10);
  assert.equal(new Set(rows.map(r=>r.question)).size,10);
  assert.ok(rows.every(r=>['grounded-display','local-recovery'].includes(r.status)&&
   Number.isSafeInteger(r.exactQuestionCalls)&&r.exactQuestionCalls>=0&&r.keyCleared===true));
  assert.ok(rows.every(r=>r.matchesCurrentRecords===true));
 }
 assert.deepEqual(report.results.filter(r=>r.mode==='auto').map(r=>r.question),
  report.results.filter(r=>r.mode==='guided').map(r=>r.question));
});
