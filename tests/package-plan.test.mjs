import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateParcels} from '../parcel.js';
import {planWholePackages,packagePlanCsv} from '../package-plan.js';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const worksheet=(rows,target='10')=>calculateParcels(rows.map(([name,per,stock])=>({name,per,stock})),target);
test('whole packages limit parcels and disclose rounding and residual stock',()=>{
 const p=planWholePackages(worksheet([['Rice','3','24'],['Oil','1.84','14.72']]),['1','0.92']);
 assert.equal(p.parcels,8);assert.deepEqual(p.limiting,['Rice','Oil']);
 assert.equal(p.rows[0].pick,24);assert.equal(p.rows[1].pick,16);
 assert.equal(p.rows[1].short,4);assert.equal(p.rows[1].extraPerParcel,0);
 const rounded=planWholePackages(worksheet([['Rice','3','8.5']]),['2']);
 assert.equal(rounded.parcels,2);assert.equal(rounded.rows[0].extraPerParcel,1000);
 assert.equal(rounded.rows[0].looseGrams,500);
 assert.equal(rounded.rows[0].remainingWhole,0);
});
test('partial packages cannot be used and target limits picks',()=>{
 const p=planWholePackages(worksheet([['Rice','1','9.5']],'2'),['2']);
 assert.equal(p.maximum,4);assert.equal(p.parcels,2);assert.equal(p.rows[0].pick,2);
 assert.equal(p.rows[0].remainingWhole,2);assert.equal(p.rows[0].looseGrams,1500);
 const empty=planWholePackages(worksheet([['Rice','1','0.5']]),['1']);
 assert.equal(empty.parcels,0);assert.equal(empty.rows[0].pick,0);
});
test('missing or invalid package sizes fail closed',()=>{
 const w=worksheet([['Rice','1','3']]);
 for(const sizes of [[],[''],['0'],['-1'],['1.0001'],['1','2'],null])assert.throws(()=>planWholePackages(w,sizes));
});
test('small integer cases agree with independent sealed-pack enumeration',()=>{
 for(let per=1;per<=7;per++)for(let size=1;size<=6;size++)for(let stock=0;stock<=20;stock++){
  const p=planWholePackages(worksheet([['A',String(per),String(stock)]],'5'),[String(size)]);
  let count=0,remaining=stock;
  while(count<5){let packs=0;while(packs*size<per)packs++;if(remaining<packs*size)break;remaining-=packs*size;count++;}
  assert.equal(p.parcels,count);assert.equal(p.rows[0].remainingWhole*size+p.rows[0].looseGrams/1000,remaining);
 }
});
test('CSV preserves provenance and escapes spreadsheet formulas',()=>{
 const p=planWholePackages(worksheet([['=SUM(1)','1','2']]),['1']);
 const csv=packagePlanCsv(p,{stockLabel:'Synthetic example',packageLabel:'Synthetic package sizes'});
 assert.ok(csv.includes('"\'=SUM(1)"'));assert.ok(csv.includes('Synthetic example'));assert.ok(csv.includes('Synthetic package sizes'));
});
test('offline CLI exports the example and rejects invalid input without partial CSV',()=>{
 const cli=fileURLToPath(new URL('../tools/plan-packages.mjs',import.meta.url));
 const example=fileURLToPath(new URL('../examples/package-plan.json',import.meta.url));
 const ok=spawnSync(process.execPath,[cli,example],{encoding:'utf8'});
 assert.equal(ok.status,0);assert.ok(ok.stdout.includes('Synthetic example'));assert.ok(ok.stdout.includes('Packages to pick'));
 for(const input of ['{','{}',JSON.stringify({schema:'lotbridge-package-plan/1',source:'unverified',target:'1',items:[{name:'Rice',perKg:'1',stockKg:'2',packageKg:'0'}]})]){
  const bad=spawnSync(process.execPath,[cli,'-'],{encoding:'utf8',input});
  assert.equal(bad.status,1);assert.equal(bad.stdout,'');assert.ok(bad.stderr.includes('Package plan:'));
 }
});
