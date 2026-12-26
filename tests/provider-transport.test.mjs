import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import {LlmClient} from "../runtime/llm.js";

test("OpenAI-compatible HTTP transport handles streamed text and tool arguments",async()=>{
 const requests=[];
 const server=http.createServer(async(req,res)=>{
  let body="";for await(const chunk of req)body+=chunk;
  requests.push({url:req.url,authorization:req.headers.authorization,body:JSON.parse(body)});
  res.writeHead(200,{"Content-Type":"text/event-stream"});
  const chunks=[
   {model:"local-test-model",choices:[{delta:{content:"Review "}}]},
   {choices:[{delta:{content:"required",tool_calls:[{index:0,id:"call_1",type:"function",function:{name:"read_board",arguments:'{"request":'}}]}}]},
   {choices:[{delta:{tool_calls:[{index:0,function:{arguments:'"inspect"}'}}]},finish_reason:"tool_calls"}]}
  ];
  for(const c of chunks)res.write("data: "+JSON.stringify(c)+"\n\n");
  res.end("data: [DONE]\n\n");
 });
 await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve);});
 try{
  const url="http://127.0.0.1:"+server.address().port+"/v1";
  const client=new LlmClient({baseUrl:url,apiKey:"synthetic-test-token"});
  const deltas=[];
  const result=await client.chat({model:"local-test-model",messages:[{role:"user",content:"Inspect"}],tools:[{type:"function",function:{name:"read_board",parameters:{type:"object"}}}],onContentDelta:t=>deltas.push(t)});
  assert.equal(requests.length,1);assert.equal(requests[0].url,"/v1/chat/completions");
  assert.equal(requests[0].authorization,"Bearer synthetic-test-token");
  assert.equal(requests[0].body.stream,true);assert.equal(requests[0].body.tool_choice,"auto");
  assert.equal(result.content,"Review required");assert.deepEqual(deltas,["Review ","required"]);
  assert.equal(result.toolCalls[0].function.name,"read_board");
  assert.deepEqual(JSON.parse(result.toolCalls[0].function.arguments),{request:"inspect"});
  assert.equal(result.finishReason,"tool_calls");
  const tools=[{type:"function",function:{name:"read_board",parameters:{type:"object"}}}];
  await client.chat({model:"local-test-model",messages:[{role:"user",content:"Inspect"}],tools,toolChoice:"read_board"});
  assert.deepEqual(requests[1].body.tool_choice,{type:"function",function:{name:"read_board"}});
  await assert.rejects(client.chat({model:"local-test-model",messages:[],tools,toolChoice:"missing"}),/not available/);
  const missing=new LlmClient({baseUrl:url});
  await assert.rejects(missing.chat({model:"local-test-model",messages:[]}),/key is required/);
  assert.equal(requests.length,2);
 }finally{await new Promise(resolve=>server.close(resolve));}
});
