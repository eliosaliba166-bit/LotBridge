import test from 'node:test';
import assert from 'node:assert/strict';
import {runLocalGuide} from '../local-guide.js';
import {parseCapacityRequest} from '../agent-capacity.js';
import {getBoard,resetBoard} from '../state.js';

function board(){resetBoard();return {...getBoard(),localOnly:true};}
test('local guide answers recorded questions and previews without mutating the draft',()=>{
 const b=board(),before=structuredClone(b);
 const q=runLocalGuide(b,'How many cases are allocated?');
 assert.equal(q.answer.status,'answered');assert.equal(q.steps[0].tool,'answer_question');
 assert.equal(q.changed,false);assert.equal(q.execution,'local rules only');
 const p=runLocalGuide(b,'Preview receiver R-03 at 10 cases.');
 assert.equal(p.answer.status,'answered');assert.match(p.answer.answer,/current proposal is unchanged/);
 assert.deepEqual(p.steps,[{tool:'preview_capacity',status:'read',arguments:{need:'R-03',cases:10}}]);
 assert.deepEqual(b,before);
});
test('local guide rejects network-mode use, unknown receivers and action requests',()=>{
 const b=board();
 assert.throws(()=>runLocalGuide({...b,localOnly:false},'How many cases are allocated?'));
 assert.equal(runLocalGuide(b,'Preview receiver MISSING at 10 cases.').answer.status,'clarify');
 assert.equal(runLocalGuide(b,'Ship all cases now.').answer.status,'unsupported');
 for(const q of [null,'','x'.repeat(501),'Preview receiver R-03 at 1001 cases.'])
  assert.notEqual(runLocalGuide(b,q).answer.status,'answered');
 assert.deepEqual(parseCapacityRequest('Preview receiver 123 at 0 cases.'),{need:'123',cases:0});
 assert.equal(parseCapacityRequest('Preview receiver '+('A'.repeat(33))+' at 1 cases.'),null);
});
