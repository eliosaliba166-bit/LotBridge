import test from "node:test";
import assert from "node:assert/strict";
import {reasons,nextCompatibleDay} from "../planner.js";
import {verifyPair} from "../assessment.js";
import {parseScenario,serializeScenario,scenarioTemplate} from "../scenario.js";
import {loadLocalScenario,resetBoard,validatePeerProfile} from "../state.js";
import {makeAudit} from "../audit.js";
import {checkAudit} from "../audit-check.js";
import {scheduleText} from "../schedule.js";
const day="2027-01-08";
const lot={id:"L",category:"Grains",cases:20,evidence:"verified",packaging:"intact",recall:"clear",allergens:[],crossContact:"documented",crossContactAllergens:[],expires:"2027-04-01"};
const need={id:"R-01",name:"Site",category:"Any",cases:10,transit:1,minDays:0,priority:2,avoid:[],closedWeekdays:[],arrivalMinute:600,receivingWindows:[{day:6,start:540,end:660},{day:1,start:540,end:660}]};
test("arrival windows use transit day and exclusive end boundaries",()=>{
 for(const [minute,blocked] of [[539,true],[540,false],[659,false],[660,true],[null,true]]){
  const n={...need,arrivalMinute:minute};
  assert.equal(reasons(lot,n,day).length>0,blocked);
  assert.deepEqual(verifyPair(lot,n,day),reasons(lot,n,day));
 }
 assert.deepEqual(reasons(lot,need,day),[]);
 assert.equal(nextCompatibleDay(lot,need,"2027-01-09"),"2027-01-10");
 assert.equal(nextCompatibleDay(lot,{...need,arrivalMinute:null},day),null);
 assert.ok(reasons(lot,{...need,receivingWindows:[]},day).includes("Outside receiving hours"));
 assert.ok(reasons(lot,{...need,closedWeekdays:[6]},day).includes("Receiver closed on arrival"));
});
test("invalid windows fail import and peer validation",()=>{
 for(const windows of [[{day:7,start:1,end:2}],[{day:0,start:700,end:600}],[{day:1,start:-1,end:20}],[{day:1,start:0,end:1441}],null]){
  const n={...need,receivingWindows:windows},d=JSON.parse(scenarioTemplate());d.needs[0]={...d.needs[0],...n};
  assert.throws(()=>parseScenario(JSON.stringify(d)));assert.throws(()=>validatePeerProfile(n));
  assert.ok(reasons(lot,n,day).includes("Receiving schedule invalid"));
  assert.deepEqual(verifyPair(lot,n,day),reasons(lot,n,day));
 }
});
test("windows survive local export and audit verification",()=>{
 const d=JSON.parse(scenarioTemplate());d.needs[0]={...d.needs[0],...need};
 const b=loadLocalScenario(JSON.stringify(d));
 const saved=parseScenario(serializeScenario(b));
 assert.deepEqual(saved.needs[0].receivingWindows,need.receivingWindows);
 assert.equal(saved.needs[0].arrivalMinute,600);
 assert.ok(scheduleText(saved.needs[0]).includes("Sat 09:00–11:00"));
 const audit=makeAudit(b);assert.equal(checkAudit(audit).passed,true);
 audit.receiverProfiles[0].arrivalMinute=660;
 assert.equal(checkAudit(audit).passed,false);
 resetBoard();
});
