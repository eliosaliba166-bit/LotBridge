import {reviewFixture} from './review-fixture.mjs';
import test from "node:test";
import assert from "node:assert/strict";
import {readTable,spreadsheetExample,spreadsheetScenario} from "../spreadsheet.js";
import {parseScenario} from "../scenario.js";
import {loadLocalScenario,getBoard,resetBoard,setEvidence,getPublicBoard} from "../state.js";
import {CATEGORIES} from "../categories.js";
import {makeAudit} from "../audit.js";
import {checkAudit} from "../audit-check.js";

test("quoted CSV and pasted tabs preserve cell contents",()=>{
 assert.deepEqual(readTable('id,name\r\nA,"Beans, ""red"""\r\nB,"Line 1\nLine 2"\r\n',["id","name"]),
  [{id:"A",name:'Beans, "red"'},{id:"B",name:"Line 1\nLine 2"}]);
 assert.deepEqual(readTable("id\tname\nA\tRed beans",["id","name"]),[{id:"A",name:"Red beans"}]);
 for(const text of ['id,name\nA,"bad','id,name\nA,"x"y','id,id\nA,B','id,name,extra\nA,B,C','id,name\nA','id,name\nA,B\n\nC,D'])
  assert.throws(()=>readTable(text,["id","name"]));
});

test("spreadsheet example remains local, pending and independently auditable",()=>{
 resetBoard();const e=spreadsheetExample(),json=spreadsheetScenario(e.day,e.lots,e.needs);
 const parsed=parseScenario(json);assert.equal(parsed.lots[1].category,"Vegetables");
 const b=loadLocalScenario(json);assert.equal(b.result.allocated,0);
 assert.throws(getPublicBoard,/Local scenarios/);
 setEvidence("LOT-01","verified",reviewFixture());assert.equal(getBoard().result.allocated,15);
 assert.equal(checkAudit(makeAudit(getBoard())).passed,true);
 resetBoard();
});

test("missing or contradictory safety fields fail closed",()=>{
 const e=spreadsheetExample();
 for(const lots of [
  e.lots.replace("none-declared",""),
  e.lots.replace("none-documented","unknown"),
  e.lots.replace("unknown\tunknown\tunknown\ttomatoes","unknown\tunknown\tnone-documented\ttomatoes"),
  e.lots.replace("intact","approved"),
  e.lots.replace("Pulses","Other"),
  e.lots.replace("\t20\t","\t1.5\t")
 ])assert.throws(()=>spreadsheetScenario(e.day,lots,e.needs));
 assert.throws(()=>spreadsheetScenario(e.day,e.lots,e.needs.replace("none-recorded","")));
});

test("all routing categories round-trip without weakening exact item checks",()=>{
 const e=spreadsheetExample();
 for(const category of CATEGORIES){
  const lots=e.lots.replace("Pulses",category),needs=e.needs.replace("Pulses",category);
  const json=spreadsheetScenario(e.day,lots,needs);
  assert.equal(parseScenario(json).lots[0].category,category);
  resetBoard();loadLocalScenario(json);setEvidence("LOT-01","verified",reviewFixture());
  assert.equal(getBoard().result.allocated,15);
  const mismatch=needs.replace("chickpeas","other-item");
  loadLocalScenario(spreadsheetScenario(e.day,lots,mismatch));setEvidence("LOT-01","verified",reviewFixture());
  assert.equal(getBoard().result.allocated,0);
 }
 resetBoard();
});
