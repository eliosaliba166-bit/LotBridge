import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import path from "node:path";
import {mean} from "./audit.mjs";

const criteria = ["technology","design","impact","idea"];
const identifier = /^[A-Za-z0-9_-]{1,40}$/;
const validId = value => typeof value === "string" && identifier.test(value);
const average = values => values.length ? values.reduce((a,b)=>a+b,0)/values.length : null;

// Each record is one independent, pseudonymous review of one blinded case.
// No missing rating is converted into a zero or a pass.
export function calibrate(input){
 if(!input || input.version!==1 || JSON.stringify(input.criteria)!==JSON.stringify(criteria)
    || !Array.isArray(input.ratings) || input.ratings.length>10000) throw Error("Invalid calibration format");
 const cases=new Map(), reviewers=new Set();
 for(const row of input.ratings){
  if(!row || !validId(row.caseId) || !validId(row.reviewerId)
     || !["pass","fail","unverified"].includes(row.gate)) throw Error("Invalid review identifiers or gate");
  if(row.scores!==null && (!Array.isArray(row.scores) || row.scores.length!==4
     || row.scores.some(x=>!Number.isFinite(x)||x<0||x>10))) throw Error("Scores must be four numbers from 0 to 10 or null");
  if(row.scores!==null && (!Array.isArray(row.evidence) || row.evidence.length!==4
     || row.evidence.some(x=>!validId(x)))) throw Error("Four anonymous evidence reference IDs required for scored reviews");
  const reviews=cases.get(row.caseId)??new Map();
  if(reviews.has(row.reviewerId)) throw Error("Duplicate review for case and reviewer");
  reviews.set(row.reviewerId,row);
  cases.set(row.caseId,reviews);
  reviewers.add(row.reviewerId);
 }
 if(cases.size>200 || reviewers.size>12)throw Error("Calibration supports up to 200 cases and 12 reviewers");
 const ids=[...reviewers].sort(), pairs=[];
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  const a=ids[i],b=ids[j],shared=[],scored=[];
  for(const [caseId,reviews] of cases){
   const first=reviews.get(a),second=reviews.get(b);
   if(!first||!second)continue;
   shared.push([first,second]);
   if(first.scores!==null&&second.scores!==null)scored.push({caseId,first,second});
  }
  if(!shared.length)continue;
  let agree=0,disagree=0,ties=0;
  const passing=scored.filter(({first,second})=>first.gate==="pass"&&second.gate==="pass");
  for(let x=0;x<passing.length;x++)for(let y=x+1;y<passing.length;y++){
   const p=passing[x],q=passing[y];
   const left=Math.sign(mean(p.first.scores)-mean(q.first.scores));
   const right=Math.sign(mean(p.second.scores)-mean(q.second.scores));
   if(!left||!right)ties++;else if(left===right)agree++;else disagree++;
  }
  pairs.push({reviewers:[a,b],sharedCases:shared.length,scoredCases:scored.length,
   gateAgreements:shared.filter(([x,y])=>x.gate===y.gate).length,
   gateDisagreements:shared.filter(([x,y])=>x.gate!==y.gate).length,
   meanAbsoluteScoreDifference:average(scored.map(({first,second})=>Math.abs(mean(first.scores)-mean(second.scores)))),
   criteria:criteria.map((criterion,k)=>({criterion,
    meanAbsoluteDifference:average(scored.map(({first,second})=>Math.abs(first.scores[k]-second.scores[k]))),
    meanSignedDifference:average(scored.map(({first,second})=>first.scores[k]-second.scores[k]))})),
   jointlyPassingScoredCases:passing.length,rankingPairs:{agree,disagree,ties}
  });
 }
 return {cases:cases.size,reviewers:ids.length,reviews:input.ratings.length,pairs,
  interpretation:"Descriptive agreement only. Small samples, shared evidence and reviewer independence limit inference. Gate failures and unverified gates do not establish eligibility."};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  if(!process.argv[2])throw Error("Usage: node judging/calibrate.mjs anonymous-ratings.json");
  console.log(JSON.stringify(calibrate(JSON.parse(readFileSync(process.argv[2],"utf8"))),null,2));
 }catch(error){console.error(error.message);process.exitCode=1;}
}
