import {WFP_REFERENCE,IRL_MASS_REFERENCE,irlMassRows,calculateParcels,formatKg,parcelCsv} from "./parcel.js";
import {planWholePackages,packagePlanCsv} from './package-plan.js';
const $=id=>document.getElementById(id);
let result=null,packagePlan=null,packageLabel='Unverified package sizes',selectedRecipe='wfp',nextId=0,stockLabel="Unverified user input",recipeLabel="";
function invalidatePackage(){packagePlan=null;$("package-result").hidden=true;$("package-status").textContent="";}
function invalidate(){result=null;$("parcel-result").hidden=true;$("package-section").hidden=true;invalidatePackage();}
function edited(){
 invalidate();stockLabel="Edited locally, unverified";
 $("input-note").textContent="Inputs changed. Confirm usable stock and recipe before use.";
}
function field(label,value,kind,id){
 const wrap=document.createElement("div"),caption=document.createElement("label"),input=document.createElement("input");
 caption.htmlFor=id;caption.textContent=label;input.id=id;input.value=value;input.required=true;
 if(kind==="decimal")input.inputMode="decimal";
 input.addEventListener("input",edited);wrap.append(caption,input);return wrap;
}
function readRows(){
 return [...$("parcel-rows").querySelectorAll(".parcel-row")].map(row=>({
  name:row.querySelector("[data-field=name] input").value,
  per:row.querySelector("[data-field=per] input").value,
  stock:row.querySelector("[data-field=stock] input").value
 }));
}
function draw(values){
 const parent=$("parcel-rows");parent.replaceChildren();
 values.forEach((r,index)=>{
  const id=++nextId,row=document.createElement("div");row.className="parcel-row";
  for(const [key,label,kind] of [["name","Item","text"],["per","Kg per parcel","decimal"],["stock","Usable stock kg","decimal"]]){
   const f=field(label,r[key],kind,"parcel-"+id+"-"+key);f.dataset.field=key;row.append(f);
  }
  const remove=document.createElement("button");remove.type="button";remove.className="btn";remove.textContent="Remove";
  remove.setAttribute("aria-label","Remove item "+(index+1));remove.disabled=values.length===1;
  remove.onclick=()=>{const current=readRows();current.splice(index,1);edited();draw(current);$("add-item").focus();};
  row.append(remove);parent.append(row);
 });
 $("add-item").disabled=values.length>=40;
}
function reference(){
 invalidate();selectedRecipe='wfp';stockLabel="Unverified user input";draw(WFP_REFERENCE.map(([name,per])=>({name,per,stock:""})));
 $('recipe-note').textContent='WFP B2 base reference. Enter your own usable stock.';
 $("input-note").textContent="WFP reference recipe loaded. Enter your own usable stock in kg.";
}
$("reference").onclick=reference;
$('irl-reference').onclick=()=>{
 invalidate();selectedRecipe='irl';stockLabel='Unverified user input';draw(irlMassRows());$('target').value='1';
 $('recipe-note').textContent='Historical IRL 2024 mass-only subset. Oil in litres and the box are excluded. Counts do not represent a complete tender basket. Enter your own stock and verify package weights.';
 $('input-note').textContent='Historical reference loaded. Stock is blank.';
};
$("example").onclick=()=>{
 invalidate();selectedRecipe='wfp';stockLabel="Synthetic example";const stock=["24","20","24","15","16","16","14.72","2","3.2","8"];
 $('recipe-note').textContent='WFP B2 base reference with synthetic stock.';
 draw(WFP_REFERENCE.map(([name,per],i)=>({name,per,stock:stock[i]})));$("target").value="10";
 $("input-note").textContent="Synthetic example loaded. These stock amounts are fictional.";
};
$("add-item").onclick=()=>{
 const current=readRows();if(current.length>=40)return;
 current.push({name:"",per:"",stock:""});edited();draw(current);
 $("parcel-rows").lastElementChild.querySelector("input").focus();
};
$("target").addEventListener("input",edited);
function render(r){
 const out=$("result-content");out.replaceChildren();
 const summary=document.createElement("p");
 summary.textContent=r.maximum+" complete parcels at most from recorded stock. "+r.completeForTarget+" of "+r.target+" target parcels can be assembled by weight.";
 const limiting=document.createElement("p");limiting.textContent="Limiting items · "+r.limiting.join(", ");
 const wrap=document.createElement("div");wrap.className="table-wrap";
 const table=document.createElement("table"),head=document.createElement("thead"),hr=document.createElement("tr"),body=document.createElement("tbody");
 for(const title of ["Item","Required kg","Stock kg","Short kg","Surplus kg"]){
  const th=document.createElement("th");th.scope="col";th.textContent=title;hr.append(th);
 }
 head.append(hr);
 for(const item of r.items){
  const tr=document.createElement("tr"),th=document.createElement("th");th.scope="row";th.textContent=item.name;tr.append(th);
  for(const value of [item.required,item.stock,item.short,item.surplus]){
   const td=document.createElement("td");td.textContent=formatKg(value);tr.append(td);
  }
  body.append(tr);
 }
 const provenance=document.createElement("p");provenance.className="muted";provenance.textContent=stockLabel+" · "+recipeLabel;
 table.append(head,body);wrap.append(table);out.append(provenance,summary,limiting,wrap);
 const inputs=$("package-inputs");inputs.replaceChildren();invalidatePackage();packageLabel='Unverified package sizes';
 const irl=recipeLabel==='IRL 2024 mass-only reference';
 if(irl)packageLabel='Historical tender sizes, verify against actual labels';
 r.items.forEach((item,i)=>{
  const wrap=document.createElement('div'),label=document.createElement('label'),input=document.createElement('input');
  wrap.className='package-input';input.id='package-size-'+i;input.inputMode='decimal';input.required=true;
  label.htmlFor=input.id;label.textContent=item.name+' · kg per sealed package';
  input.addEventListener('input',()=>{invalidatePackage();if(packageLabel.includes('Synthetic'))packageLabel='Edited sizes including synthetic examples';else if(packageLabel.includes('Historical'))packageLabel='Edited historical sizes, unverified';$('package-status').textContent='Package sizes changed. Calculate the pick list again.';});
  if(irl)input.value=IRL_MASS_REFERENCE[i][1];
  wrap.append(label,input);inputs.append(wrap);
 });
 $('package-section').hidden=false;
}
$("parcel-form").onsubmit=e=>{
 e.preventDefault();invalidate();
 try{
  const entries=readRows();
  const irlRows=irlMassRows();
  recipeLabel=selectedRecipe==='irl'&&entries.length===irlRows.length&&entries.every((r,i)=>r.name.trim()===irlRows[i].name&&r.per===irlRows[i].per)?'IRL 2024 mass-only reference':
   entries.length===WFP_REFERENCE.length&&entries.every((r,i)=>r.name.trim()===WFP_REFERENCE[i][0]&&r.per===WFP_REFERENCE[i][1])?"WFP B2 base reference":"User-edited recipe";
  result=calculateParcels(entries,$("target").value);render(result);
  $("input-note").textContent="Calculation completed using the current entries.";
  $("parcel-result").hidden=false;$("parcel-result").focus();
 }catch(err){$("input-note").textContent=err.message;$("input-note").scrollIntoView({block:"center"});}
};
$("download").onclick=()=>{
 if(!result)return;
 const url=URL.createObjectURL(new Blob([parcelCsv(result,{stockLabel,recipeLabel})],{type:"text/csv;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="lotbridge-parcel-worksheet.csv";a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
};
function packageInputs(){return [...$('package-inputs').querySelectorAll('input')];}
$('package-example').onclick=()=>{
 if(!result)return;
 packageInputs().forEach((input,i)=>{input.value=result.items[i].name.toLowerCase()==='sunflower oil'?'0.92':'1';});
 packageLabel='Synthetic package sizes';invalidatePackage();$('package-status').textContent='Synthetic package sizes filled. Replace them with actual label weights for use.';
};
function packageTable(p){
 const table=document.createElement('table'),head=document.createElement('thead'),hr=document.createElement('tr'),body=document.createElement('tbody');
 for(const title of ['Item','Package kg','Per parcel','Pick packages','For target','Extra kg per parcel','Whole packages left','Loose kg']){
  const th=document.createElement('th');th.scope='col';th.textContent=title;hr.append(th);
 }
 head.append(hr);table.append(head,body);
 for(const row of p.rows){
  const tr=document.createElement('tr'),th=document.createElement('th');th.scope='row';th.textContent=row.name;tr.append(th);
  for(const v of [formatKg(row.size),row.perParcel,row.pick,row.required+' needed · '+row.short+' short',formatKg(row.extraPerParcel),row.remainingWhole,formatKg(row.looseGrams)]){
   const td=document.createElement('td');td.textContent=v;tr.append(td);
  }
  body.append(tr);
 }
 return table;
}
function packageSummary(p){return p.parcels+' of '+p.target+' target parcels can be packed with whole packages. Limiting items: '+p.limiting.join(', ')+'.';}
$('package-form').onsubmit=e=>{
 e.preventDefault();invalidatePackage();if(!result)return;
 try{
  packagePlan=planWholePackages(result,packageInputs().map(x=>x.value));
  const out=$('package-content'),summary=document.createElement('p'),wrap=document.createElement('div'),note=document.createElement('p');
  summary.textContent=packageSummary(packagePlan);wrap.className='table-wrap';wrap.append(packageTable(packagePlan));
  note.className='muted';note.textContent=packageLabel+'. Pick quantities cover the feasible parcel count. The target column shows packages needed for the full target. Partial packages are excluded.';
  out.replaceChildren(summary,wrap,note);$('package-result').hidden=false;$('package-status').textContent='Draft pick list calculated.';
 }catch(err){$('package-status').textContent=err.message;}
};
$('package-download').onclick=()=>{
 if(!packagePlan)return;
 const url=URL.createObjectURL(new Blob([packagePlanCsv(packagePlan,{stockLabel,recipeLabel,packageLabel})],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='lotbridge-draft-package-pick-list.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('package-print').onclick=()=>{
 if(!packagePlan)return;
 const sheet=$('print-sheet'),heading=document.createElement('h1'),summary=document.createElement('p'),note=document.createElement('p');
 heading.textContent='Draft package pick list';summary.textContent=packageSummary(packagePlan);
 note.textContent=stockLabel+' · '+recipeLabel+' · '+packageLabel+'. Check actual labels, stock, handling and safety before use. Proposal only.';
 sheet.replaceChildren(heading,summary,note,packageTable(packagePlan));window.print();
};
reference();
