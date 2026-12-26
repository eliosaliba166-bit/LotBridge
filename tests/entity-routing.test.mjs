import test from 'node:test';
import assert from 'node:assert/strict';
import {getBoard,resetBoard} from '../state.js';
import {answerQuestion} from '../questions.js';

test('a receiver name containing a lot name is resolved as the receiver',()=>{
 resetBoard();const b=getBoard();
 b.lots.find(l=>l.id==='L-106').name='Rice';
 b.needs.find(n=>n.id==='R-03').name='Rice House';
 const answer=answerQuestion(b,'What is Rice House status?');
 assert.equal(answer.status,'answered');
 assert.ok(answer.sources.some(s=>s.kind==='receiver'&&s.id==='R-03'));
 assert.ok(!answer.sources.some(s=>s.kind==='lot'&&s.id==='L-106'));
});
test('names embedded in other words do not identify a record',()=>{
 resetBoard();const b=getBoard();b.lots[0].name='Rice';
 assert.equal(answerQuestion(b,'What is the price status?').status,'clarify');
});
test('identical names without distinct IDs require clarification',()=>{
 resetBoard();const b=getBoard();b.lots[0].name='Harbor';b.needs[0].name='Harbor';
 assert.equal(answerQuestion(b,'What is Harbor status?').status,'clarify');
 const explicit=answerQuestion(b,'What is the status of L-104 for R-01?');
 assert.equal(explicit.status,'answered');
});
test('short IDs need an explicit record label and Unicode names use word boundaries',()=>{
 resetBoard();const b=getBoard();b.lots[0].id='A';b.lots[0].name='Oats';
 assert.equal(answerQuestion(b,'What is a record status?').status,'clarify');
 const explicit=answerQuestion(b,'What is the status of lot A?');
 assert.equal(explicit.status,'answered');assert.ok(explicit.sources.some(s=>s.kind==='lot'&&s.id==='A'));
 b.needs[0].name='مركز';b.lots[0].name='مركز الغذاء';
 assert.equal(answerQuestion(b,'What is مركز الغذاء status?').sources[0].kind,'lot');
 assert.equal(answerQuestion(b,'What is مركزية status?').status,'clarify');
});
