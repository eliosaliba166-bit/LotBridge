import test from "node:test";
import assert from "node:assert/strict";
import {makeAttempt} from "../pilot-data.js";
const fields={consent:true,task:"held-lot",experience:"first",device:"desktop",outcome:"completed",coaching:"none"};
test("pilot records only validated anonymous fields",()=>{
 const r=makeAttempt({...fields,name:"discarded"},1234);
 assert.equal(r.elapsedMs,1234);assert.equal("name" in r,false);
 assert.throws(()=>makeAttempt({...fields,consent:false},1234));
 assert.throws(()=>makeAttempt(fields,null));
 assert.throws(()=>makeAttempt({...fields,outcome:"invented"},1234));
});

