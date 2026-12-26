import test from "node:test";
import assert from "node:assert/strict";
import {RemoteRegistry,fetchManifest,fetchText} from "../runtime/remote.js";
import {filterSlyData,allowedDownstreamSly,allowedFromDownstreamSly,allowedUpstreamSly,redactSlyData} from "../runtime/kernel.js";
import {Engine,manifestAllowsPeer,selectPeerRouter,selectTopRouter} from "../runtime/engine.js";
import {consumeRemoteBudget,releaseRemoteBudget,consumeAgentBudget,requiresThirdPartyApproval} from "../runtime/runner.js";

test("peer cycles and depth fail with distinct visible errors",()=>{
 const r=new RemoteRegistry({maxDepth:2});
 const p=RemoteRegistry.peerOf("https://peer.example/agents/receiver","https://site.example");
 assert.equal(p.key,"https://peer.example/agents::receiver");
 assert.throws(()=>r.checkCycle([p.key],p.folder,p.name),{code:"COMPOSITION_CYCLE"});
 assert.throws(()=>r.checkCycle(["a","b"],p.folder,p.name),{code:"COMPOSITION_DEPTH"});
 assert.doesNotThrow(()=>r.checkCycle(["a"],p.folder,p.name));
});

test("remote and agent budgets refuse additional calls and expired work",()=>{
 const c={deadline:1000,maxRemoteCalls:2,maxCallsPerPeer:1,maxAgentCalls:1,remoteCalls:0,agentCalls:0,peerCalls:new Map()};
 assert.equal(consumeRemoteBudget(c,"a",100),null);
 assert.match(consumeRemoteBudget(c,"a",100),/already consulted/);
 assert.equal(consumeRemoteBudget(c,"b",100),null);
 assert.match(consumeRemoteBudget(c,"c",100),/limit/);
 releaseRemoteBudget(c,"a");
 assert.equal(consumeRemoteBudget(c,"c",100),null);
 assert.equal(consumeAgentBudget(c,100),null);
 assert.match(consumeAgentBudget(c,100),/limit/);
 assert.match(consumeRemoteBudget(c,"d",1000),/deadline/);
 assert.match(consumeAgentBudget(c,1000),/deadline/);
});

test("private fields require explicit directional permission",()=>{
 const data={public:"ok",secret:"never forward",other:42};
 const spec={allow:{to_downstream:{sly_data:["public"]},from_downstream:{sly_data:{public:"receipt"}},to_upstream:{sly_data:["other"]}}};
 assert.deepEqual(filterSlyData(data,allowedDownstreamSly({})),{});
 assert.deepEqual(filterSlyData(data,allowedDownstreamSly(spec)),{public:"ok"});
 assert.deepEqual(filterSlyData(data,allowedFromDownstreamSly(spec)),{receipt:"ok"});
 assert.deepEqual(filterSlyData(data,allowedUpstreamSly(spec)),{other:42});
 assert.deepEqual(redactSlyData(data),{public:"<redacted>",secret:"<redacted>",other:"<redacted>"});
});

test("peer cannot choose caller router or receive caller key via selection",()=>{
 const top=selectTopRouter({llm_router:{base_url:"browser://mock",mock:true,byok_router:"https://router.example/v1"}},"","test-only-placeholder");
 assert.equal(top.baseUrl,"https://router.example/v1");
 assert.deepEqual(selectPeerRouter({...top,key:"test-only-placeholder"}),{baseUrl:"https://router.example/v1",mock:false,publisherFunded:false});
 assert.throws(()=>selectPeerRouter({}),/no active/);
});

test("closed peer policy and third-party classification reject unknown origins",()=>{
 const m={peer_policy:{mode:"closed"},allowed_peers:["https://peer.example"]};
 assert.equal(manifestAllowsPeer("https://peer.example/a",m),true);
 assert.equal(manifestAllowsPeer("https://other.example/a",m),false);
 assert.equal(requiresThirdPartyApproval("https://other.example/a","https://site.example"),true);
 assert.equal(requiresThirdPartyApproval("/local","https://site.example"),false);
 assert.equal(requiresThirdPartyApproval("/ext-mcp/service","https://site.example"),true);
});

test("consent rejects unrecognized decisions and scopes remembered approval",async()=>{
 const engine=new Engine({originUrl:"https://site.example"});
 let calls=0;
 engine.onConsent=async()=>{calls++;return calls===1?"unexpected":"always";};
 assert.equal(await engine.requestConsent({peerOrigin:"https://a.example"}),"decline");
 assert.equal(await engine.requestConsent({peerOrigin:"https://a.example"}),"allow");
 assert.equal(await engine.requestConsent({peerOrigin:"https://a.example"}),"allow");
 assert.equal(calls,2);
 assert.equal(await engine.requestConsent({peerOrigin:"https://b.example"}),"allow");
 assert.equal(calls,3);
});

test("public artifact fetches omit credentials and propagate failure",async()=>{
 const original=globalThis.fetch,requests=[];
 try{
  globalThis.fetch=async(url,options)=>{requests.push({url,options});return {ok:true,json:async()=>({networks:[]}),text:async()=>"{}"};};
  await fetchManifest("https://peer.example/agents");
  await fetchText("https://peer.example/agents/network.json");
  assert.equal(requests.length,2);
  assert.ok(requests.every(r=>r.options.credentials==="omit"));
  globalThis.fetch=async()=>({ok:false,status:403});
  await assert.rejects(fetchManifest("https://peer.example"),/403/);
 }finally{globalThis.fetch=original;}
});
