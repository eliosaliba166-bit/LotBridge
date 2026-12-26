import test from "node:test";
import assert from "node:assert/strict";
import {ALLERGENS,crossContactNotice} from "../allergens.js";
import {reasons} from "../planner.js";
import {verifyPair} from "../assessment.js";
import {parseScenario,scenarioTemplate} from "../scenario.js";
import {validatePeerProfile} from "../state.js";
const day="2027-01-08";
const lot={id:"L",category:"Grains",evidence:"verified",packaging:"intact",recall:"clear",expires:"2027-03-01",allergens:[],crossContact:"documented",crossContactAllergens:[]};
const need={id:"R-01",name:"Receiver",category:"Any",cases:10,transit:0,minDays:0,priority:2,avoid:[],closedWeekdays:[]};

test("handoff notices distinguish unknown, recorded possibilities and an empty record",()=>{
 assert.match(crossContactNotice({...lot,crossContact:'unknown'}),/unknown.*lead review/);
 assert.match(crossContactNotice({...lot,evidence:'pending'}),/unknown/);
 assert.match(crossContactNotice({...lot,crossContactAllergens:['unrecognized']}),/unknown/);
 assert.match(crossContactNotice({...lot,crossContactAllergens:['sesame']}),/possibilities: sesame.*lead review/);
 assert.match(crossContactNotice(lot),/No cross-contact allergens listed in the record.*lead review/);
 // A receiver with no recorded exclusions can still receive a draft proposal.
 assert.deepEqual(reasons({...lot,crossContact:'unknown'},need,day),[]);
});
test("every supported allergen blocks declared and cross-contact matches",()=>{
 for(const allergen of ALLERGENS){
  const n={...need,avoid:[allergen]};
  for(const [l,issue] of [[{...lot,allergens:[allergen]},"Excluded allergen"],[{...lot,crossContactAllergens:[allergen]},"Excluded cross-contact allergen"]]){
   assert.ok(reasons(l,n,day).includes(issue));
   assert.deepEqual(verifyPair(l,n,day),reasons(l,n,day));
  }
  const d=JSON.parse(scenarioTemplate());d.lots[0].allergens=[allergen];d.needs[0].avoid=[allergen];
  assert.deepEqual(parseScenario(JSON.stringify(d)).lots[0].allergens,[allergen]);
  assert.deepEqual(validatePeerProfile(n).avoid,[allergen]);
 }
});
test("wheat and gluten overlap conservatively in either direction",()=>{
 for(const [a,b] of [["wheat","gluten"],["gluten","wheat"]]){
  for(const l of [{...lot,allergens:[a]},{...lot,crossContactAllergens:[a]}]){
   const n={...need,avoid:[b]};
   assert.ok(reasons(l,n,day).length);
   assert.deepEqual(verifyPair(l,n,day),reasons(l,n,day));
  }
 }
});
test("unknown declarations fail closed in both checks",()=>{
 for(const l of [{...lot,allergens:["unrecognized"]},{...lot,crossContactAllergens:["unrecognized"]}]){
  const n={...need,avoid:["sesame"]};
  assert.ok(reasons(l,n,day).length);
  assert.deepEqual(verifyPair(l,n,day),reasons(l,n,day));
 }
});
