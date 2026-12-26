import {STUDY_VERSION,studyFixture,studyRecordFields,sequences,options,labels,scoreRound,validateSession,summarizeSessions} from "./study-data.js";
const $=id=>document.getElementById(id);
let sequence=null,experience="unknown",index=0,started=null,elapsed=null,rounds=[],ready=false,session=null;
for(const key of options){
 const label=document.createElement("label"),input=document.createElement("input");
 input.type="checkbox";input.value=key;input.style.width="auto";label.append(input," "+labels[key]);$("choices").append(label);
}
$("choices").addEventListener("change",e=>{
 if(e.target.type!=="checkbox"||!e.target.checked)return;
 for(const input of $("choices").querySelectorAll("input")){
  if(input!==e.target&&(e.target.value==="none"||input.value==="none"))input.checked=false;
 }
});
function recordCard(title,fields){
 const card=document.createElement("section"),heading=document.createElement("h3"),list=document.createElement("dl");
 card.className="study-record";heading.textContent=title;list.className="study-fields";
 for(const [label,value] of fields){const term=document.createElement("dt"),detail=document.createElement("dd");term.textContent=label;detail.textContent=String(value);list.append(term,detail);}
 card.append(heading,list);return card;
}
function prepare(){
 ready=false;started=null;elapsed=null;
 const {mode,variant}=sequences[sequence][index],f=studyFixture(variant),l=f.lots[0],n=f.needs[0];
 $("round").hidden=false;$("round-label").textContent="ROUND "+(index+1)+" / 2 · "+(mode==="manual"?"Manual records":"LotBridge");
 $("task-text").textContent="Check "+l.id+" against "+n.id+".";
 $("start-round").hidden=false;$("start-round").disabled=true;$("round-form").hidden=true;$("record-form").hidden=true;
 $("manual-sheet").hidden=true;$("tool-frame").hidden=true;$("ready").textContent="Preparing records";
 $("round-form").reset();$("record-form").reset();
 if(mode==="manual"){
  const date=document.createElement("p");date.textContent="Planning date · "+f.day;
  const fields=studyRecordFields(f);
  $("manual-sheet").replaceChildren(date,recordCard("Lot "+l.id,fields.lot),recordCard("Receiver "+n.id,fields.need));
  ready=true;
 }else{
  const frame=$("tool-frame");
  frame.onload=()=>{
   if(frame.contentDocument?.querySelector("h1")?.textContent!=="Surplus allocation"){ $("ready").textContent="Workspace failed to load. Reload the study and try again.";return;}
   ready=true;$("start-round").disabled=false;$("ready").textContent="Ready. Timing excludes loading.";
  };
  frame.src="./index.html?study="+variant;
 }
 if(ready){$("start-round").disabled=false;$("ready").textContent="Ready. Timing excludes loading.";}
}
$("setup-form").onsubmit=e=>{
 e.preventDefault();if(!$("study-consent").checked)return;
 sequence=Number($("sequence").value);experience=$("experience").value;index=0;rounds=[];$("setup").hidden=true;prepare();
};
$("start-round").onclick=()=>{
 if(!ready||started!==null)return;
 const mode=sequences[sequence][index].mode;
 $("manual-sheet").hidden=mode!=="manual";$("tool-frame").hidden=mode!=="tool";$("round-form").hidden=false;
 $("start-round").hidden=true;$("ready").textContent="Timing in progress";started=performance.now();
};
$("round-form").onsubmit=e=>{
 e.preventDefault();if(started===null)return;
 elapsed=Math.round(performance.now()-started);started=null;
 $("round-form").hidden=true;$("manual-sheet").hidden=true;$("tool-frame").hidden=true;$("record-form").hidden=false;
 $("elapsed").textContent="Timing stopped after "+(elapsed/1000).toFixed(1)+" seconds.";$("ready").textContent="Record the observed outcome.";
};
$("record-form").onsubmit=e=>{
 e.preventDefault();if(elapsed===null)return;
 const selected=[...$("choices").querySelectorAll("input:checked")].map(x=>x.value);
 if($("outcome").value==="completed"&&!selected.length){$("ready").textContent="Select at least one blocker or no recorded blockers before saving.";return;}
 const round=scoreRound({...sequences[sequence][index],outcome:$("outcome").value,coaching:$("coaching").value,selected,elapsedMs:elapsed});
 rounds.push(round);index++;
 if($("end-early").checked){while(index<2){rounds.push(scoreRound({...sequences[sequence][index++],outcome:"not-run",coaching:"unknown",selected:[],elapsedMs:0}));}}
 if(index<2){prepare();return;}
 session=validateSession({schema:STUDY_VERSION,sessionId:crypto.randomUUID(),consent:true,experience,sequence,rounds});
 $("round").hidden=true;$("complete").hidden=false;
 $("summary").textContent=rounds.filter(r=>r.correct).length+" of 2 answers matched the study key. Results remain in this tab until downloaded.";
};
$("export-study").onclick=()=>{
 if(!session)return;
 const url=URL.createObjectURL(new Blob([JSON.stringify(session,null,2)],{type:"application/json"})),a=document.createElement("a");
 a.href=url;a.download="lotbridge-paired-session.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};

let analysisRequest=0;
function clearAnalysis(){
 analysisRequest++;$("study-analysis").hidden=true;$("analysis-result").textContent="";
 $("analysis-status").textContent="No sessions analyzed for the current selection.";
}
$("session-files").onchange=clearAnalysis;
function showAnalysis(report){
 const {bothAttempted:a,bothUncoached:u,incomplete}=report.pairedOutcomes;
 $("pair-denominator").textContent=report.sessions+" sessions · "+a.pairs+" attempted both rounds · "+incomplete+" incomplete.";
 const rows=[["Both correct","bothCorrect"],["Manual only correct","manualOnlyCorrect"],["LotBridge only correct","toolOnlyCorrect"],["Neither correct","neitherCorrect"]];
 $("pair-outcomes").replaceChildren(...rows.map(([label,key])=>{
  const tr=document.createElement("tr"),th=document.createElement("th");th.scope="row";th.textContent=label;tr.append(th);
  for(const n of [a[key],u[key]]){const td=document.createElement("td");td.textContent=String(n);tr.append(td);}return tr;
 }));
 const ms=report.medianManualMinusToolMs;
 $("pair-time").textContent=ms===null?"No correct, uncoached pairs available for timing.":"Median manual minus LotBridge time · "+(ms/1000).toFixed(2)+" seconds across "+report.uncoachedCorrectPairs+" correct, uncoached pairs.";
 $("study-analysis").hidden=false;
}
$("analyze").onclick=async()=>{
 clearAnalysis();const request=analysisRequest,files=[...$("session-files").files],out=$("analysis-result"),status=$("analysis-status");
 if(!files.length||files.length>100){status.textContent="Choose 1 to 100 session files.";return;}
 if(files.some(f=>f.size>100000)){status.textContent="A session file exceeds 100 KB.";return;}
 try{
  const sessions=await Promise.all(files.map(async f=>JSON.parse(await f.text())));
  if(request!==analysisRequest)return;
  const report=summarizeSessions(sessions);out.textContent=JSON.stringify(report,null,2);showAnalysis(report);
  status.textContent="Analysis complete for "+report.sessions+" sessions.";
 }catch(e){if(request===analysisRequest)status.textContent="Could not analyze sessions. Check the file format and sequence. "+e.message;}
};
