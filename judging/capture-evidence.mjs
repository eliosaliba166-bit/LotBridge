import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {readdir,writeFile,readFile} from "node:fs/promises";
import {once} from "node:events";
import path from "node:path";
import {server} from "../server.mjs";
import {root,sha,textSha,checkerEntrypointSha256,snapshot,inspectRun} from "./evidence-contract.mjs";

// Supply the pinned public checker from a separate checkout. No provider key
// is used. The browser checker is explicitly restricted to scripted inference.
const checkerArg=process.argv[2];
if(!checkerArg)throw Error("Usage: node judging/capture-evidence.mjs PATH_TO_CHECK_SITE_MJS");
const checkerPath=path.resolve(checkerArg),run=promisify(execFile);
if(textSha(await readFile(checkerPath,"utf8"))!==checkerEntrypointSha256)
 throw Error("Checker entrypoint does not match the pinned version");
const options={cwd:root,maxBuffer:16*1024*1024,timeout:300000,windowsHide:true};
const before=snapshot();
const tests=(await readdir(path.join(root,"tests"))).filter(n=>n.endsWith(".test.mjs")).sort()
 .map(n=>path.join(root,"tests",n));
const unit=await run(process.execPath,["--test","--test-reporter=tap",...tests],options);
server.listen(0,"127.0.0.1");
await once(server,"listening");
let checked;
try{
 const url="http://127.0.0.1:"+server.address().port+"/";
 checked=await run(process.execPath,[checkerPath,url,"--local-site","--scripted-only","--json"],options);
}finally{server.close();}
const after=snapshot();
if(before.sha256!==after.sha256||before.files!==after.files)throw Error("Release changed during capture");
const total=Number(unit.stdout.match(/^# tests (\d+)$/m)?.[1]??NaN);
const record={version:1,capturedAt:new Date().toISOString(),source:after,
 unit:{total,sha256:sha(unit.stdout)},checker:{sha256:sha(checked.stdout),
 entrypointSha256:checkerEntrypointSha256,mode:"local-site, scripted-only"}};
inspectRun(record,after,unit.stdout,checked.stdout);
const out=name=>path.join(root,"evidence",name);
await writeFile(out("unit-verification.tap"),unit.stdout);
await writeFile(out("official-stage1-current-local.json"),checked.stdout);
await writeFile(out("verification-run.json"),JSON.stringify(record,null,2)+"\n");
console.log(JSON.stringify({result:"captured",unitTests:total,source:after,scope:"local scripted only"}));
