import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCapacityRequest,matchingCapacityRead,describeCapacityPreview} from '../agent-capacity.js';
import {getBoard,resetBoard,previewCapacityOnBoard,loadLocalScenario} from '../state.js';
import {scenarioTemplate} from '../scenario.js';
import {registerActions} from '../site-actions.js';
import {groundedDisplay} from '../grounding.js';
import {installQuestionRouting} from '../question-routing.js';
import {browserMockCompletion} from '../runtime/llm.js';

const request='Preview receiver R-03 at 10 cases.';
const args={need:'R-03',cases:10};
const span={kind:'tool',tool:'website_preview_capacity',status:'ok',args,resultPreview:'{"changed":false}'};

test('capacity requests are explicit and bounded',()=>{
 assert.deepEqual(parseCapacityRequest(request),args);
 for(const text of ['Preview receiver R-03 at 1001 cases.','Send R-03 10 cases.','Preview receiver R-03 at -1 cases.','Preview receiver R-03 at 10 cases. Ship now.'])assert.equal(parseCapacityRequest(text),null);
});

test('public preview action is read-only and rejects local records',()=>{
 resetBoard();const entries=[];registerActions({register:d=>entries.push(d)});
 const action=entries.find(d=>d.name==='preview_capacity'),before=getBoard();
 assert.equal(action.effect,'read');const result=action.execute(args);
 assert.equal(result.changed,false);assert.deepEqual(getBoard(),before);
 assert.deepEqual(result.receivers,previewCapacityOnBoard(before,args.need,args.cases).receivers);
 assert.throws(()=>action.execute({need:'missing',cases:10}));assert.throws(()=>action.execute({need:'R-03',cases:1001}));
 try{loadLocalScenario(scenarioTemplate());assert.throws(()=>action.execute(args),/Local scenarios/);}finally{resetBoard();}
});

test('display requires the exact successful preview and computes facts locally',()=>{
 resetBoard();const board=getBoard();assert.equal(matchingCapacityRead([span],args),true);
 for(const change of [{args:{...args,cases:11}},{status:'error'},{tool:'website_read_board'},{resultPreview:'Error: failed'}]){
  assert.equal(groundedDisplay(board,request,[{...span,...change}]).status,'unread');
 }
 const shown=groundedDisplay(board,request,[span]);assert.equal(shown.status,'verified');
 assert.match(shown.answer.answer,/current proposal is unchanged/);
 assert.equal(shown.answer.answer,describeCapacityPreview(previewCapacityOnBoard(board,args.need,args.cases)).answer);
 assert.equal(groundedDisplay(board,'Preview receiver missing at 10 cases.',[{...span,args:{need:'missing',cases:10}}]).status,'unsupported');
});

test('guided and scripted models call the structured read only for a preview',async()=>{
 const tools=[{function:{name:'website_answer_question'}},{function:{name:'website_preview_capacity'}}];
 const calls=[],client={chat:async o=>{calls.push(o);}};installQuestionRouting(client,getBoard);
 await client.chat({messages:[{role:'user',content:request}],tools});assert.equal(calls[0].toolChoice,'website_preview_capacity');
 const first=browserMockCompletion([{role:'user',content:request}],tools);
 assert.deepEqual(JSON.parse(first.toolCalls[0].function.arguments),args);
 const final=browserMockCompletion([{role:'user',content:request},{role:'tool',name:'website_preview_capacity',content:'{"changed":false}'}],tools);
 assert.equal(final.toolCalls.length,0);assert.match(final.content,/changed/);
 const normal=browserMockCompletion([{role:'user',content:'Why can L-107 not go to R-03?'}],tools);
 assert.equal(normal.toolCalls[0].function.name,'website_answer_question');
});
