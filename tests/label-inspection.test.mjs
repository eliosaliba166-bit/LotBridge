import test from "node:test";
import assert from "node:assert/strict";
import {inspectLabel,exampleLabel} from "../label-inspection.js";

test("historical catalogue example maps peanut traces without approving a lot",()=>{
 const r=inspectLabel(exampleLabel);
 assert.equal(r.code,"737628064502");
 assert.deepEqual(r.traces.mapped,["peanuts"]);
 assert.deepEqual(r.traces.unmapped,[]);
 assert.equal(r.declared.known,false);
 assert.equal(r.requiresManualReview,true);
 assert.equal(r.allocations,undefined);
});
test("label inspection keeps missing, empty and unsupported tags distinct",()=>{
 const r=inspectLabel(JSON.stringify({code:"12345678",allergens_tags:["en:milk","en:soybeans","en:fish","en:celery"],traces_tags:[]}));
 assert.deepEqual(r.declared.mapped,["milk","soy","fish"]);
 assert.deepEqual(r.declared.unmapped,["en:celery"]);
 assert.equal(r.traces.known,false);
 assert.throws(()=>inspectLabel("{"));assert.throws(()=>inspectLabel('{"code":"bad"}'));
 assert.throws(()=>inspectLabel("x".repeat(100001)));
});
