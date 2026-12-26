import {makeAttempt} from "./pilot-data.js";
const $=id=>document.getElementById(id),records=[];
let started=null,elapsed=null,interval,snapshot=null;
function lockContext(locked){for(const id of ["task","experience","device"])$(id).disabled=locked;}
function display(ms){$("timer").textContent=(ms/1000).toFixed(1)+" seconds";}
function render(){
 $("records").textContent=records.length?records.map((r,i)=>(i+1)+". "+r.task+" · "+r.outcome+" · "+(r.elapsedMs/1000).toFixed(1)+" s · "+r.experience+" · coaching "+r.coaching).join("\n"):"No attempts recorded.";
 $("records").style.whiteSpace="pre-line";$("export").disabled=$("clear").disabled=!records.length;
}
$("start").onclick=()=>{
 if(!$("consent").checked){$("consent").reportValidity();return;}
 snapshot=Object.fromEntries(["task","experience","device"].map(k=>[k,$(k).value]));lockContext(true);
 started=performance.now();elapsed=null;$("start").disabled=true;$("stop").disabled=false;$("save").disabled=true;
 interval=setInterval(()=>display(performance.now()-started),100);display(0);
};
$("stop").onclick=()=>{
 if(started===null)return;
 elapsed=Math.round(performance.now()-started);started=null;clearInterval(interval);display(elapsed);
 $("start").disabled=false;$("stop").disabled=true;$("save").disabled=false;
};
$("pilot-form").onsubmit=e=>{
 e.preventDefault();
 try{
  const fields={...snapshot,...Object.fromEntries(["outcome","coaching"].map(k=>[k,$(k).value]))};
  fields.consent=$("consent").checked;records.push(makeAttempt(fields,elapsed));
  elapsed=null;snapshot=null;lockContext(false);$("save").disabled=true;$("consent").checked=false;$("timer").textContent="Attempt saved.";render();
 }catch(e){$("timer").textContent=e.message;}
};
$("export").onclick=()=>{
 const blob=new Blob([JSON.stringify({schema:"lotbridge-pilot/1",attempts:records},null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="lotbridge-pilot.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$("clear").onclick=()=>{if(confirm("Clear all recorded attempts in this tab?")){records.length=0;render();}};

