import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {parseCapacityRequest,describeCapacityPreview} from '../agent-capacity.js';
import {getBoard,resetBoard,previewCapacityOnBoard} from '../state.js';

test('recorded capacity trial distinguishes exact calls from withheld displays',async()=>{
 const report=JSON.parse(await readFile(new URL('../evidence/qwen-routing-capacity.json',import.meta.url),'utf8'));
 assert.match(report.scope,/author-designed synthetic/);resetBoard();const board=getBoard();
 for(const mode of ['auto','guided']){
  const rows=report.results.filter(r=>r.mode===mode);assert.equal(rows.length,3);
  for(const r of rows){
   const request=parseCapacityRequest(r.question);assert.ok(request);assert.equal(r.keyCleared,true);
   const expected=describeCapacityPreview(previewCapacityOnBoard(board,request.need,request.cases)).answer;
   if(r.status==='grounded-display'){assert.equal(r.matchesCurrentRecords,true);assert.ok(r.display.includes(expected));assert.ok(r.exactCapacityCalls>0);}
   else{assert.equal(r.status,'withheld');assert.equal(r.matchesCurrentRecords,false);assert.equal(r.exactCapacityCalls,0);}
  }
 }
});
