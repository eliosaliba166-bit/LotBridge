/* Integration test with two independent static roots and no browser request interception. */
import http from "node:http";
import {cp,mkdir,mkdtemp,readFile,stat,rm} from "node:fs/promises";
import {spawn,execFile} from "node:child_process";
import {promisify} from "node:util";
import os from "node:os";
import path from "node:path";
import {fileURLToPath} from "node:url";
import assert from "node:assert/strict";
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sitePrefix=process.argv.includes('--root')?'':'/lotbridge',bundled=process.argv.includes('--bundled');
const temp=await mkdtemp(path.join(os.tmpdir(),"lotbridge-split-"));
const site=path.join(temp,"site"),peer=path.join(temp,"peer"),profile=path.join(temp,"chrome");
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),run=promisify(execFile);
const types={".mjs":"text/javascript; charset=utf-8",".wasm":"application/wasm",".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json",".css":"text/css",".svg":"image/svg+xml"};
let peerRequests=[],servers=[],chrome,ws;
function serve(dir,prefix="",log=false){
 const server=http.createServer(async(req,res)=>{
  try{
   if(log)peerRequests.push({method:req.method,path:new URL(req.url,"http://localhost").pathname,authorization:!!req.headers.authorization,cookie:!!req.headers.cookie});
   const pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
   if(!["GET","HEAD"].includes(req.method)||!pathname.startsWith(prefix+"/"))throw Error();
   const relative=pathname.slice(prefix.length);
   const file=path.resolve(dir,"."+relative+(relative.endsWith('/')?'index.html':''));
   if(!file.startsWith(dir+path.sep)||!(await stat(file)).isFile())throw Error();
   const data=await readFile(file);
   res.writeHead(200,{"Content-Type":types[path.extname(file)]||"application/octet-stream","Access-Control-Allow-Origin":"*","Cache-Control":"no-store"});
   res.end(req.method==="HEAD"?undefined:data);
  }catch{res.writeHead(404);res.end();}
 });
 return new Promise((r,j)=>{server.once("error",j);server.listen(0,"127.0.0.1",()=>r(server));});
}
try{
 await cp(root,site,{recursive:true,filter:p=>!["node_modules",".git"].includes(path.basename(p))});
 await cp(path.join(root,"receiver"),peer,{recursive:true});
 const mainServer=await serve(site,sitePrefix),peerServer=await serve(peer,"/community",true);servers=[mainServer,peerServer];
 const mainOrigin="http://127.0.0.1:"+mainServer.address().port,peerOrigin="http://127.0.0.1:"+peerServer.address().port;
 await run(process.execPath,[path.join(site,"configure-host.mjs"),mainOrigin+sitePrefix,...(bundled?[]:["--peer",peerOrigin+"/community/receiver"])]);
 await mkdir(profile);
 chrome=spawn(process.env.CHROME_PATH||"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",["--headless=new","--disable-gpu","--disable-background-networking","--no-first-run","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:true});
 chrome.on("error",()=>{});
 let port;
 for(let i=0;i<150;i++){try{port=Number((await readFile(path.join(profile,"DevToolsActivePort"),"utf8")).split("\n")[0]);break;}catch{await sleep(100);}}
 assert.ok(port,"Chrome started");
 const page=await (await fetch("http://127.0.0.1:"+port+"/json/new?about:blank",{method:"PUT"})).json();
 ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let id=0;const pending=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 const ev=async expression=>{const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
 const wait=async expression=>{for(let i=0;i<150;i++){try{if(await ev(expression))return;}catch{}await sleep(100);}throw Error("Timeout "+expression);};
 await send("Page.navigate",{url:mainOrigin+sitePrefix+"/"});
 await wait("document.querySelector('h1')?.textContent==='Surplus allocation'");
 await ev("document.querySelector('[data-action=peer]').click()");
 assert.ok((await ev("document.querySelector('dialog').textContent")).includes(mainOrigin+sitePrefix+'/receiver/availability.json'),"Bundled profile consent shows the actual destination");
 await ev("document.querySelector('[data-action=peer-confirm]').click()");
 await wait("document.querySelector('dialog').textContent.includes('Review receiver profile')");
 await ev("document.querySelector('[data-action=peer-apply]').click()");
 await wait("!document.querySelector('dialog').open");
 const source=await ev("import(new URL('./state.js',location.href).href).then(m=>m.getBoard().peerImports['R-03'].source)");
 assert.equal(source,mainOrigin+sitePrefix+'/receiver/availability.json',"Applied profile records the same destination");
 await ev("document.querySelector('[data-view=agents]').click();document.querySelector('#prompt').value='Ask the receiver network for the public profile of Community Shelf';document.querySelector('#agent-form').requestSubmit()");
 if(!bundled){
 try{await wait("document.querySelector('#network-decline') !== null && document.querySelector('dialog').open");}catch(e){throw Error(e.message+" | "+await ev("document.querySelector('#agent-result')?.textContent")+" | "+JSON.stringify(peerRequests));}
 assert.equal(peerRequests.length,0,"No peer requests before consent");
 await ev("document.querySelector('#network-decline').click()");
 await wait("document.querySelector('#agent-result')?.textContent.includes('Network loaded')");
 assert.equal(peerRequests.length,0,"No peer requests after refusal");
 await ev("document.querySelector('#agent-form').requestSubmit()");
 await wait("document.querySelector('#network-allow') !== null && document.querySelector('dialog').open");
 assert.equal(peerRequests.length,0);
 await ev("document.querySelector('#network-allow').click()");
 }
 await wait("document.querySelector('#agent-result')?.textContent.includes('Network loaded')");
 const output=await ev("document.querySelector('#agent-result').textContent");
 assert.ok(output.includes("remote_fetch · ok")&&output.includes("website_read_profile · ok"),output);
 if(bundled)assert.equal(peerRequests.length,0,"Bundled configuration makes no separate peer requests");
 else {
  assert.ok(peerRequests.some(r=>r.path.endsWith("receiver.network.json")),"Peer served its network");
  assert.ok(peerRequests.some(r=>r.path.endsWith("availability.json")),"Peer served its profile");
 }
 assert.ok(peerRequests.every(r=>!r.authorization&&!r.cookie),"No credentials sent to peer");
 console.log(JSON.stringify({result:"pass",independentStaticRoots:!bundled,siteSubpath:sitePrefix+'/',peerSubpath:bundled?sitePrefix+'/receiver/receiver':'/community/receiver',requestInterception:false,peerRequests:peerRequests.map(r=>r.path),limitations:"Loopback HTTP and scripted model. Public HTTPS and independent operators remain untested."},null,2));
}finally{
 ws?.close();if(chrome){chrome.kill();await Promise.race([new Promise(r=>chrome.once("exit",r)),sleep(1500)]);}
 await Promise.all(servers.map(s=>new Promise(r=>s.close(r))));
 // Only remove the temporary directory created by mkdtemp above.
 if(path.dirname(temp)===os.tmpdir()&&path.basename(temp).startsWith("lotbridge-split-"))await rm(temp,{recursive:true,force:true,maxRetries:3,retryDelay:200}).catch(()=>{});
}
