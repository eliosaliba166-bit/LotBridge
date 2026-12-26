import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyPair,assessProposal} from '../assessment.js';
import {reasons} from '../planner.js';
const day='2027-01-08';
const lot={id:'L',cases:10,category:'Grains',evidence:'verified',packaging:'intact',recall:'clear',crossContact:'documented',crossContactAllergens:[],allergens:['gluten'],expires:'2027-01-24'};
const need={id:'R',cases:10,category:'Grains',avoid:[],transit:2,minDays:14,closedWeekdays:[]};

test('independent verifier checks exact arrival boundary and every blocker',()=>{
 assert.deepEqual(verifyPair(lot,need,day),[]);
 const badLot={...lot,evidence:'pending',packaging:'damaged',recall:'held',expires:'2027-01-23'};
 const badNeed={...need,category:'Pulses',avoid:['gluten'],closedWeekdays:[0]};
 assert.deepEqual(verifyPair(badLot,badNeed,day),[
  'Intake evidence pending','Packaging damaged or unknown','Recall status held or unknown',
  'Category mismatch','Excluded allergen','Insufficient days on arrival','Receiver closed on arrival']);
});

test('verifier fails closed for invalid dates, transit and allergen declarations',()=>{
 assert.ok(verifyPair({...lot,expires:'2027-02-30'},need,day).includes('Arrival dates or minimum life invalid'));
 assert.ok(verifyPair(lot,{...need,transit:-1},day).includes('Arrival dates or minimum life invalid'));
 assert.ok(verifyPair({...lot,allergens:null},need,day).includes('Allergen declarations invalid'));
});

test('independent verifier agrees on valid boundary combinations',()=>{
 for(const evidence of ['verified','pending'])for(const expires of ['2027-01-09','2027-01-23','2027-01-24','2027-02-01'])
 for(const category of ['Any','Grains','Pulses'])for(const avoid of [[],['gluten']])for(const closedWeekdays of [[],[0]]){
  const l={...lot,evidence,expires},n={...need,category,avoid,closedWeekdays};
  assert.deepEqual(verifyPair(l,n,day),reasons(l,n,day));
 }
});

test('assessment detects an invalid proposal even if a planner supplied it',()=>{
 const board={day,lots:[{...lot,evidence:'pending'}],needs:[need],result:{allocations:[{lot:'L',need:'R',cases:10}],allocated:10,requested:10}};
 const report=assessProposal(board);
 assert.equal(report.passed,false);
 assert.ok(report.issues.some(x=>x.includes('Intake evidence pending')));
});

test('cross-contact uncertainty and declared possibilities are checked independently',()=>{
 const sensitive={...need,avoid:['soy']};
 for(const [record,expected] of [
  [{...lot,crossContact:undefined},'Cross-contact information unknown'],
  [{...lot,crossContact:'unknown'},'Cross-contact information unknown'],
  [{...lot,crossContactAllergens:['soy']},'Excluded cross-contact allergen']
 ]){
  assert.ok(reasons(record,sensitive,day).includes(expected));
  assert.ok(verifyPair(record,sensitive,day).includes(expected));
 }
 assert.deepEqual(verifyPair(lot,sensitive,day),[]);
 assert.deepEqual(verifyPair({...lot,crossContact:'unknown'},need,day),[]);
});
