import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('local model holdout report distinguishes displays from exact tool calls',()=>{
 const r=JSON.parse(readFileSync(new URL('../evidence/qwen-routing-product.json',import.meta.url),'utf8'));
 for(const mode of ['auto','guided']){
  const results=r.results.filter(x=>x.mode===mode),calls=r.calls.filter(x=>x.mode===mode);
  assert.equal(results.length,6);
  assert.ok(results.every(x=>x.matchesCurrentRecords&&x.keyCleared));
  assert.ok(calls.every(x=>x.status===200));
  const exact=calls.flatMap(x=>x.returnedTools||[]).filter(x=>x.name==='website_answer_question'&&x.questionMatches);
  assert.equal(exact.length,mode==='guided'?6:4);
  assert.equal(results.filter(x=>x.status==='grounded-display').length,mode==='guided'?6:5);
 }
});
