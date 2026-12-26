import {ALLERGENS as allergens} from "./allergens.js";
import {validSchedule} from "./schedule.js";
import {validItemCode,validAcceptedItems} from "./items.js";
import {isCategory,isReceiverCategory} from "./categories.js";
import {siteCaps} from "./site-capacity.js";
import {validRequestWindow} from './request-window.js';
export const SCENARIO_SCHEMA="lotbridge-scenario/1";
const fail=message=>{throw Error(message);};
function object(value,keys,label){
 if(!value||typeof value!=="object"||Array.isArray(value))fail(label+" must be an object");
 for(const key of Object.keys(value))if(!keys.includes(key))fail(label+" has an unknown field: "+key);
}
function text(value,label,max=80){
 if(typeof value!=="string"||!value.trim()||value.length>max||/[\u0000-\u001f]/.test(value))fail(label+" must be short, nonempty text");
 return value.trim();
}
function id(value,label){
 const s=text(value,label,32);
 if(!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(s))fail(label+" must use letters, numbers, hyphens or underscores");
 return s;
}
function number(value,label,max){
 if(!Number.isSafeInteger(value)||value<0||value>max)fail(label+" must be a whole number from 0 to "+max);
 return value;
}
function date(value,label){
 if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))fail(label+" must be YYYY-MM-DD");
 const n=Date.parse(value+"T00:00:00Z");
 if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==value)fail(label+" is not a calendar date");
 return value;
}
function list(value,allowed,label){
 if(!Array.isArray(value)||value.length>allowed.length||value.some(v=>!allowed.includes(v))||new Set(value).size!==value.length)fail(label+" contains invalid or duplicate values");
 return [...value];
}
export function parseScenario(input){
 if(typeof input!=="string"||input.length>100000)fail("Scenario must be JSON under 100,000 characters");
 let data;try{data=JSON.parse(input);}catch{fail("Scenario is not valid JSON");}
 object(data,["schema","day","lots","needs"],"Scenario");
 if(data.schema!==SCENARIO_SCHEMA)fail("Unsupported scenario schema");
 const day=date(data.day,"Planning date");
 if(!Array.isArray(data.lots)||!data.lots.length||data.lots.length>12)fail("Provide 1 to 12 lots");
 if(!Array.isArray(data.needs)||!data.needs.length||data.needs.length>8)fail("Provide 1 to 8 receivers");
 const lots=data.lots.map((l,i)=>{
  const label="Lot "+(i+1);
  object(l,["id","name","category","cases","expires","source","allergens","packaging","recall","crossContact","crossContactAllergens","itemCode"],label);
  if(l.itemCode!==undefined&&!validItemCode(l.itemCode))fail(label+" item code is invalid");
  if(!["intact","damaged","unknown"].includes(l.packaging)||!["clear","held","unknown"].includes(l.recall))fail(label+" requires packaging and recall declarations");
  if(l.crossContact!==undefined&&!["unknown","documented"].includes(l.crossContact))fail(label+" cross-contact status is invalid");
  const crossContact=l.crossContact??"unknown";
  const crossContactAllergens=list(l.crossContactAllergens??[],allergens,label+" cross-contact allergens");
  if(crossContact==="documented"&&!Array.isArray(l.crossContactAllergens))fail(label+" requires a cross-contact allergen list");
  if(crossContact==="unknown"&&crossContactAllergens.length)fail(label+" cannot list documented cross-contact allergens when unknown");
  if(!isCategory(l.category))fail(label+" category is unsupported");
  return {id:id(l.id,label+" ID"),name:text(l.name,label+" name"),category:l.category,cases:number(l.cases,label+" cases",1000),
   expires:date(l.expires,label+" expiry"),source:text(l.source,label+" record reference"),allergens:list(l.allergens,allergens,label+" allergens"),packaging:l.packaging,recall:l.recall,crossContact,crossContactAllergens,evidence:"pending",...(l.itemCode!==undefined?{itemCode:l.itemCode}:{})};
 });
 const needs=data.needs.map((n,i)=>{
  const label="Receiver "+(i+1);
  object(n,["id","name","category","cases","minDays","transit","avoid","closedWeekdays","priority","arrivalMinute","receivingWindows","acceptedItems","siteId","siteCapacity","requestWindow"],label);
  if(n.requestWindow!==undefined&&n.requestWindow!==null&&!validRequestWindow(n.requestWindow))fail(label+' request review window is invalid');
  if(n.acceptedItems!==undefined&&!validAcceptedItems(n.acceptedItems))fail(label+" accepted item codes are invalid");
  if(!validSchedule(n))fail(label+" has invalid receiving windows or arrival time");
  if(!isReceiverCategory(n.category))fail(label+" category is invalid");
  const priority=number(n.priority,label+" priority",3);if(!priority)fail(label+" priority must be 1 to 3");
  return {id:id(n.id,label+" ID"),name:text(n.name,label+" name"),category:n.category,cases:number(n.cases,label+" cases",1000),
   minDays:number(n.minDays,label+" minimum days",365),transit:number(n.transit,label+" transit",365),
   avoid:list(n.avoid,allergens,label+" excluded allergens"),closedWeekdays:list(n.closedWeekdays??[],[0,1,2,3,4,5,6],label+" closed weekdays"),priority,
   ...(n.arrivalMinute!==undefined?{arrivalMinute:n.arrivalMinute}:{}),...(n.receivingWindows!==undefined?{receivingWindows:n.receivingWindows.map(w=>({...w}))}:{}),
   ...(n.acceptedItems!==undefined?{acceptedItems:[...n.acceptedItems]}:{}),
   ...(n.siteId!==undefined?{siteId:n.siteId}:{}),...(n.siteCapacity!==undefined?{siteCapacity:n.siteCapacity}:{}),
   ...(n.requestWindow!==undefined?{requestWindow:n.requestWindow===null?null:{...n.requestWindow}}:{})};
 });
 siteCaps(needs);
 if(new Set(lots.map(l=>l.id)).size!==lots.length||new Set(needs.map(n=>n.id)).size!==needs.length)fail("IDs must be unique within each list");
 return {day,lots,needs,localOnly:true};
}
export function scenarioTemplate(){
 return JSON.stringify({schema:SCENARIO_SCHEMA,day:"2027-01-08",lots:[{id:"LOT-01",name:"Rice bags",category:"Grains",cases:20,expires:"2027-04-01",source:"Record 01",allergens:[],packaging:"intact",recall:"clear",crossContact:"documented",crossContactAllergens:[]}],needs:[{id:"SITE-01",name:"Receiving site",category:"Any",cases:15,minDays:14,transit:1,avoid:[],closedWeekdays:[0],priority:2,requestWindow:{confirmedOn:"2027-01-08",reviewBy:"2027-01-15"}}]},null,2);
}

/** Export editable inputs only. Reimports always require a fresh local review. */
export function serializeScenario(board){
 const result={schema:SCENARIO_SCHEMA,day:board.day,
  lots:board.lots.map(({id,name,category,cases,expires,source,allergens,packaging,recall,crossContact,crossContactAllergens,itemCode})=>({id,name,category,cases,expires,source,allergens,packaging,recall,crossContact:crossContact??"unknown",crossContactAllergens:crossContactAllergens??[],itemCode})),
  needs:board.needs.map(({id,name,category,cases,minDays,transit,avoid,closedWeekdays,priority,arrivalMinute,receivingWindows,acceptedItems,siteId,siteCapacity,requestWindow})=>({id,name,category,cases,minDays,transit,avoid,closedWeekdays:closedWeekdays||[],priority,arrivalMinute,receivingWindows,acceptedItems,siteId,siteCapacity,requestWindow}))};
 const json=JSON.stringify(result,null,2);parseScenario(json);return json;
}
