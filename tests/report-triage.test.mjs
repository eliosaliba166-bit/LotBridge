import test from 'node:test';
import assert from 'node:assert/strict';
import {triageReport,triageBatch,triageChecklist,triageExample} from '../report-triage.js';
import {readTable} from '../spreadsheet.js';
import {donationScenario,donationExample} from '../donation-import.js';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

test('incomplete reports separate cold and partial rows without inventing inventory',()=>{
 const rows=triageReport(triageExample());
 assert.deepEqual(rows.map(r=>r.cases),[5,null,null,null]);
 assert.deepEqual(rows.map(r=>r.preparable),[true,true,false,false]);
 assert.ok(rows[1].tasks.includes('Measure one whole case'));
 assert.ok(rows[2].tasks.includes('Separate from dry-goods workflow'));
 assert.ok(rows[3].tasks.includes('Count whole cases separately'));
 const batch=triageBatch(rows),lines=readTable(batch,['reference','storage','pounds','casePounds'],['lotId','name','category','expires','allergens','packaging','recall','crossContact','crossContactAllergens','itemCode']);
 assert.equal(lines.length,2);assert.equal(lines[0].lotId,'');assert.equal(lines[0].recall,'');
 assert.throws(()=>donationScenario('2027-01-08',batch,donationExample().needs));
 assert.ok(triageChecklist(rows).includes('Separate from dry-goods workflow'));
});
test('offline worklist command matches the browser and rejects invalid batch requests',()=>{
 const cwd=fileURLToPath(new URL('../',import.meta.url));
 const run=args=>spawnSync(process.execPath,['tools/triage-report.mjs',...args],{cwd,encoding:'utf8'});
 const checklist=run(['examples/incomplete-report.csv','checklist']);
 assert.equal(checklist.status,0,checklist.stderr);assert.equal(checklist.stdout.trim(),triageChecklist(triageReport(triageExample())));
 const batch=run(['-','batch','1']);assert.notEqual(batch.status,0);
 const stdin=spawnSync(process.execPath,['tools/triage-report.mjs','-','batch','1'],{cwd,encoding:'utf8',input:triageExample()});
 assert.equal(stdin.status,0,stdin.stderr);assert.equal(stdin.stdout.trim(),triageBatch(triageReport(triageExample())));
 assert.equal(run(['examples/incomplete-report.csv','batch','2']).status,1);
});
test('batch boundaries, exact weights and invalid references are checked',()=>{
 const input='reference,storage,pounds,casePounds\n'+Array.from({length:25},(_,i)=>`R-${i},DRY,0.300,0.100`).join('\n');
 const rows=triageReport(input);assert.ok(rows.every(r=>r.cases===3));
 assert.equal(triageBatch(rows,2).split('\r\n').length,2);assert.throws(()=>triageBatch(rows,3));
 assert.throws(()=>triageReport('reference,storage,pounds\nR,DRY,1\nR,DRY,2'));
 assert.throws(()=>triageReport('reference,storage,pounds\n=HYPERLINK,DRY,1'));
 const bad=triageReport('reference,storage,pounds,casePounds\nR,DRY,=1+1,0');
 assert.equal(bad[0].preparable,false);assert.ok(!triageChecklist(bad).includes('=1+1'));
});
test('a prepared row can enter normal intake only after explicit completion',()=>{
 const example=donationExample(),batch=triageBatch(triageReport(triageExample()));
 const columns=['reference','storage','pounds','casePounds','lotId','name','category','expires','allergens','packaging','recall','crossContact','crossContactAllergens','itemCode'];
 const rows=readTable(batch,columns);
 const completed={...rows[0],lotId:'LOT-01',name:'Rice bags',category:'Grains',expires:'2027-06-01',allergens:'none-declared',packaging:'intact',recall:'clear',crossContact:'documented',crossContactAllergens:'none-documented',itemCode:'rice'};
 const csv=[columns.map(k=>k).join(','),columns.map(k=>completed[k]).join(',')].join('\n');
 const result=donationScenario(example.day,csv,example.needs);
 assert.equal(result.rows[0].cases,5);assert.ok(result.json.includes('REPORT-01'));
});
