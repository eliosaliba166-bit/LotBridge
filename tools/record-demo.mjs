import http from "node:http";
import {spawn,execFile} from "node:child_process";
import {promisify} from "node:util";
import {mkdtemp,readFile,writeFile,stat,rm,mkdir} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const output=process.argv[2];
if(!output)throw Error("Usage: node tools/record-demo.mjs OUTPUT.mp4");
const target=path.resolve(output),run=promisify(execFile);
const tmp=await mkdtemp(path.join(os.tmpdir(),"lotbridge-demo-"));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const types={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".json":"application/json",".css":"text/css",".svg":"image/svg+xml"};
let chrome,ws,server,send,queue=Promise.resolve(),frames=[],recording=false;
try{
 await mkdir(path.join(tmp,"frames"));
 server=http.createServer(async(req,res)=>{
  try{
   const u=new URL(req.url,"http://127.0.0.1"),rel=decodeURIComponent(u.pathname);
   const file=path.resolve(root,"."+(rel==="/"?"/index.html":rel));
   if(req.method!=="GET"||!file.startsWith(root+path.sep)||!(await stat(file)).isFile())throw Error();
   res.writeHead(200,{"Content-Type":types[path.extname(file)]||"application/octet-stream"});const data=await readFile(file);res.end(path.extname(file)===".json"?data.toString("utf8").replaceAll("http://127.0.0.1:4173",origin):data);
  }catch{res.writeHead(404);res.end();}
 });
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const origin="http://127.0.0.1:"+server.address().port;
 chrome=spawn(process.env.CHROME_PATH||"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  ["--headless=new","--disable-gpu","--disable-background-networking","--no-first-run","--remote-debugging-port=0","--user-data-dir="+path.join(tmp,"profile"),"about:blank"],
  {stdio:"ignore",windowsHide:true});
 let port;
 for(let i=0;i<150;i++){try{port=Number((await readFile(path.join(tmp,"profile","DevToolsActivePort"),"utf8")).split("\n")[0]);break;}catch{await sleep(100);}}
 if(!port)throw Error("Chrome did not start.");
 const page=await (await fetch("http://127.0.0.1:"+port+"/json/new?about:blank",{method:"PUT"})).json();
 ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let seq=0;const pending=new Map();
 send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 ws.onmessage=e=>{
  const m=JSON.parse(e.data),p=pending.get(m.id);
  if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);return;}
  if(m.method==="Page.screencastFrame"){
   const index=frames.length,at=performance.now(),data=m.params.data;
   if(recording&&index<1500){
    const name="frame"+String(index).padStart(5,"0")+".jpg";frames.push({name,at});
    queue=queue.then(()=>writeFile(path.join(tmp,"frames",name),Buffer.from(data,"base64")));
   }
   send("Page.screencastFrameAck",{sessionId:m.params.sessionId}).catch(()=>{});
  }
 };
 const ev=async expression=>{const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
 const wait=async expression=>{for(let i=0;i<120;i++){try{if(await ev(expression))return;}catch{}await sleep(100);}throw Error("Timed out "+expression);};
 const caption=async text=>ev(`(()=>{let e=document.getElementById("demo-caption");if(!e){e=document.createElement("div");e.id="demo-caption";Object.assign(e.style,{position:"fixed",bottom:"12px",left:"20px",right:"20px",zIndex:"2147483647",background:"#16392e",color:"#fff",padding:"12px 18px",borderRadius:"8px",font:"600 18px system-ui",pointerEvents:"none",boxShadow:"0 2px 12px #0004"});document.body.append(e);}e.textContent=${JSON.stringify(text)};})()`);
 const click=async selector=>{
  const point=await ev(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});if(!el)throw Error("Missing target");el.scrollIntoView({block:"center"});const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  await ev(`(()=>{let p=document.querySelector("#demo-pointer");if(!p){p=document.createElement("div");p.id="demo-pointer";Object.assign(p.style,{position:"fixed",width:"18px",height:"18px",border:"3px solid white",borderRadius:"50%",background:"#db7340",boxShadow:"0 1px 6px #0007",pointerEvents:"none",zIndex:"2147483647",transition:"left .55s ease, top .55s ease",left:"30px",top:"30px"});}const host=document.querySelector("dialog[open]")||document.body;host.append(p);p.style.left="${point.x-9}px";p.style.top="${point.y-9}px";})()`);
  await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:point.x,y:point.y});await sleep(650);
  await send("Input.dispatchMouseEvent",{type:"mousePressed",x:point.x,y:point.y,button:"left",clickCount:1});
  await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:point.x,y:point.y,button:"left",clickCount:1});
 };
 const scene=async (text,ms=9500)=>{await caption(text);await sleep(ms);};
 await send("Page.enable");await send("Runtime.enable");
 await send("Emulation.setDeviceMetricsOverride",{width:1280,height:800,deviceScaleFactor:1,mobile:false});
 await send("Page.navigate",{url:origin+"/index.html"});
 await wait("document.querySelector('h1')?.textContent==='Surplus allocation'");
 // Screencasts only emit changed frames. Capture the opening explicitly so
 // the first static scene cannot disappear from the walkthrough.
 await caption("LotBridge · Food surplus allocation · Synthetic records");
 const opening=await send("Page.captureScreenshot",{format:"jpeg",quality:80});
 const openingName="frame00000.jpg",openingTime=performance.now();
 await writeFile(path.join(tmp,"frames",openingName),Buffer.from(opening.data,"base64"));
 frames.push({name:openingName,at:openingTime});
 recording=true;
 await send("Page.startScreencast",{format:"jpeg",quality:75,maxWidth:1280,maxHeight:800,everyNthFrame:2});
 await scene("LotBridge · Food surplus allocation · Synthetic records",11000);
 await click("[data-action=question]");
 await wait("document.querySelector('#question-form') !== null");
 await ev("document.querySelector('[data-action=question-example]').click();document.querySelector('#question-form').requestSubmit()");
 await scene("Ask about a blocked match · Inspect the recorded reasons",11000);
 await ev("document.querySelector('dialog').close()");
 await click(".decision-brief [data-action=lot]");
 await scene("Review the waiting lot · A qualified lead makes the safety decision",11000);
 await click("[data-action=evidence-toggle]");
 await scene("Simulated review · The proposal changes from 104 to 114 cases",11000);
 await click("[data-action=policy]");
 await scene("Compare priority and coverage · Both allocate the same total",11000);
 await ev("document.querySelector('dialog').close()");
 await click("[data-view=agents]");
 await ev("document.querySelector('#agent-form').requestSubmit()");
 await wait("document.querySelector('#agent-result')?.textContent.includes('Network loaded')");
 await ev("document.querySelector('#agent-result details').open=true");
 await scene("Agent workbench · Scripted local model and receiver read",13000);
 await click("[data-view=board]");
 await click("[data-action=run]");
 await scene("Independent checks · Proposal only, no shipment",11000);
 await ev("document.querySelector('dialog').close()");
 await scene("Owner must narrate and verify the final public demonstration",7000);
 recording=false;await send("Page.stopScreencast");await queue;
 if(frames.length<2)throw Error("Insufficient recorded frames.");
 const lines=[];
 for(let i=0;i<frames.length;i++){
  const duration=Math.max(.04,((frames[i+1]?.at??performance.now())-frames[i].at)/1000);
  lines.push("file '"+frames[i].name+"'","duration "+duration.toFixed(3));
 }
 lines.push("file '"+frames.at(-1).name+"'");
 const list=path.join(tmp,"frames","concat.txt");await writeFile(list,lines.join("\n")+"\n");
 await run(process.env.FFMPEG_PATH||"ffmpeg",["-hide_banner","-loglevel","error","-f","concat","-safe","0","-i",list,
  "-vf","fps=24,scale=trunc(iw/2)*2:trunc(ih/2)*2","-c:v","libx264","-preset","veryfast","-crf","24","-pix_fmt","yuv420p","-movflags","+faststart","-n",target],{maxBuffer:1024*1024});
 console.log(JSON.stringify({output:target,frames:frames.length,bytes:(await stat(target)).size,silent:true}));
}finally{
 recording=false;ws?.close();
 if(chrome){chrome.kill();await sleep(1000);}
 if(server)await new Promise(r=>server.close(r));
 if(path.dirname(tmp)===os.tmpdir()&&path.basename(tmp).startsWith("lotbridge-demo-"))await rm(tmp,{recursive:true,force:true,maxRetries:3,retryDelay:200}).catch(()=>{});
}
