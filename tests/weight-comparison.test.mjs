import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCaseWeight,formatKg,compareCaseWeights} from '../weight-comparison.js';
import {initial} from '../data.js';
import {plan} from '../planner.js';

test('decimal weights round-trip exactly at supported boundaries',()=>{
 for(const [text,grams] of [['0.001',1],['1.125',1125],[' 12.30 ',12300],['1000',1000000]]){
  assert.equal(parseCaseWeight(text),grams);
  assert.equal(parseCaseWeight(formatKg(grams).replace(' kg','')),grams);
 }
 assert.equal(parseCaseWeight('  '),null);
 for(const value of ['0','-1','1000.001','1.0001','1e3','1,5','NaN','01',2])assert.throws(()=>parseCaseWeight(value));
 assert.throws(()=>formatKg(-1));assert.throws(()=>formatKg(0.1));
});

test('unknown weights remain unknown and both policies conserve cases and known grams',()=>{
 const board=structuredClone(initial),before=structuredClone(board);
 const r=compareCaseWeights(board,{'L-104':'2.5','L-106':'8.125'});
 assert.deepEqual(board,before);
 assert.equal(r.weights['L-105'],null);
 for(const policy of ['priority','coverage']){
  const p=r.policies[policy],allocation=plan(board.lots,board.needs,board.day,policy);
  assert.equal(p.proposed.cases,allocation.allocated);
  assert.equal(p.proposed.cases+p.remaining.cases,board.lots.reduce((s,l)=>s+l.cases,0));
  assert.equal(p.proposed.knownGrams+p.remaining.knownGrams,48*2500+28*8125);
  assert.equal(p.proposed.unknownCases+p.remaining.unknownCases,36+24);
  assert.equal(Object.values(p.receivers).reduce((s,x)=>s+x.knownGrams,0),p.proposed.knownGrams);
  assert.equal(Object.values(p.receivers).reduce((s,x)=>s+x.unknownCases,0),p.proposed.unknownCases);
  for(const lot of board.lots)assert.equal(p.lots[lot.id].proposed+p.lots[lot.id].remaining,lot.cases);
 }
});

test('rejects missing, malformed and unrecognized inputs without altering the board',()=>{
 for(const entries of [{},{'L-104':' '},{'L-104':'bad'},{'L-999':'1'},null,[]]){
  assert.throws(()=>compareCaseWeights(initial,entries));
 }
});
