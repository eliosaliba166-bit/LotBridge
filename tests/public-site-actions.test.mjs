import test from 'node:test';
import assert from 'node:assert/strict';
import {publishedBoard,registerActions} from '../public-site-actions.js';
import {getBoard,resetBoard,setEvidence,setCapacity} from '../state.js';

test('bridge reads only the bundled example even after local edits',()=>{
 resetBoard();
 const original=publishedBoard(),entries=[];
 registerActions({register:entry=>entries.push(entry)});
 try{
  setEvidence('L-107','verified');setCapacity('R-03',10);
  assert.notDeepEqual(getBoard().result,original.result);
  assert.deepEqual(publishedBoard(),original);
  assert.deepEqual(entries.map(x=>x.name).sort(),['answer_question','preview_capacity','read_constraints']);
  for(const entry of entries){assert.equal(entry.effect,'read');assert.equal(entry.availability,'bridge');assert.deepEqual(entry.callerOrigins,['*']);}
  const preview=entries.find(x=>x.name==='preview_capacity').execute({need:'R-03',cases:10});
  assert.equal(preview.changed,false);assert.deepEqual(publishedBoard(),original);
  assert.throws(()=>entries.find(x=>x.name==='preview_capacity').execute({need:'missing',cases:10}));
  const copy=publishedBoard();copy.lots[0].id='modified';assert.deepEqual(publishedBoard(),original);
 }finally{resetBoard();}
});
