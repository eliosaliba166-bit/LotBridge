import test from "node:test";
import assert from "node:assert/strict";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
test("coverage comparison reproduces its recorded proxy results",async()=>{
 const {stdout}=await promisify(execFile)(process.execPath,[fileURLToPath(new URL("../benchmarks/policy-comparison.mjs",import.meta.url))]);
 const expected=JSON.parse((await readFile(new URL("../benchmarks/policy-comparison.json",import.meta.url),"utf8")).replace(/^\uFEFF/,""));
 const actual=JSON.parse(stdout);
 assert.deepEqual(actual,expected);
 const original=JSON.parse(await readFile(new URL("../benchmarks/foodgo-results.json",import.meta.url),"utf8"));
 assert.equal(actual.priorityAllocated,original.proposed);
 assert.deepEqual(actual.rows.map(r=>r.priority.allocated),original.scenarios.map(r=>r.proposed));
});
