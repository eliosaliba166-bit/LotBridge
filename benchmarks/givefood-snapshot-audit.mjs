import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
import path from "node:path";

const hash=value=>createHash("sha256").update(value).digest("hex");
const dataFile=new URL("../research/givefood/snapshot-digests.json",import.meta.url);
const pins={
 current:{commit:"f9373ed80d7eb0f1e8ff11d0ab977714bd5d1005",sha256:"04e248a5bb0cd0b86d4b22b0d178d734dc293cbef95b5127e9df6f331f62224d"},
 previous:{commit:"7792a8e46edd10d98d80e1d9571c88ab1e04545a",sha256:"1b6f0bd3fc64ef1ee60c03b67c6b50fd8f3ba1c4546f16590cfa89556b6033ea"}
};
export function normalize(raw,pin){
 if(hash(raw)!==pin.sha256)throw Error("Source file does not match pinned digest");
 const rows=JSON.parse(raw.toString("utf8").replace(/^\uFEFF/,""));
 if(!Array.isArray(rows))throw Error("Expected source records");
 return rows.map(r=>{
  const url=new URL(r.foodbank?.urls?.html);
  const slug=r.foodbank?.slug;
  if(url.origin!=="https://www.givefood.org.uk"||!/^\/needs\/at\/[a-z0-9-]+\/$/.test(url.pathname)||
     url.pathname.split("/")[3]!==slug||typeof r.id!=="string"||
     !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}$/.test(r.found)||
     typeof r.needs!=="string"||(r.excess!==null&&typeof r.excess!=="string"))throw Error("Invalid source record");
  return {slug,id:r.id,found:r.found,needsSha256:hash(r.needs),excessSha256:hash(JSON.stringify(r.excess))};
 });
}

// One latest observation per site in each rolling snapshot. Equal timestamps
// with conflicting text are ambiguous and excluded from matched comparisons.
export function latestBySite(rows){
 const groups=new Map();
 for(const r of rows){
  const group=groups.get(r.slug);
  if(!group||r.found>group.found)groups.set(r.slug,{found:r.found,rows:[r]});
  else if(r.found===group.found)group.rows.push(r);
 }
 const result=new Map();
 for(const [slug,g] of groups){
  const distinct=new Set(g.rows.map(r=>r.needsSha256+":"+r.excessSha256));
  result.set(slug,distinct.size===1?g.rows[0]:null);
 }
 return result;
}
export function compareSnapshots(data){
 if(data.version!==1||JSON.stringify(data.pins)!==JSON.stringify(pins))throw Error("Unexpected source pins");
 const current=latestBySite(data.current),previous=latestBySite(data.previous);
 let matched=0,changed=0,needsChanged=0,excessChanged=0,unavailable=0,ambiguous=0;
 let sameObservation=0,newerObservation=0,olderObservation=0,sameTimeConflict=0;
 for(const [slug,c] of current){
  if(!previous.has(slug)){unavailable++;continue;}
  const p=previous.get(slug);
  if(!c||!p){ambiguous++;continue;}
  const n=c.needsSha256!==p.needsSha256,e=c.excessSha256!==p.excessSha256;
  if(c.found<p.found){olderObservation++;continue;}
  if(c.found===p.found&&(n||e)){sameTimeConflict++;continue;}
  if(c.found===p.found)sameObservation++;else newerObservation++;
  matched++;
  needsChanged+=Number(n);excessChanged+=Number(e);changed+=Number(n||e);
 }
 return {scope:"Latest observed text per site in two rolling UK snapshots",
  currentRows:data.current.length,previousRows:data.previous.length,
  currentSites:current.size,previousSites:previous.size,matchedSites:matched,
  changedText:changed,unchangedText:matched-changed,needsChanged,excessChanged,
  noEarlierSite:unavailable,ambiguousMatches:ambiguous,sameObservation,newerObservation,
  olderObservation,sameTimeConflict,
  limits:"Text differences are not verified changes in actual demand. Missing sites are unknown."};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv[2]==="--import"){
  if(!process.argv[3]||!process.argv[4])throw Error("Provide current and previous pinned raw JSON paths");
  const data={version:1,pins,current:normalize(readFileSync(process.argv[3]),pins.current),
   previous:normalize(readFileSync(process.argv[4]),pins.previous)};
  writeFileSync(dataFile,JSON.stringify(data,null,2)+"\n");
 }else{
  const report=JSON.stringify(compareSnapshots(JSON.parse(readFileSync(dataFile,"utf8"))),null,2)+"\n";
  if(process.argv[2]==="--report")writeFileSync(new URL("./givefood-snapshot-results.json",import.meta.url),report);
  else process.stdout.write(report);
 }
}
