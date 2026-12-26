import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {mixedReport} from '../benchmarks/mixed-week.mjs';
import {parseScenario} from '../scenario.js';

test('larger mixed-week fixture and independent results reproduce',async()=>{
 const {input,report}=await mixedReport();
 const read=async file=>JSON.parse(await readFile(new URL(file,import.meta.url),'utf8'));
 assert.deepEqual(input,await read('../examples/mixed-week.json'));
 assert.deepEqual(report,await read('../benchmarks/mixed-week-results.json'));
 const imported=parseScenario(JSON.stringify(input));
 assert.equal(imported.lots.length,12);assert.equal(imported.needs.length,8);
 assert.ok(imported.lots.every(l=>l.evidence==='pending'));
 assert.equal(report.sourceOrders,411);assert.equal(report.abstractUnits,854);
 assert.ok(Object.values(report.verified).every(Boolean));
});
