import test from "node:test";
import assert from "node:assert/strict";
import {getBoard,resetBoard,previewPeerProfile,applyPeerProfile} from "../state.js";
test("peer review exposes relaxed restrictions without changing the draft",()=>{
 resetBoard();
 const before=getBoard(),current=before.needs.find(n=>n.id==="R-03");
 const incoming={...current,avoid:[],closedWeekdays:[],acceptedItems:["rice"]};
 const p=previewPeerProfile(incoming);
 assert.deepEqual(getBoard(),before);
 assert.ok(p.changes.some(c=>c.field==="avoid"&&c.before.includes("gluten")&&c.after==="[]"));
 assert.ok(p.changes.some(c=>c.field==="acceptedItems"&&c.before==="Not recorded"));
 // This profile has an item constraint and the lots have no item codes.
 assert.equal(p.newlyEligible.length,0);
 assert.ok(p.noLongerEligible.length>0);
 const relaxed=previewPeerProfile({...current,avoid:[],closedWeekdays:[]});
 assert.ok(relaxed.newlyEligible.includes("L-104"));
 applyPeerProfile(incoming,"test");
 assert.deepEqual(getBoard().needs.find(n=>n.id===current.id).acceptedItems,["rice"]);
 assert.deepEqual(getBoard().peerImports[current.id].review.changes,p.changes);
 resetBoard();
});
test("invalid peer profiles cannot be previewed or applied",()=>{
 const before=getBoard(),n=before.needs[0];
 assert.throws(()=>previewPeerProfile({...n,name:"  "}));
 assert.throws(()=>applyPeerProfile({...n,acceptedItems:["bad code"]},"test"));
 assert.deepEqual(getBoard(),before);
});

test("peer profiles with unrecognized constraints fail closed",()=>{
 const before=getBoard(),n=before.needs[0];
 for(const extra of [{siteCapacity:2},{requestWindow:{confirmedOn:"2027-01-01",reviewBy:"2027-01-09"}},
  {requiredTemperatureC:4},{allergenPolicy:"no cross-contact"}]){
  assert.throws(()=>previewPeerProfile({...n,...extra}),/Invalid receiver profile/);
  assert.throws(()=>applyPeerProfile({...n,...extra},"test"),/Invalid receiver profile/);
 }
 assert.deepEqual(getBoard(),before);
});
