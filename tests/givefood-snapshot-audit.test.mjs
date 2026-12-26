import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {latestBySite,compareSnapshots,normalize} from "../benchmarks/givefood-snapshot-audit.mjs";
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),"utf8"));
const data=read("../research/givefood/snapshot-digests.json");
test("full pinned snapshots reproduce the recorded site-level report",()=>{
 const actual=compareSnapshots(data);
 assert.deepEqual(actual,read("../benchmarks/givefood-snapshot-results.json"));
 assert.equal(actual.currentRows,100);
 assert.equal(actual.matchedSites,actual.sameObservation+actual.newerObservation);
 assert.equal(actual.changedText+actual.unchangedText,actual.matchedSites);
});
test("latest site selection excludes conflicting ties",()=>{
 const r={slug:"site",found:"2026-12-24T10:00:00.000",needsSha256:"a",excessSha256:"b"};
 assert.equal(latestBySite([r,{...r,needsSha256:"c"}]).get("site"),null);
 assert.equal(latestBySite([r,{...r,found:"2026-12-25T10:00:00.000",needsSha256:"c"}]).get("site").needsSha256,"c");
});
test("snapshot audit separates regressed and conflicting timestamps",()=>{
 const r={slug:"site",found:"2026-12-24T10:00:00.000",needsSha256:"a",excessSha256:"b"};
 const older=compareSnapshots({...data,current:[r],previous:[{...r,found:"2026-12-25T10:00:00.000"}]});
 assert.equal(older.olderObservation,1);
 const conflict=compareSnapshots({...data,current:[r],previous:[{...r,needsSha256:"c"}]});
 assert.equal(conflict.sameTimeConflict,1);
 assert.throws(()=>normalize(Buffer.from("[]"),data.pins.current),/pinned digest/);
});
