import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,clone} from '../data.js';
import {plan} from '../planner.js';
import {reviewQueueSensitivity} from '../review-queue.js';

function board(lots,needs,policy='priority'){
 const day=initial.day;
 return {lots,needs,day,policy,result:plan(lots,needs,day,policy)};
}
function fixture(){
 const lot={...clone(initial.lots[1]),cases:10};
 const need={...clone(initial.needs[1]),cases:10};
 return board([{...lot,id:'A',evidence:'pending'},{...lot,id:'B',evidence:'pending'},
  {...lot,id:'C',evidence:'pending',packaging:'damaged'}],[need]);
}
test('individual gains overlap and blocked lots never enter the combined comparison',()=>{
 const b=fixture(),original=clone(b),q=reviewQueueSensitivity(b);
 assert.equal(q.before,0);
 assert.deepEqual(q.individual.map(x=>[x.id,x.gain]),[['A',10],['B',10]]);
 assert.equal(q.combined.gain,10);
 assert.deepEqual(q.blocked.map(x=>[x.id,x.blockers]),[['C',['Packaging damaged or unknown']]]);
 assert.deepEqual(q.combined.receivers,[{id:b.needs[0].id,name:b.needs[0].name,before:0,after:10}]);
 assert.deepEqual(b,original);
});
test('uses the selected policy and retains other compatibility constraints',()=>{
 const b=fixture();b.policy='coverage';
 b.needs[0].closedWeekdays=[new Date(b.day+'T00:00:00Z').getUTCDay()+0];
 b.needs[0].transit=0;b.result=plan(b.lots,b.needs,b.day,b.policy);
 const q=reviewQueueSensitivity(b);
 assert.equal(q.policy,'coverage');
 assert.equal(q.combined.gain,0);
 assert.ok(q.individual.every(x=>x.gain===0&&x.receivers.length===0));
});
test('no hypothetical comparison is offered for an empty or fully blocked queue',()=>{
 const b=fixture();b.lots=b.lots.filter(l=>l.id==='C');b.result=plan(b.lots,b.needs,b.day);
 const q=reviewQueueSensitivity(b);
 assert.equal(q.combined,null);assert.deepEqual(q.individual,[]);assert.equal(q.blocked.length,1);
 b.lots=[];b.result=plan(b.lots,b.needs,b.day);
 assert.equal(reviewQueueSensitivity(b).combined,null);
});
test('receiver deltas identify the affected receiver',()=>{
 const lot=clone(initial.lots[1]),need=clone(initial.needs[1]);
 const b=board([{...lot,id:'A',cases:10},{...lot,id:'B',cases:10,evidence:'pending'}],
  [{...need,id:'HIGH',cases:10,priority:3},{...need,id:'LOW',cases:10,priority:1}]);
 const q=reviewQueueSensitivity(b);
 assert.equal(q.combined.allocated,20);
 assert.deepEqual(q.combined.receivers,[{id:'LOW',name:need.name,before:0,after:10}]);
});
