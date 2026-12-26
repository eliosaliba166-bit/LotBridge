import {readFile,writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import path from "node:path";
const root=path.dirname(fileURLToPath(import.meta.url));
function urlFrom(value){
 const url=new URL(value);
 if((url.protocol!=="https:"&&!(url.protocol==="http:"&&["localhost","127.0.0.1"].includes(url.hostname)))||url.username||url.password||url.search||url.hash)throw Error();
 return url;
}
let base,peer;
try{
 base=urlFrom(process.argv[2]).href.replace(/\/+$/,"");
 if(process.argv.length>3&&(process.argv[3]!=="--peer"||!process.argv[4]||process.argv.length!==5))throw Error();
 peer=process.argv[4]?urlFrom(process.argv[4]).href.replace(/\/+$/,""):base+"/receiver/receiver";
}catch{console.error("Usage: node configure-host.mjs https://your-host.example/optional-path [--peer https://partner.example/receiver]");process.exit(2);}
const toolName=address=>new URL(address).pathname.replace(/^\//,"").replace(/[^A-Za-z0-9_]/g,"_").replace(/^_+/,"").slice(0,60)||"tool";
const files=["lotbridge.hocon","lotbridge.network.json","agent-manifest.json"];
const data=await Promise.all(files.map(async name=>JSON.parse(await readFile(path.join(root,name),"utf8"))));
const old=Object.keys(data[0].link_labels||{})[0];
if(!old)throw Error("Missing receiver link label");
const oldTool=toolName(old),newTool=toolName(peer);
if(data[0].tools.some(t=>t.name===newTool))throw Error("Peer tool name conflicts with a local agent");
for(const h of data.slice(0,2)){
 const label=h.link_labels?.[old];if(!label)throw Error("Inconsistent receiver link label");
 delete h.link_labels[old];h.link_labels[peer]=label;
 for(const agent of h.tools){
  if(Array.isArray(agent.tools))agent.tools=agent.tools.map(t=>t===old?peer:t===oldTool?newTool:t);
  if(typeof agent.instructions==="string")agent.instructions=agent.instructions.replace("ask "+oldTool+" for the public profile","ask "+newTool+" for the public profile");
 }
}
data[2].allowed_peers=[new URL(peer).origin];
for(let i=0;i<files.length;i++)await writeFile(path.join(root,files[i]),JSON.stringify(data[i],null,2)+"\n");
console.log("Receiver configured at "+peer+". Recheck the hosted workbench.");
