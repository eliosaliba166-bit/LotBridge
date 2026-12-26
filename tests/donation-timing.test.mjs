import test from 'node:test';
import assert from 'node:assert/strict';
import {addCalendarMonths,compareDonationTiming,timingReport,TIMING_SOURCE} from '../donation-timing.js';

const example={scope:'applicable',dateType:'best-before',printed:'2027-03-10',transfer:'2027-01-10',handoff:'2027-03-09'};
test('calendar months use the last day of a shorter month',()=>{
 assert.equal(addCalendarMonths('2027-01-31',1),'2027-02-28');
 assert.equal(addCalendarMonths('2028-01-31',1),'2028-02-29');
 assert.equal(addCalendarMonths('2026-12-31',2),'2027-02-28');
 assert.throws(()=>addCalendarMonths('2027-02-30',2));
 assert.throws(()=>addCalendarMonths('2027-01-01',13));
});
test('reference boundaries distinguish donor transfer and beneficiary handoff',()=>{
 const r=compareDonationTiming(example);assert.equal(r.status,'within');assert.ok(r.rows.every(x=>x.pass));
 const late=compareDonationTiming({...example,transfer:'2027-01-11',handoff:'2027-03-10'});
 assert.equal(late.status,'review');assert.deepEqual(late.rows.map(x=>x.pass),[false,false]);
 assert.equal(compareDonationTiming({...example,dateType:'expiry'}).status,'within');
 assert.ok(timingReport(r).includes(TIMING_SOURCE));
});
test('unknown scope, missing data and reversed handoffs never produce a match',()=>{
 assert.equal(compareDonationTiming({scope:'unknown'}).status,'review');
 assert.equal(compareDonationTiming({scope:'other'}).status,'outside');
 for(const change of [{dateType:''},{printed:''},{transfer:'2027-02-30'},{handoff:'2027-01-09'}])
  assert.throws(()=>compareDonationTiming({...example,...change}));
 assert.throws(()=>compareDonationTiming({scope:'invented'}));
});
