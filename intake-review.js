// A local attestation records what a responsible lead reports checking.
// It does not verify credentials, source records, or food safety.
export const REVIEW_PROTOCOL="lotbridge-intake/1";
export const REVIEW_CHECKS=["labels","handling","recall","crossContact"];
export function validReview(record){
 if(!record||record.protocol!==REVIEW_PROTOCOL||record.role!=="food-safety lead"||
    typeof record.reference!=="string"||!/^[A-Za-z0-9][A-Za-z0-9_-]{1,47}$/.test(record.reference)||
    typeof record.date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(record.date))return false;
 const ms=Date.parse(record.date+"T00:00:00.000Z");
 return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===record.date&&
  REVIEW_CHECKS.every(key=>record.checks?.[key]===true);
}
// A completed review cannot be used to justify an earlier planning decision.
export function reviewDateIssue(record, planningDate){
 if(!validReview(record))return 'Missing or invalid intake review';
 if(typeof planningDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(planningDate))return 'Invalid planning date';
 return record.date>planningDate?'Intake review after planning date':null;
}
