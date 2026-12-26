const date=s=>{
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return NaN;
 const n=Date.parse(s+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s?n:NaN;
};
export function validRequestWindow(w){
 return !!w&&typeof w==='object'&&!Array.isArray(w)&&Object.keys(w).every(k=>['confirmedOn','reviewBy'].includes(k))&&
  Number.isFinite(date(w.confirmedOn))&&date(w.confirmedOn)<=date(w.reviewBy);
}
// The review window must cover the arrival date. Dates are UTC calendar dates.
export function requestWindowIssue(w,day,transit){
 if(w===undefined)return null;
 if(w===null)return 'Receiver request not confirmed';
 if(!validRequestWindow(w)||!Number.isFinite(date(day))||!Number.isSafeInteger(transit)||transit<0)return 'Receiver request review invalid';
 if(date(day)<date(w.confirmedOn))return 'Receiver request not yet confirmed';
 if(date(day)+transit*86400000>date(w.reviewBy))return 'Receiver request review expired';
 return null;
}
