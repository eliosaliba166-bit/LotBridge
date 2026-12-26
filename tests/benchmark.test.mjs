import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
test("FoodGo proxy benchmark reproduces the recorded report",async()=>{
 const script=fileURLToPath(new URL("../benchmarks/foodgo-benchmark.mjs",import.meta.url));
 const expected=JSON.parse(await readFile(new URL("../benchmarks/foodgo-results.json",import.meta.url),"utf8"));
 const actual=JSON.parse(execFileSync(process.execPath,[script],{encoding:"utf8"}));
 assert.deepEqual(actual,expected);
 assert.equal(actual.sourceRows,500);
 assert.equal(actual.objectiveLower,0);
});
