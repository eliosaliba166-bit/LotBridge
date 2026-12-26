import {reasons} from "./planner.js";
import {REVIEW_PROTOCOL} from "./intake-review.js";
export function makeAudit(board){
 return {
  schema:"lotbridge-draft/2",scenario:board.localOnly?"Local user-provided scenario":"Synthetic shelf-stable inventory",
  policy:board.policy==="coverage"?"lotbridge-policy/2-coverage":"lotbridge-policy/1",planningDate:board.day,compatibilityRules:"lotbridge-compatibility/6",
  ...(board.localOnly?{reviewProtocol:REVIEW_PROTOCOL}:{}),
  sources:board.lots.map(l=>({id:l.id,record:l.source,evidence:l.evidence})),
  receiverProfiles:board.needs,peerImports:board.peerImports,capacityOverrides:board.capacityOverrides||[],
  inventory:board.lots,allocations:board.result.allocations,
  unfilled:board.result.unfilled,
  checks:board.lots.flatMap(l=>board.needs.map(n=>({lot:l.id,receiver:n.id,blocks:reasons(l,n,board.day)}))),
  limitations:[board.localOnly?"User-provided records and local review are unverified":"Synthetic records","Cross-contact declarations are unverified; unknown information blocks receivers with recorded exclusions. Qualified food-safety review is required before release.","Best-before is a quality date","No shipment or food safety certification","Digest does not authenticate the source"]
 };
}
export async function digestAudit(audit){
 const bytes=new TextEncoder().encode(JSON.stringify(audit));
 const digest=await globalThis.crypto.subtle.digest("SHA-256",bytes);
 return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
}

