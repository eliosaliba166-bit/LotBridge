// WFP Lebanon's published B2 base parcel, excluding the separate rice top-up.
// Reference quantities are kilograms. All worksheet stock is user supplied.
export const WFP_REFERENCE=Object.freeze([
 ["Rice","3"],["Bulgur","2"],["Pasta","3"],["Lentils","3"],["White beans","2"],
 ["Chickpeas","2"],["Sunflower oil","1.84"],["Iodized salt","0.25"],["Tomato paste","0.4"],["Sugar","1"]
]);
export const WFP_SOURCE="https://help.wfp.org/lebanon/docs/overall-information";
// Mass-labelled food lines in IRL T2024-019, section 3. Oil is in litres
// and the box is packaging, so both are excluded from this partial reference.
export const IRL_SOURCE='https://daleel-madani.org/sites/default/files/calls_documents/food_parcel_tender_winterization_2024_tender_irl_-_t2024_-_019_extension_2.pdf';
export const IRL_MASS_REFERENCE=Object.freeze([
 ['Brown lentils','1',1],['Red lentils','1',1],['Egyptian rice','1',3],['Coarse white bulgur','1',3],
 ['Vegetable ghee','0.7',1],['White flour','0.9',3],['Tomato paste','0.25',2],['White sugar','1',3],
 ['Vermicelli','0.5',2],['Black tea','0.5',2],['Khodari dates','1',1],['Spaghetti','0.5',3],
 ['Eggplant dip','0.385',2],['Hummus paste','0.38',3],['Canned tuna','0.185',2]
]);
export function irlMassRows(){return IRL_MASS_REFERENCE.map(([name,size,count])=>({name,per:formatKg(kilogramsToGrams(size)*count),stock:''}));}

// Convert decimal kilograms to integer grams without floating-point rounding.
export function kilogramsToGrams(value){
 if(typeof value!=="string"||!/^\d+(?:\.\d{1,3})?$/.test(value.trim()))throw Error("Enter kilograms with up to three decimal places.");
 const [whole,fraction=""]=value.trim().split(".");
 const grams=Number(whole)*1000+Number(fraction.padEnd(3,"0"));
 if(!Number.isSafeInteger(grams)||grams>1000000000)throw Error("Kilograms must be at most 1,000,000.");
 return grams;
}
export function calculateParcels(rows,targetText){
 if(typeof targetText!=="string"||!/^\d+$/.test(targetText.trim()))throw Error("Enter a whole number of target parcels.");
 const target=Number(targetText);
 if(!Number.isSafeInteger(target)||target<1||target>100000)throw Error("Target must be from 1 to 100,000 parcels.");
 if(!Array.isArray(rows)||!rows.length||rows.length>40)throw Error("Provide 1 to 40 items.");
 const names=new Set();
 const items=rows.map((r,i)=>{
  const name=typeof r.name==="string"?r.name.trim():"",key=name.toLowerCase();
  if(!name||name.length>80||names.has(key))throw Error("Item "+(i+1)+" needs a unique name.");
  names.add(key);
  let per,stock;
  try{per=kilogramsToGrams(r.per);stock=kilogramsToGrams(r.stock);}catch(e){throw Error(name+" · "+e.message);}
  if(!per)throw Error(name+" needs a positive amount per parcel.");
  const required=per*target;
  return {name,per,stock,required,short:Math.max(0,required-stock),surplus:Math.max(0,stock-required),capacity:Math.floor(stock/per)};
 });
 const maximum=Math.min(...items.map(r=>r.capacity));
 return {target,maximum,completeForTarget:Math.min(target,maximum),items,
  limiting:items.filter(r=>r.capacity===maximum).map(r=>r.name)};
}
export function formatKg(grams){
 return (grams/1000).toLocaleString("en-US",{maximumFractionDigits:3,useGrouping:false});
}
export function parcelCsv(result,{stockLabel="Unverified user input",recipeLabel="User-edited recipe"}={}){
 const cell=value=>{
  let s=String(value);
  if(/^[=+\-@\t\r]/.test(s.trimStart()))s="'"+s;
  return '"'+s.replace(/"/g,'""')+'"';
 };
 const rows=[["Item","Kg per parcel","Stock kg","Required kg","Short kg","Surplus kg","Parcel capacity","Target parcels","Stock source","Recipe source"],
  ...result.items.map(r=>[r.name,formatKg(r.per),formatKg(r.stock),formatKg(r.required),formatKg(r.short),formatKg(r.surplus),r.capacity,result.target,stockLabel,recipeLabel])];
 return rows.map(row=>row.map(cell).join(",")).join("\r\n");
}
