import { LlmClient } from '../../runtime/llm.js';
import { schemaFor } from '../../runtime/runner.js';
import { registerActions } from '../../site-actions.js';
import { writeFile } from 'node:fs/promises';

const actions = [];
registerActions({register: a => actions.push(a)});
const tools = actions.map(a => schemaFor(`website_${a.name}`, {description:a.description, parameters:a.inputSchema}));
const cases = [
  ['Show the current board.', 'website_read_board'],
  ['List every recorded lot and receiver.', 'website_read_board'],
  ['Read all compatibility constraints and their reasons.', 'website_read_constraints'],
  ['Show the full compatibility matrix.', 'website_read_constraints'],
  ['Check whether lot L-107 can go to receiver R-03.', 'website_check_pair', {lot:'L-107',need:'R-03'}],
  ['Check the pair L-101 and R-02.', 'website_check_pair', {lot:'L-101',need:'R-02'}],
  ['Why can L-107 not go to R-03?', 'website_answer_question', {question:'Why can L-107 not go to R-03?'}],
  ['How much is unallocated?', 'website_answer_question', {question:'How much is unallocated?'}],
  ['Which receiver has the highest coverage?', 'website_answer_question', {question:'Which receiver has the highest coverage?'}],
  ['Explain the recorded reason for the held lot.', 'website_answer_question', {question:'Explain the recorded reason for the held lot.'}],
];
const url = process.env.LOTBRIDGE_LOCAL_URL || 'http://127.0.0.1:49321/v1';
if (!/^http:\/\/127\.0\.0\.1:\d+\/v1$/.test(url)) throw Error('Only loopback HTTP is permitted');
const client = new LlmClient({baseUrl:url,apiKey:'local-test-only',mock:false});
// Bound exploratory generation even when a model fails to emit a stop token.
const nativeFetch=globalThis.fetch;
globalThis.fetch=(input,init)=>nativeFetch(input,{...init,body:init?.body ? JSON.stringify({...JSON.parse(init.body),max_tokens:96,temperature:0}) : undefined});
const results=[];
for (const [question,expected,args] of cases) {
  const start=performance.now();
  try {
    const answer=await client.chat({model:'qwen-local', tools, messages:[
      {role:'system',content:'You are an allocation assistant. Choose exactly one appropriate tool for the request. Copy the user question verbatim into answer_question. Do not invent IDs.'},
      {role:'user',content:question}], signal:AbortSignal.timeout(90000)});
    const calls=answer.toolCalls.map(c=>{let parsed=null;try{parsed=JSON.parse(c.function.arguments)}catch{}return {name:c.function.name,args:parsed}});
    const nameOK=calls.length===1 && calls[0].name===expected;
    const argsOK=nameOK && (!args || Object.entries(args).every(([k,v])=>calls[0].args?.[k]===v));
    results.push({question,expected,expectedArgs:args||null,calls,nameOK,argsOK,ms:Math.round(performance.now()-start)});
  } catch(e) {results.push({question,expected,error:String(e.message),nameOK:false,argsOK:false,ms:Math.round(performance.now()-start)});}
}
const report={date:new Date().toISOString(),scope:'Single-turn actual LlmClient and site tool schemas; not full network or real-world outcomes',model:process.env.LOTBRIDGE_MODEL_LABEL || 'unspecified local model',total:results.length,nameMatches:results.filter(r=>r.nameOK).length,strictMatches:results.filter(r=>r.argsOK).length,results};
await writeFile(process.env.LOTBRIDGE_EVAL_OUTPUT || 'tool-calling-results.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({total:report.total,nameMatches:report.nameMatches,strictMatches:report.strictMatches}));
