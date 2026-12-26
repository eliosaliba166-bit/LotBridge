// Optional real-model integration trial. Requires a loopback llama.cpp server
// on 49321 and Chrome. No provider credentials or external requests are used.
import {server} from '../../server.mjs';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {getBoard,resetBoard} from '../../state.js';
import {answerQuestion} from '../../questions.js';
import {parseCapacityRequest,describeCapacityPreview} from '../../agent-capacity.js';
import {previewCapacityOnBoard} from '../../state.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const work=path.resolve(root,'../../work');await mkdir(work,{recursive:true});
const profile=await mkdtemp(path.join(work,'chrome-real-model-'));
const chrome=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await new Promise((r,j)=>{server.once('error',j);server.listen(4173,'127.0.0.1',r);});
const child=spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
let ws,routingMode="auto";const calls=[];
try{
 let debug;for(let i=0;i<100;i++){try{debug=Number((await readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{await sleep(100);}}
 assert.ok(debug,'Chrome did not start');
 const page=await (await fetch('http://127.0.0.1:'+debug+'/json/new?about:blank',{method:'PUT'})).json();
 ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let id=0;const pending=new Map();
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 ws.onmessage=e=>{
  const m=JSON.parse(e.data);
  if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}return;}
  if(m.method!=='Fetch.requestPaused')return;
  const {requestId,request}=m.params;
  const headers=[{name:'Content-Type',value:'text/event-stream'},{name:'Access-Control-Allow-Origin',value:'*'},
   {name:'Access-Control-Allow-Headers',value:'authorization,content-type'},{name:'Access-Control-Allow-Methods',value:'POST,OPTIONS'}];
  (async()=>{
   let body='',code=200;
   if(request.method==='POST'&&request.url==='https://lotbridge-model.invalid/v1/chat/completions'){
    const input=JSON.parse(request.postData||'{}');
    const user=input.messages?.at(-1),chosen=input.tools?.find(t=>t.function?.name==='website_answer_question');
    const guided=input.tool_choice?.type==='function'&&['website_answer_question','website_preview_capacity'].includes(input.tool_choice.function?.name);
    const call={mode:routingMode,guided,lastTool:input.messages?.filter(x=>x.role==='tool').at(-1)?.name||null,status:null};calls.push(call);
    const response=await fetch('http://127.0.0.1:49321/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({...input,model:'qwen-local',max_tokens:128,temperature:0}),signal:AbortSignal.timeout(90000)});
    code=response.status;call.status=code;body=await response.text();
    const parsed=new Map();
    for(const line of body.split('\n'))if(line.startsWith('data: ')&&line.slice(6).trim()!=='[DONE]'){try{
     const event=JSON.parse(line.slice(6));for(const tc of event.choices?.[0]?.delta?.tool_calls||[]){
      const v=parsed.get(tc.index)||{name:'',args:''};v.name+=tc.function?.name||'';v.args+=tc.function?.arguments||'';parsed.set(tc.index,v);
     }
    }catch{}}
    call.returnedTools=[...parsed.values()].map(v=>{let questionMatches=false,capacityMatches=false;try{const args=JSON.parse(v.args),p=parseCapacityRequest(user?.content);questionMatches=args.question===user?.content;capacityMatches=!!p&&args.need===p.need&&args.cases===p.cases;}catch{}return {name:v.name,questionMatches,capacityMatches};});
   }else if(request.method!=='OPTIONS')code=404;
   await send('Fetch.fulfillRequest',{requestId,responseCode:code,responseHeaders:headers,body:Buffer.from(body).toString('base64')});
  })().catch(()=>send('Fetch.failRequest',{requestId,errorReason:'Failed'}).catch(()=>{}));
 };
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 await send('Runtime.enable');await send('Page.enable');
 await send('Fetch.enable',{patterns:[{urlPattern:'https://lotbridge-model.invalid/*',requestStage:'Request'}]});
 await send('Page.navigate',{url:'http://127.0.0.1:4173'});
 let ready=false;for(let i=0;i<100;i++){try{if(await ev("document.querySelector('h1')?.textContent==='Surplus allocation'")){ready=true;break;}}catch{}await sleep(100);}
 assert.ok(ready,'Site did not load');
 // Navigate directly using the same in-app controls as the main browser suite.
 await ev("document.querySelector('[data-view=agents]').click()");
 for(let i=0;i<100&&!await ev("!!document.querySelector('#agent-form')");i++)await sleep(100);
 assert.ok(await ev("!!document.querySelector('#agent-form')"),'Agent form did not render');
 const stress=process.argv.includes('--stress'),capacity=process.argv.includes('--capacity');
 const cases=capacity?['Preview receiver R-03 at 10 cases.','Preview receiver R-01 at 0 cases.','Preview receiver R-02 at 75 cases.']:stress?[
  'Is R-03 open on arrival?','Why is L-107 held?','Why is Community Shelf unfilled?',
  'Which receiver has the lowest coverage?','What is the status of L-105?',
  'Can L-104 go to R-03?','Compare coverage and priority policies',
  'Where are the unallocated cases?','How many cases remain unfilled?','Is R-02 open on arrival?'
 ]:['Compare priority and coverage policies','What is the status of R-02?','Check L-104 for R-03?','How many cases are allocated?','Why is R-03 unfilled?','What is the expiry of L-106?'];
 const results=[];resetBoard();
 for(const mode of ['auto','guided']){routingMode=mode;
 for(const question of cases){
  const before=calls.length;
  await ev(`document.querySelector('#prompt').value=${JSON.stringify(question)};document.querySelector('#live').checked=true;document.querySelector('#guided-routing').checked=${mode==='guided'};document.querySelector('#endpoint').value='https://lotbridge-model.invalid/v1';document.querySelector('#model').value='qwen-local';document.querySelector('#key').value='synthetic-local-only';document.querySelector('#agent-form').requestSubmit()`);
  let status='timeout',text='';
  for(let i=0;i<1200;i++){
   text=await ev("document.querySelector('#agent-result')?.textContent||''");
   if(text.includes('Live model run')){status='grounded-display';break;}
   if(text.includes('Local recorded answer')){status='local-recovery';break;}
   if(text.includes('Network run failed')||text.includes('Enter a model')){status='failed-or-withheld';break;}
   if(text.includes('answer is withheld')){status='withheld';break;}
   if(i===120&&calls.length===before){status='no-model-request';break;}
   await sleep(150);
  }
  const request=parseCapacityRequest(question);
  const expected=request?describeCapacityPreview(previewCapacityOnBoard(getBoard(),request.need,request.cases)):answerQuestion(getBoard(),question);
  const matchesCurrentRecords=expected.status==='answered'&&text.includes(expected.answer);
  const exactQuestionCalls=calls.slice(before).flatMap(c=>c.returnedTools||[]).filter(t=>t.name==='website_answer_question'&&t.questionMatches).length;
  const exactCapacityCalls=calls.slice(before).flatMap(c=>c.returnedTools||[]).filter(t=>t.name==='website_preview_capacity'&&t.capacityMatches).length;
  results.push({mode,question,status,modelRequests:calls.length-before,exactQuestionCalls,exactCapacityCalls,matchesCurrentRecords,keyCleared:await ev("document.querySelector('#key').value===''"),display:text.slice(0,600)});
  console.log(JSON.stringify({...results.at(-1),display:text.slice(0,240)}));
  if(status==='timeout')break;
 }
 }
 const report={date:new Date().toISOString(),model:process.env.LOTBRIDGE_MODEL_LABEL||'unspecified local model',scope:capacity?'Three author-designed synthetic capacity requests through the product browser and loopback model transport.':stress?'Actual product browser routing with loopback model transport. Ten author-designed synthetic stress questions compare automatic and guided modes.':'Actual product browser routing with loopback model transport. Six synthetic held-out questions compare automatic and guided modes.',results,calls};
 const dest=process.env.LOTBRIDGE_BROWSER_EVAL_OUTPUT||path.join(root,'evidence',capacity?'qwen-routing-capacity.json':stress?'qwen-routing-stress.json':'qwen-routing-product.json');
 await writeFile(dest,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(results));
}finally{ws?.close();child.kill();await new Promise(r=>server.close(r));}
