import test from 'node:test';
import assert from 'node:assert/strict';
import {installQuestionRouting,hasMatchingQuestionRead} from '../question-routing.js';
import {groundedDisplay} from '../grounding.js';
import {getBoard,resetBoard} from '../state.js';

test('guided routing selects only an offered read tool for supported user questions',async()=>{
 resetBoard();const calls=[],client={chat:async o=>{calls.push(o);return 'ok';}};
 const routing=installQuestionRouting(client,getBoard),tools=[{function:{name:'website_answer_question'}}];
 const q='Why can L-107 not go to R-03?';
 await client.chat({messages:[{role:'user',content:q}],tools});
 assert.equal(calls[0].toolChoice,'website_answer_question');assert.equal(routing.state.guided,true);
 await client.chat({messages:[{role:'tool',content:'result'}],tools});
 await client.chat({messages:[{role:'user',content:'Ship L-107 to R-03'}],tools});
 await client.chat({messages:[{role:'user',content:q}],tools:[]});
 assert.ok(calls.slice(1).every(o=>o.toolChoice===undefined));
 routing.restore();await client.chat({messages:[{role:'user',content:q}],tools});assert.equal(calls[3].toolChoice,undefined);
});

test('guided display requires a successful read of the exact original question',()=>{
 const q='How much is unallocated?',read={kind:'tool',tool:'website_answer_question',status:'ok',args:{question:q},resultPreview:'{"status":"answered"}'};
 assert.equal(hasMatchingQuestionRead([read],q),true);
 for(const patch of [{args:{question:'What is L-105?'}},{tool:'website_read_board'},{status:'error'},{resultPreview:'Error: failed'}]){
  const bad={...read,...patch};assert.equal(hasMatchingQuestionRead([bad],q),false);
  assert.equal(groundedDisplay(getBoard(),q,[bad],{questionReadOnly:true}).status,'unread');
 }
 assert.equal(groundedDisplay(getBoard(),q,[read],{questionReadOnly:true}).status,'verified');
});
