import {reviewFixture} from './review-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {exampleSitePacket,parseSitePacket,sitePacket,previewSitePacket} from '../site-exchange.js';
import {getBoard,resetBoard,applySitePacket,loadLocalScenario,setEvidence,getPublicBoard} from '../state.js';
import {scenarioTemplate} from '../scenario.js';
import {siteHandoffReport} from '../benchmarks/site-handoff.mjs';
import {parseScenario} from '../scenario.js';
import {plan} from '../planner.js';

const json=p=>JSON.stringify(p);
test('two-board handoff transfers requirements without inventory and checks replacement',()=>{
 const r=siteHandoffReport();
 assert.equal(r.packetInventoryRecords,0);assert.equal(r.requestLines,2);
 assert.equal(r.extraInventoryRejected,true);assert.equal(r.proposalChecksPassed,true);
 assert.deepEqual(r.replacementChanges.map(c=>c.status),['Changed','Removed']);
 assert.ok(r.replacementFieldChanges[0].fields.some(f=>f.field==='siteCapacity'&&f.before==='12'&&f.after==='8'));
 assert.equal(r.displacement.before,r.displacement.after);assert.equal(r.displacement.otherCasesLost,10);
});
test('site packet is scoped to one site and contains no inventory or credentials',()=>{
 resetBoard();const p=exampleSitePacket();applySitePacket(json(p));
 const exported=sitePacket(getBoard(),'SITE-A');
 assert.deepEqual(Object.keys(exported),['schema','siteId','siteCapacity','lines']);
 assert.equal(exported.lines.length,2);assert.ok(!json(exported).includes('L-104'));
 assert.ok(!json(exported).includes('Intake record'));assert.ok(!json(exported).includes('evidence'));
 assert.deepEqual(parseSitePacket(json(exported)),exported);
 assert.throws(()=>sitePacket(getBoard(),'MISSING'),/Unknown/);
});

test('rejects extra data, missing capacity, duplicate IDs and cross-site collisions without mutation',()=>{
 resetBoard();const original=JSON.stringify(getBoard());
 const extra=exampleSitePacket();extra.inventory=[];assert.throws(()=>parseSitePacket(json(extra)),/Unexpected/);
 const secret=exampleSitePacket();secret.lines[0].token='unused';assert.throws(()=>parseSitePacket(json(secret)),/Unexpected/);
 const missing=exampleSitePacket();delete missing.siteCapacity;assert.throws(()=>parseSitePacket(json(missing)),/together/);
 const dup=exampleSitePacket();dup.lines[1].id=dup.lines[0].id;assert.throws(()=>parseSitePacket(json(dup)),/unique/);
 const collision=exampleSitePacket();collision.lines[0].id='R-01';assert.throws(()=>applySitePacket(json(collision)),/another site/);
 assert.equal(JSON.stringify(getBoard()),original);
});

test('preview is non-mutating and replacement explicitly identifies removed and changed lines',()=>{
 resetBoard();const p=exampleSitePacket();applySitePacket(json(p));
 const before=JSON.stringify(getBoard());p.siteCapacity=8;p.lines[0].cases=6;p.lines.pop();
 const preview=previewSitePacket(getBoard(),json(p));
 assert.deepEqual(preview.changes,[{id:'A-RICE',status:'Changed'},{id:'A-BEANS',status:'Removed'}]);
 assert.equal(JSON.stringify(getBoard()),before);
 applySitePacket(json(p));assert.equal(getBoard().needs.filter(n=>n.siteId==='SITE-A').length,1);
 assert.equal(getBoard().needs.find(n=>n.id==='A-RICE').siteCapacity,8);
});

test('demo conversion resets review and disables network while local edits retain reviews',()=>{
 resetBoard();const p=exampleSitePacket();const preview=previewSitePacket(getBoard(),json(p));
 assert.equal(preview.afterAllocated,0);applySitePacket(json(p));
 assert.ok(getBoard().localOnly);assert.ok(getBoard().lots.every(l=>l.evidence==='pending'));
 assert.throws(()=>getPublicBoard(),/unavailable/);
 loadLocalScenario(scenarioTemplate());setEvidence('LOT-01','verified',reviewFixture());
 applySitePacket(json(p));assert.equal(getBoard().lots[0].evidence,'verified');
 assert.equal(getBoard().localOnly,true);assert.throws(()=>getPublicBoard(),/unavailable/);
 resetBoard();
});

test('scenario limits and all replacement fields are validated before apply',()=>{
 resetBoard();const p=exampleSitePacket();p.lines[0].avoid=['unrecognized'];
 assert.throws(()=>applySitePacket(json(p)),/allergens/);
 const tooMany=exampleSitePacket();tooMany.lines=Array.from({length:8},(_,i)=>({...tooMany.lines[0],id:'X-'+i}));
 assert.throws(()=>applySitePacket(json(tooMany)),/1 to 8/);
 assert.equal(getBoard().localOnly,undefined);
});

test('preview exposes displacement even when total cases stay the same',()=>{
 const board=parseScenario(scenarioTemplate());board.localOnly=true;
 board.lots[0].cases=10;board.lots[0].itemCode='rice';board.lots[0].evidence='verified';board.needs[0].cases=10;board.needs[0].priority=1;
 board.result=plan(board.lots,board.needs,board.day);
 const packet=exampleSitePacket();packet.siteCapacity=10;packet.lines=packet.lines.slice(0,1);
 const original=json(board),p=previewSitePacket(board,json(packet));
 assert.equal(p.beforeAllocated,10);assert.equal(p.comparisonAllocated,10);assert.equal(p.afterAllocated,10);
 assert.equal(p.otherCasesLost,10);
 assert.deepEqual(p.allocationChanges.map(r=>[r.id,r.before,r.after,r.incomingSite]),[['SITE-01',10,0,false],['A-RICE',0,10,true]]);
 assert.equal(json(board),original);
});

test('demo reset is separate from the request comparison',()=>{
 const board=parseScenario(scenarioTemplate());board.localOnly=false;board.lots[0].itemCode='rice';board.lots[0].evidence='verified';
 board.result=plan(board.lots,board.needs,board.day);
 const packet=exampleSitePacket();packet.lines=packet.lines.slice(0,1);
 const p=previewSitePacket(board,json(packet));
 assert.equal(p.afterAllocated,0);assert.equal(p.comparisonAllocated,20);
 assert.equal(p.otherCasesLost,5);assert.ok(p.allocationChanges.some(r=>r.id==='SITE-01'&&r.before===15&&r.after===10));
 assert.ok(p.allocationChanges.some(r=>r.incomingSite&&r.after===10));
});
