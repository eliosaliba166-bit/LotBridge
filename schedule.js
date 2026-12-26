// Local wall-clock minutes. A window ends exclusively.
export function validSchedule(n){
 if(n.arrivalMinute!==undefined&&n.arrivalMinute!==null&&
    (!Number.isInteger(n.arrivalMinute)||n.arrivalMinute<0||n.arrivalMinute>=1440))return false;
 if(n.receivingWindows===undefined)return true;
 return Array.isArray(n.receivingWindows)&&n.receivingWindows.length<=28&&n.receivingWindows.every(w=>
  w&&typeof w==="object"&&!Array.isArray(w)&&Object.keys(w).every(k=>["day","start","end"].includes(k))&&
  Number.isInteger(w.day)&&w.day>=0&&w.day<=6&&Number.isInteger(w.start)&&w.start>=0&&
  Number.isInteger(w.end)&&w.end<=1440&&w.start<w.end);
}
export function clockText(minute){
 if(minute===1440)return "24:00";
 return Number.isInteger(minute)&&minute>=0&&minute<1440
  ?String(Math.floor(minute/60)).padStart(2,"0")+":"+String(minute%60).padStart(2,"0"):"Not recorded";
}
export function scheduleText(n){
 if(n.receivingWindows===undefined)return "";
 const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
 const windows=n.receivingWindows.map(w=>days[w.day]+" "+clockText(w.start)+"–"+clockText(w.end)).join(", ");
 return "Planned local arrival "+clockText(n.arrivalMinute)+" · Receiving windows "+(windows||"None recorded");
}
