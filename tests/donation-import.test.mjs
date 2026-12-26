import test from 'node:test';
import assert from 'node:assert/strict';
import {donationScenario,donationExample} from '../donation-import.js';
import {parseScenario} from '../scenario.js';
import {loadLocalScenario,getPublicBoard,resetBoard} from '../state.js';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';

test('normalized weight report produces pending local cases without inferring safety',()=>{
 const e=donationExample(),r=donationScenario(e.day,e.report,e.needs),b=parseScenario(r.json);
 assert.deepEqual(r.rows.map(x=>x.cases),[5,4]);
 assert.deepEqual(b.lots.map(x=>[x.cases,x.evidence,x.packaging]),[[5,'pending','intact'],[4,'pending','unknown']]);
 try{assert.equal(loadLocalScenario(r.json).result.allocated,0);assert.throws(getPublicBoard,/Local scenarios/);}finally{resetBoard();}
});

test('refuses cold, fractional, missing, invalid and excessive weights',()=>{
 const e=donationExample();
 for(const [a,b] of [['"DRY"','"REFRIG"'],['"125"','"124"'],['"25"','"0"'],
  ['"125"','"1e3"'],['"125"','"125.0001"'],['"125"','""'],['"125"','"9999999"']]){
  assert.throws(()=>donationScenario(e.day,e.report.replace(a,b),e.needs),a+' → '+b);
 }
 const exact=e.report.replace('"125"','"12.5"').replace('"25"','"2.5"');
 assert.equal(donationScenario(e.day,exact,e.needs).rows[0].cases,5);
});

test('requires lot and safety declarations and rejects duplicate IDs',()=>{
 const e=donationExample();
 for(const [a,b] of [['"LOT-02"','"LOT-01"'],['"intact"','"approved"'],
  ['"none-declared"','""'],['"2027-06-01"','""'],['"Grains"','"Any"'],
  ['"casePounds"','"unknown"']])assert.throws(()=>donationScenario(e.day,e.report.replace(a,b),e.needs));
});

test('repeated source lines and case-variant lot IDs stop import without silently dropping stock',()=>{
 const e=donationExample();
 const repeated=e.report.replace('"REPORT-02"','" report-01 "');
 assert.throws(()=>donationScenario(e.day,repeated,e.needs),/rows 2 and 3 repeat the same source line reference/);
 const conflicting=e.report.replace('"REPORT-02"','"REPORT-01"').replace('"48"','"60"');
 assert.throws(()=>donationScenario(e.day,conflicting,e.needs),/source line reference/);
 assert.throws(()=>donationScenario(e.day,e.report.replace('"LOT-02"','"lot-01"'),e.needs),/same lot ID/);
 assert.throws(()=>donationScenario(e.day,e.report.replace('"REPORT-01"','""'),e.needs),/unique source line reference/);
 const separate=e.report.replace('"REPORT-01"','"TX-01-L1"').replace('"REPORT-02"','"TX-01-L2"');
 assert.equal(donationScenario(e.day,separate,e.needs).rows.length,2);
});

test('offline CLI matches the browser conversion and fails without valid arguments',()=>{
 const root=fileURLToPath(new URL('../',import.meta.url));
 const run=args=>spawnSync(process.execPath,['tools/convert-donations.mjs',...args],{cwd:root,encoding:'utf8'});
 const result=run(['2027-01-08','examples/donation-report.csv','examples/donation-needs.tsv']);
 assert.equal(result.status,0,result.stderr);
 const sample=donationExample();assert.deepEqual(JSON.parse(result.stdout),JSON.parse(donationScenario(sample.day,sample.report,sample.needs).json));
 assert.equal(readFileSync(new URL('../examples/donation-report.csv',import.meta.url),'utf8').trim(),sample.report.trim());
 assert.equal(run([]).status,1);assert.equal(run(['2027-01-08','missing.csv','examples/donation-needs.tsv']).status,1);
});
