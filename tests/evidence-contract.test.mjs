import test from "node:test";
import assert from "node:assert/strict";
import {sha,inspectRun,checkIds,checkerEntrypointSha256} from "../judging/evidence-contract.mjs";

function fixture(){
 const source={files:12,sha256:"abc"};
 const tap="# tests 2\n# pass 2\n# fail 0\n# cancelled 0\n# skipped 0\n# todo 0\n";
 const checker={url:"http://127.0.0.1:4173/",check_version:"1.0.0",result:"PASS",
  summary:"The check skipped the real model request.",
  checks:checkIds.map(id=>({id,status:id==="site.https"?"warn":["page.model","page.asks"].includes(id)?"info":"pass"}))};
 const checkerText=JSON.stringify(checker);
 const record={version:1,source,unit:{total:2,sha256:sha(tap)},checker:{sha256:sha(checkerText),
  entrypointSha256:checkerEntrypointSha256,mode:"local-site, scripted-only"}};
 return {source,tap,checker,checkerText,record};
}
test("evidence contract keeps local tests separate from official conformance",()=>{
 const f=fixture(),r=inspectRun(f.record,f.source,f.tap,f.checkerText);
 assert.equal(r.officialConformance,"unverified");
 assert.equal(r.checker.scope,"local scripted only");
});
test("evidence contract rejects stale sources and altered artifacts",()=>{
 const f=fixture();
 assert.throws(()=>inspectRun(f.record,{...f.source,sha256:"changed"},f.tap,f.checkerText),/fingerprint/);
 assert.throws(()=>inspectRun(f.record,f.source,f.tap+"x",f.checkerText),/digest/);
 assert.throws(()=>inspectRun(f.record,f.source,f.tap,f.checkerText+" "),/digest/);
});
test("evidence contract rejects incomplete tests and inflated checker scope",()=>{
 const f=fixture();
 const badTap=f.tap.replace("# pass 2","# pass 1");
 assert.throws(()=>inspectRun({...f.record,unit:{total:2,sha256:sha(badTap)}},f.source,badTap,f.checkerText),/Unit run/);
 for(const checker of [
  {...f.checker,url:"https://example.org/"},
  {...f.checker,summary:"All live inference passed."},
  {...f.checker,result:"FAIL"},
  {...f.checker,checks:f.checker.checks.map(c=>({...c,status:"info"}))},
  {...f.checker,checks:[{id:"site.https",status:"fail"}]}
 ]){
  const text=JSON.stringify(checker),record={...f.record,checker:{...f.record.checker,sha256:sha(text)}};
  assert.throws(()=>inspectRun(record,f.source,f.tap,text),/local scripted/);
 }
 assert.throws(()=>inspectRun({...f.record,checker:{...f.record.checker,entrypointSha256:"wrong"}},f.source,f.tap,f.checkerText),/version/);
});
