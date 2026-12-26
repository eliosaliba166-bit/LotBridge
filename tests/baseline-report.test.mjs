import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {baselineReport} from '../benchmarks/baseline-order.mjs';

test('receiver-order benchmark reproduces the recorded proxy results',async()=>{
 const expected=JSON.parse(await readFile(new URL('../benchmarks/baseline-order-results.json',import.meta.url),'utf8'));
 const actual=await baselineReport();
 assert.deepEqual(actual,expected);
 assert.equal(actual.scenarios,35);
 assert.ok(actual.rows.every(r=>r.proposal>=r.baselineRange[1]));
});
