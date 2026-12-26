import test from 'node:test';
import assert from 'node:assert/strict';
import {validRequestWindow,requestWindowIssue} from '../request-window.js';
import {parseScenario,serializeScenario,scenarioTemplate} from '../scenario.js';
import {reasons,plan} from '../planner.js';
import {verifyPair,assessProposal} from '../assessment.js';
import {makeAudit,digestAudit} from '../audit.js';
import {checkAudit} from '../audit-check.js';
import {exampleSitePacket} from '../site-exchange.js';
import {resetBoard,getBoard,applySitePacket,loadLocalScenario,setEvidence,previewRequestWindow,setRequestWindow,checkPair} from '../state.js';
import {reviewFixture} from './review-fixture.mjs';
import {spreadsheetScenario,spreadsheetExample} from '../spreadsheet.js';

const window={confirmedOn:'2027-01-08',reviewBy:'2027-01-10'};
test('legacy local requests are held until explicitly reviewed and previews do not mutate',()=>{
 const input=JSON.parse(scenarioTemplate());delete input.needs[0].requestWindow;
 loadLocalScenario(JSON.stringify(input));setEvidence('LOT-01','verified',reviewFixture());
 const before=getBoard();assert.equal(before.result.allocated,0);assert.equal(before.needs[0].requestWindow,null);
 assert.ok(checkPair('LOT-01','SITE-01').reasons.includes('Receiver request not confirmed'));
 assert.ok(verifyPair(before.lots[0],before.needs[0],before.day).includes('Receiver request not confirmed'));
 assert.ok(checkAudit(makeAudit(before)).passed);
 assert.throws(()=>previewRequestWindow('SITE-01',{confirmedOn:'2027-02-30',reviewBy:'2027-03-01'}));
 const p=previewRequestWindow('SITE-01',window);assert.equal(p.before,0);assert.equal(p.after,15);
 assert.deepEqual(getBoard(),before);
 setRequestWindow('SITE-01',window);assert.equal(getBoard().result.allocated,15);
 assert.deepEqual(parseScenario(serializeScenario(getBoard())).needs[0].requestWindow,window);
 assert.ok(checkAudit(makeAudit(getBoard())).passed);
 setRequestWindow('SITE-01',{confirmedOn:'2027-01-01',reviewBy:'2027-01-08'});
 assert.equal(getBoard().result.allocated,0);assert.ok(checkPair('LOT-01','SITE-01').reasons.includes('Receiver request review expired'));
 resetBoard();assert.throws(()=>setRequestWindow('SITE-01',window),/local records/);
});
test('review dates cover arrival inclusively and reject invalid dates',()=>{
 assert.ok(validRequestWindow(window));
 for(const w of [{...window,reviewBy:'2027-02-30'},{...window,confirmedOn:'2027-01-11'},{...window,extra:true},null])assert.equal(validRequestWindow(w),false);
 assert.equal(requestWindowIssue(window,'2027-01-08',2),null);
 assert.equal(requestWindowIssue(window,'2027-01-08',3),'Receiver request review expired');
 assert.equal(requestWindowIssue(window,'2027-01-07',1),'Receiver request not yet confirmed');
 assert.equal(requestWindowIssue(undefined,'2027-01-08',1),null);
});
test('expired requests are blocked by planner, independent checker and exported audit',async()=>{
 const board=parseScenario(scenarioTemplate());board.localOnly=true;board.lots[0].evidence='verified';
 board.needs[0].requestWindow=window;board.needs[0].transit=3;
 const l=board.lots[0],n=board.needs[0];
 assert.ok(reasons(l,n,board.day).includes('Receiver request review expired'));
 assert.ok(verifyPair(l,n,board.day).includes('Receiver request review expired'));
 assert.equal(plan(board.lots,board.needs,board.day).allocated,0);
 const round=parseScenario(serializeScenario(board));assert.deepEqual(round.needs[0].requestWindow,window);
 // Use a synthetic audit without local intake attestations for this check.
 board.localOnly=false;board.result=plan(board.lots,board.needs,board.day);
 const audit=makeAudit(board);assert.ok(checkAudit(audit).passed);
 const downgraded=structuredClone(audit);downgraded.compatibilityRules='lotbridge-compatibility/5';assert.equal(checkAudit(downgraded).passed,false);
 audit.allocations=[{lot:l.id,need:n.id,cases:1}];audit.unfilled[0].cases--;
 assert.equal(checkAudit(audit).passed,false);
 assert.equal(assessProposal({...board,result:{...board.result,allocations:audit.allocations,allocated:1}}).passed,false);
 assert.equal((await digestAudit(audit)).length,64);
});
test('site imports require a current window and leave the board unchanged on failure',()=>{
 resetBoard();const before=JSON.stringify(getBoard()),p=exampleSitePacket();delete p.lines[0].requestWindow;
 assert.throws(()=>applySitePacket(JSON.stringify(p)),/review window/);assert.equal(JSON.stringify(getBoard()),before);
 p.lines[0].requestWindow={confirmedOn:'2026-12-01',reviewBy:'2027-01-08'};
 assert.throws(()=>applySitePacket(JSON.stringify(p)),/expired/);assert.equal(JSON.stringify(getBoard()),before);
 p.lines[0].requestWindow=window;applySitePacket(JSON.stringify(p));assert.deepEqual(getBoard().needs.find(n=>n.id==='A-RICE').requestWindow,window);resetBoard();
});
test('spreadsheet review dates round trip and incomplete dates are rejected',()=>{
 const ex=spreadsheetExample(),table=ex.needs.replaceAll('2027-01-15','2027-01-12');
 const parsed=parseScenario(spreadsheetScenario(ex.day,ex.lots,table));
 assert.deepEqual(parsed.needs[0].requestWindow,{confirmedOn:'2027-01-08',reviewBy:'2027-01-12'});
 assert.throws(()=>spreadsheetScenario(ex.day,ex.lots,table.replace('2027-01-12','')),/both request review dates/);
});
