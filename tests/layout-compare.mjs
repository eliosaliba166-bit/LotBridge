// Compare the initial viewport of two local releases using real Chrome.
import {spawn} from "node:child_process";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {once} from "node:events";
import {pathToFileURL} from "node:url";
import os from "node:os";
import path from "node:path";
const [before,after]=process.argv.slice(2);
if(!before||!after)throw Error("Usage: node tests/layout-compare.mjs BEFORE_DIR AFTER_DIR");
const servers=[],profile=await mkdtemp(path.join(os.tmpdir(),"lotbridge-layout-"));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let chrome,ws;
try{
 const origins=[];
 for(const dir of [before,after]){
  const {server}=await import(pathToFileURL(path.resolve(dir,"server.mjs")).href);
  server.listen(0,"127.0.0.1");await once(server,"listening");servers.push(server);
  origins.push("http://127.0.0.1:"+server.address().port);
 }
 chrome=spawn(process.env.CHROME_PATH||"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  ["--headless=new","--disable-gpu","--disable-background-networking","--no-first-run",
   "--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:true});
 chrome.on("error",()=>{});
 let port;
 for(let i=0;i<150;i++){try{port=Number((await readFile(path.join(profile,"DevToolsActivePort"),"utf8")).split("\n")[0]);break;}catch{await sleep(100);}}
 if(!port)throw Error("Chrome did not start");
 const page=await(await fetch("http://127.0.0.1:"+port+"/json/new?about:blank",{method:"PUT"})).json();
 ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let id=0;const pending=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 const ev=async expression=>{const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
 const wait=async expression=>{for(let i=0;i<150;i++){try{if(await ev(expression))return;}catch{}await sleep(100);}throw Error("Timed out: "+expression);};
 await send("Page.enable");
 const results=[];
 for(const [width,height] of [[1440,1000],[390,844],[320,568]]){
  await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
  for(let i=0;i<origins.length;i++){
   await send("Page.navigate",{url:origins[i]+"/"});
   await wait("location.origin==="+JSON.stringify(origins[i])+" && document.readyState==='complete' && document.querySelector('h1')?.textContent==='Surplus allocation'");
   await ev("document.fonts.ready.then(()=>window.scrollTo(0,0))");
   const measure=await ev(`(()=>{
    const box=s=>{const e=document.querySelector(s);if(!e||!e.getClientRects().length)return null;
     const r=e.getBoundingClientRect();return {top:Math.round(r.top),bottom:Math.round(r.bottom),
      visiblePixels:Math.max(0,Math.round(Math.min(innerHeight,r.bottom)-Math.max(0,r.top)))};};
    const nav=document.querySelector('.sidebar nav');
    return {metrics:box('.metrics'),agent:box('.agent-entry'),proposal:box('.layout'),
     menu:box('#nav-toggle'),navOverflow:nav.getClientRects().length?nav.scrollWidth>nav.clientWidth:null,
     pageOverflow:document.documentElement.scrollWidth>innerWidth};
   })()`);
   results.push({viewport:[width,height],release:i?"after":"before",...measure});
  }
 }
 console.log(JSON.stringify({method:"Initial local Chrome viewport, CSS pixels, no interaction",results},null,2));
}finally{
 ws?.close();if(chrome){chrome.kill();await Promise.race([new Promise(r=>chrome.once("exit",r)),sleep(1500)]);}
 await Promise.all(servers.map(s=>new Promise(r=>s.close(r))));
 if(path.dirname(profile)===os.tmpdir()&&path.basename(profile).startsWith("lotbridge-layout-"))
  await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200}).catch(()=>{});
}
