// Read-only inspection of a pinned public snapshot. Never converts hints into
// quantities, availability, safety declarations or allocations.
export function inspectDemand(snapshot,index){
 if(snapshot?.source!=="Give Food"||!Array.isArray(snapshot.records)||!Number.isInteger(index)||index<0||index>=snapshot.records.length)throw Error("Invalid demand record");
 const r=snapshot.records[index];
 if(!r||typeof r.name!=="string"||typeof r.found!=="string"||typeof r.needs!=="string"||typeof r.excess!=="string")throw Error("Invalid demand record");
 const url=new URL(r.source);
 if(url.protocol!=="https:"||url.hostname!=="www.givefood.org.uk"||!/^\/needs\/at\/[a-z0-9-]+\/$/.test(url.pathname))throw Error("Invalid source link");
 return {name:r.name,found:r.found,source:url.href,needs:r.needs,excess:r.excess};
}
export function demandReviewSummary(snapshot){
 const records=snapshot.records.map((_,i)=>inspectDemand(snapshot,i));
 return {records:records.length,withExcessText:records.filter(r=>r.excess.length>0).length,
  withExplicitCaveat:records.filter(r=>/\b(no|not|contact|only|please|avoid)\b/i.test(r.needs)).length};
}

// Match archived records by the stable source URL. Missing from a rolling
// snapshot means unknown, and never means the request was withdrawn.
export function compareDemandHistory(snapshot,history,index){
 const current=inspectDemand(snapshot,index),record=snapshot.records[index];
 if(history?.source!=='Give Food'||history.currentCommit!==snapshot.commit||
    !/^[a-f0-9]{40}$/.test(history.previousCommit)||!Array.isArray(history.records))throw Error('Invalid demand history.');
 const matches=history.records.filter(r=>r.currentId===record.id);
 if(matches.length!==1)throw Error('Missing or duplicate history mapping.');
 const match=matches[0],slug=new URL(current.source).pathname.split('/')[3];
 if(match.slug!==slug)throw Error('History source does not match.');
 if(match.previous===null)return {status:'unavailable',current};
 const previous=inspectDemand({source:'Give Food',records:[match.previous]},0);
 if(previous.source!==current.source)throw Error('History source does not match.');
 const needsChanged=previous.needs!==current.needs,excessChanged=previous.excess!==current.excess;
 return {status:needsChanged||excessChanged?'changed':'same',needsChanged,excessChanged,previous,current};
}
