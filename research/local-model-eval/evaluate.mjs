import http from "node:http";
import {createReadStream} from "node:fs";
import {readFile,mkdtemp,stat} from "node:fs/promises";
import {spawn} from "node:child_process";
import path from "node:path";
import {fileURLToPath} from "node:url";
import assert from "node:assert/strict";
import {getBoard,previewReview,previewPolicy} from "../../state.js";
const root=path.dirname(fileURLToPath(import.meta.url));
const assets=process.env.LOTBRIDGE_MODEL_ASSETS||root;
const board=getBoard(),review=previewReview("L-107"),coverage=previewPolicy("coverage");
const facts=[
 {question:"How much demand is covered and what remains?",allocated:board.result.allocated,requested:board.result.requested,heldLots:board.result.held},
 {question:"What would a simulated review change?",lot:"L-107",before:board.result.allocated,after:review.allocated,realShipment:false},
 {question:"What is the coverage policy trade-off?",totalBefore:coverage.before,totalAfter:coverage.after,receivers:coverage.receivers.map(r=>({name:r.name,before:r.before,after:r.after}))}
];
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,"http://localhost");
  if(url.pathname==="/facts.json"){res.writeHead(200,{"Content-Type":"application/json"});res.end(JSON.stringify(facts));return;}
  const allowed={"/":"index.html","/model.gguf":"SmolLM2-135M-Instruct-Q4_K_M.gguf","/wllama/index.js":"wllama/package/esm/index.js","/wllama/wasm/wllama.wasm":"wllama/package/esm/wasm/wllama.wasm"};
  const relative=allowed[url.pathname];if(!relative){res.writeHead(404);res.end();return;}
  const file=path.join(relative==="index.html"?root:assets,relative),s=await stat(file);
  const type=file.endsWith(".wasm")?"application/wasm":file.endsWith(".js")?"text/javascript":file.endsWith(".html")?"text/html":"application/octet-stream";
  res.writeHead(200,{"Content-Type":type,"Content-Length":s.size});createReadStream(file).pipe(res);
 }catch{res.writeHead(500);res.end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const profile=await mkdtemp(path.join(assets,"chrome-"));
const child=spawn(process.env.CHROME_PATH||"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",["--headless=new","--disable-gpu","--disable-background-networking","--no-first-run","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws;
try{
 let port;
 for(let i=0;i<150;i++){try{port=Number((await readFile(path.join(profile,"DevToolsActivePort"),"utf8")).split("\n")[0]);break;}catch{await sleep(100);}}
 assert.ok(port,"Chrome started");
 const page=await (await fetch("http://127.0.0.1:"+port+"/json/new?about:blank",{method:"PUT"})).json();
 ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let id=0;const pending=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 await send("Page.navigate",{url:"http://127.0.0.1:"+server.address().port});
 let result;
 for(let i=0;i<1200;i++){
  await sleep(250);
  const r=await send("Runtime.evaluate",{expression:"window.result || null",returnByValue:true});
  result=r.result.value;if(result)break;
 }
 assert.ok(result,"Model evaluation finished within five minutes");
 if(result.error)throw Error(result.error+" "+result.stack);
 console.log(JSON.stringify(result,null,2));
}catch(e){console.error(e);process.exitCode=1;}
finally{ws?.close();child.kill();await new Promise(r=>server.close(r));}
