import {parseScenario,SCENARIO_SCHEMA} from "./scenario.js";

const LOT=["id","name","category","cases","expires","source","allergens","packaging","recall","crossContact","crossContactAllergens"];
const NEED=["id","name","category","cases","minDays","transit","avoid","closedWeekdays","priority"];

// Accept CSV or tab-separated cells pasted from a spreadsheet. Quoted fields
// may contain separators, newlines and doubled quotes. No formulas are run.
export function readTable(input,required,optional=[]){
 if(typeof input!=="string"||!input.trim()||input.length>100000)throw Error("Provide a table under 100,000 characters.");
 const text=input.replace(/^\uFEFF/,""),first=text.split(/\r?\n/,1)[0],sep=first.includes("\t")?"\t":",";
 const rows=[];let row=[],cell="",quoted=false,closed=false;
 const push=()=>{row.push(cell);cell="";closed=false;};
 const finish=()=>{push();rows.push(row);row=[];};
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){
   if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}
   else cell+=c;
  }else if(c===sep){push();}
  else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;finish();}
  else if(c==='"'&&!cell&&!closed)quoted=true;
  else if(closed||c==='"')throw Error("Unexpected quote or text after a quoted cell.");
  else cell+=c;
 }
 if(quoted)throw Error("A quoted cell is not closed.");
 if(cell||row.length||closed)finish();
 while(rows.length&&rows.at(-1).every(v=>!v.trim()))rows.pop();
 if(rows.length<2)throw Error("Include a header and at least one data row.");
 const header=rows.shift().map(v=>v.trim());
 if(new Set(header).size!==header.length||header.some(v=>![...required,...optional].includes(v))||required.some(v=>!header.includes(v)))
  throw Error("Use the template headers exactly once. Required columns are missing or unknown columns are present.");
 return rows.map((values,i)=>{
  if(values.length!==header.length)throw Error("Row "+(i+2)+" has the wrong number of cells.");
  return Object.fromEntries(header.map((key,j)=>[key,values[j].trim()]));
 });
}
function integer(value,label){
 if(!/^\d+$/.test(value)||!Number.isSafeInteger(Number(value)))throw Error(label+" must be a whole number.");
 return Number(value);
}
function list(value,empty,label){
 if(value===empty)return [];
 if(!value)throw Error(label+" needs an explicit value or "+empty+".");
 const parts=value.split("|").map(x=>x.trim());
 if(parts.some(x=>!x)||new Set(parts).size!==parts.length)throw Error(label+" contains an empty or duplicate value.");
 return parts;
}
export function spreadsheetScenario(day,lotText,needText){
 const lotRows=readTable(lotText,LOT,["itemCode"]);
 const needRows=readTable(needText,NEED,["acceptedItems","arrivalMinute","receivingWindows","siteId","siteCapacity","requestConfirmedOn","requestReviewBy"]);
 if(lotRows.length>12||needRows.length>8)throw Error("Use at most 12 lots and 8 receivers.");
 const lots=lotRows.map((r,i)=>{
  const label="Lot row "+(i+2);
  const cross=r.crossContact==="unknown"?
   (r.crossContactAllergens==="unknown"?[]:(()=>{throw Error(label+" must use unknown for unrecorded cross-contact.");})()):
   list(r.crossContactAllergens,"none-documented",label+" cross-contact allergens");
  return {...r,cases:integer(r.cases,label+" cases"),allergens:list(r.allergens,"none-declared",label+" allergens"),
   crossContactAllergens:cross,itemCode:r.itemCode||undefined};
 });
 const needs=needRows.map((r,i)=>{
  const label="Receiver row "+(i+2);
  const {requestConfirmedOn,requestReviewBy,...fields}=r;
  let windows;
  if(r.receivingWindows){try{windows=JSON.parse(r.receivingWindows);}catch{throw Error(label+" receiving windows must be JSON.");}}
  if(Boolean(requestConfirmedOn)!==Boolean(requestReviewBy))throw Error(label+' requires both request review dates.');
  return {...fields,cases:integer(r.cases,label+" cases"),minDays:integer(r.minDays,label+" minimum days"),
   transit:integer(r.transit,label+" transit"),priority:integer(r.priority,label+" priority"),
   avoid:list(r.avoid,"none-recorded",label+" exclusions"),
   closedWeekdays:list(r.closedWeekdays,"none-recorded",label+" closed weekdays").map(x=>integer(x,label+" weekday")),
   acceptedItems:r.acceptedItems?list(r.acceptedItems,"none-accepted",label+" accepted items"):undefined,
   arrivalMinute:r.arrivalMinute?integer(r.arrivalMinute,label+" arrival minute"):undefined,receivingWindows:windows,
   siteId:r.siteId||undefined,siteCapacity:r.siteCapacity?integer(r.siteCapacity,label+" site capacity"):undefined,
   requestWindow:requestConfirmedOn?{confirmedOn:requestConfirmedOn,reviewBy:requestReviewBy}:undefined};
 });
 const json=JSON.stringify({schema:SCENARIO_SCHEMA,day,lots,needs},null,2);
 parseScenario(json);
 return json;
}
export function spreadsheetExample(){
 return {day:"2027-01-08",
  lots:LOT.concat("itemCode").join("\t")+"\n"+[
   ["LOT-01","Canned chickpeas","Pulses",20,"2027-06-01","Intake 01","none-declared","intact","clear","documented","none-documented","chickpeas"],
   ["LOT-02","Canned tomatoes","Vegetables",12,"2027-05-01","Intake 02","none-declared","unknown","unknown","unknown","unknown","tomatoes"]
  ].map(r=>r.join("\t")).join("\n"),
  needs:NEED.concat("acceptedItems","requestConfirmedOn","requestReviewBy").join("\t")+"\n"+
   [["SITE-01","Community pantry","Pulses",15,14,1,"none-recorded","none-recorded",2,"chickpeas","2027-01-08","2027-01-15"],
    ["SITE-02","Kitchen","Vegetables",10,14,1,"none-recorded","0",3,"tomatoes","2027-01-08","2027-01-15"]].map(r=>r.join("\t")).join("\n")};
}
