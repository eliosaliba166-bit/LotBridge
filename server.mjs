import http from "node:http";
import {readFile,stat} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.dirname(fileURLToPath(import.meta.url));
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".txt":"text/plain",".svg":"image/svg+xml"};
export const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,"http://localhost");
    if(!["GET","HEAD"].includes(req.method)){res.writeHead(405);res.end();return;}
    const decoded=decodeURIComponent(url.pathname);
    const file=path.resolve(root,"."+ (decoded==="/"?"/index.html":decoded));
    if(!file.startsWith(root+path.sep)||decoded.split("/").some(x=>x.startsWith(".")&&x!==".well-known")){res.writeHead(403);res.end();return;}
    const info=await stat(file);if(!info.isFile()) throw Error("Not file");
    const body=await readFile(file);
    res.writeHead(200,{"Content-Type":types[path.extname(file)]||"application/octet-stream","Access-Control-Allow-Origin":"*","X-Content-Type-Options":"nosniff","Cache-Control":"no-store"});
    res.end(req.method==="HEAD"?undefined:body);
  }catch{res.writeHead(404);res.end("Not found");}
});
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||4173);server.listen(port,"127.0.0.1",()=>console.log("LotBridge at http://127.0.0.1:"+port));
}

