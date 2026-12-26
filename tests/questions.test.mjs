import test from "node:test";
import assert from "node:assert/strict";
import {answerQuestion} from "../questions.js";
import {getBoard,resetBoard,setEvidence,loadLocalScenario} from "../state.js";
import {scenarioTemplate} from "../scenario.js";
import {registerActions} from "../site-actions.js";
test("questions ground pair, record, total and policy answers in current state",()=>{
 resetBoard();const b=getBoard();
 const pair=answerQuestion(b,"Why can L-107 not go to R-03?");
 assert.equal(pair.status,"answered");assert.match(pair.answer,/Intake evidence pending/);
 assert.deepEqual(pair.sources.map(x=>x.id),["L-107","R-03",b.day]);
 assert.match(answerQuestion(b,"How many cases remain unfilled?").answer,/104 of 114/);
 assert.match(answerQuestion(b,"Compare coverage and priority policies").answer,/Priority proposes/);
 assert.match(answerQuestion(b,"What is the status of L-107?").answer,/pending/);
 assert.match(answerQuestion(b,"How much demand does R-03 have?").answer,/44 requested/);
 setEvidence("L-107","verified");
 assert.match(answerQuestion(getBoard(),"Why can L-107 not go to R-03?").answer,/passes the recorded checks/);
 assert.match(answerQuestion(getBoard(),"How many cases remain unfilled?").answer,/114 of 114/);
 resetBoard();
});
test("questions refuse actions and clarify ambiguous or oversized requests",()=>{
 const b=getBoard();
 for(const q of ["","x".repeat(501),"Why L-104 L-107 R-03?","What is the weather?","What is the weather for L-107?","What is 2+2 for R-03?"])
  assert.equal(answerQuestion(b,q).status,"clarify");
 assert.equal(answerQuestion(b,"Ship L-107 to R-03").status,"unsupported");
 const actions=[];registerActions({register:a=>actions.push(a)});
 loadLocalScenario(scenarioTemplate());
 assert.throws(()=>actions.find(a=>a.name==="answer_question").execute({question:"How many cases remain unfilled?"}),/Local scenarios/);
 resetBoard();
});
test('coverage ranking handles ties, zero demand and the current proposal',()=>{
 const b={lots:[],needs:[{id:'A',name:'North site',cases:10},{id:'B',name:'South site',cases:20},{id:'C',name:'West site',cases:0},{id:'D',name:'East site',cases:10}],
  result:{allocations:[{need:'A',cases:5},{need:'B',cases:10},{need:'D',cases:2}]}};
 const high=answerQuestion(b,'Which receiver has the highest coverage?');
 assert.equal(high.status,'answered');assert.match(high.answer,/North site.*South site/);assert.doesNotMatch(high.answer,/West site|East site/);
 assert.match(answerQuestion(b,'Which receiver has the lowest coverage?').answer,/East site/);
 assert.match(answerQuestion({...b,needs:[]},'Which receiver has the highest coverage?').answer,/undefined/);
});

test('closure answers describe planned arrival independently of allocation coverage',()=>{
 resetBoard();const b=getBoard(),n=b.needs.find(x=>x.id==='R-03');
 b.day='2027-01-09';n.transit=1;
 const closed=answerQuestion(b,'Is R-03 closed on arrival?');
 assert.equal(closed.status,'answered');assert.match(closed.answer,/Sunday.*recorded as closed/);
 assert.equal(answerQuestion(b,'Is R-03 closed today?').status,'clarify');
 n.closedWeekdays=[];
 assert.match(answerQuestion(b,'Is R-03 open on arrival?').answer,/hours are not recorded/);
 n.receivingWindows=[{day:0,start:540,end:600}];n.arrivalMinute=600;
 assert.match(answerQuestion(b,'Is R-03 open on arrival?').answer,/outside the recorded receiving windows/);
 n.arrivalMinute=540;
 assert.match(answerQuestion(b,'Is R-03 open on arrival?').answer,/within a recorded receiving window/);
 n.arrivalMinute=null;
 assert.match(answerQuestion(b,'Is R-03 open on arrival?').answer,/arrival time is not recorded/);
 n.receivingWindows=[];
 assert.match(answerQuestion(b,'Is R-03 open on arrival?').answer,/no receiving window/);
});

test('held-lot and unfilled-receiver explanations name recorded blockers and competing use',()=>{
 resetBoard();const b=getBoard();
 assert.match(answerQuestion(b,'Why is L-107 held?').answer,/intake evidence is pending/);
 const lot=b.lots.find(l=>l.id==='L-107');lot.packaging='damaged';lot.recall='unknown';
 assert.match(answerQuestion(b,'Why is L-107 held?').answer,/packaging is damaged.*recall status is unknown/);
 const gap=answerQuestion(b,'Why is R-03 unfilled?');
 assert.equal(gap.status,'answered');assert.match(gap.answer,/unfilled cases/);
});
