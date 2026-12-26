import test from "node:test";
import assert from "node:assert/strict";
import {WFP_REFERENCE,IRL_MASS_REFERENCE,irlMassRows,kilogramsToGrams,calculateParcels,parcelCsv} from "../parcel.js";

test("WFP reference quantities sum to the published base parcel weight",()=>{
 assert.equal(WFP_REFERENCE.reduce((s,[,kg])=>s+kilogramsToGrams(kg),0),18490);
 assert.equal(kilogramsToGrams("1.84"),1840);
 assert.equal(kilogramsToGrams("0.001"),1);
});
test("parcel capacity respects the limiting item and target deficits",()=>{
 const r=calculateParcels([{name:"Rice",per:"3",stock:"24"},{name:"Lentils",per:"3",stock:"15"}],"10");
 assert.equal(r.maximum,5);assert.equal(r.completeForTarget,5);
 assert.deepEqual(r.limiting,["Lentils"]);assert.equal(r.items[0].short,6000);
 assert.equal(r.items[1].short,15000);
 const exact=calculateParcels([{name:"Oil",per:"1.84",stock:"3.68"}],"2");
 assert.equal(exact.maximum,2);assert.equal(exact.items[0].short,0);
});
test("missing stock, duplicate items, invalid weights and targets fail closed",()=>{
 for(const s of ["","-1","1e3","1.0001","NaN","1000001"])assert.throws(()=>kilogramsToGrams(s));
 const row={name:"Rice",per:"3",stock:"0"};
 assert.equal(calculateParcels([row],"1").maximum,0);
 for(const target of ["","0","1.5","100001"])assert.throws(()=>calculateParcels([row],target));
 assert.throws(()=>calculateParcels([{...row,stock:""}],"1"));
 assert.throws(()=>calculateParcels([{...row,per:"0"}],"1"));
 assert.throws(()=>calculateParcels([row,{...row,name:" rice "}],"1"));
});
test("CSV quotes names and neutralizes spreadsheet formulas",()=>{
 const r=calculateParcels([{name:'=HYPERLINK("x")',per:"1",stock:"2"}],"1");
 const csv=parcelCsv(r);assert.ok(csv.includes('"\'=HYPERLINK(""x"")"'));
});
test('historical mass-only reference converts package counts without inventing volume weights',()=>{
 const rows=irlMassRows();assert.equal(rows.length,15);assert.equal(rows.find(r=>r.name==='White flour').per,'2.7');
 assert.equal(rows.find(r=>r.name==='Canned tuna').per,'0.37');
 assert.ok(rows.every(r=>r.stock===''));assert.ok(!rows.some(r=>r.name.toLowerCase().includes('oil')));
 for(let i=0;i<rows.length;i++)assert.equal(kilogramsToGrams(rows[i].per),kilogramsToGrams(IRL_MASS_REFERENCE[i][1])*IRL_MASS_REFERENCE[i][2]);
});
