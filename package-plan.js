import {kilogramsToGrams,formatKg} from './parcel.js';

// Each parcel receives whole, sealed packages of each item. Partial stock
// packages are excluded; excess in a parcel is disclosed as overfill.
export function planWholePackages(worksheet,packageKg){
 if(!worksheet||!Array.isArray(worksheet.items)||!worksheet.items.length||
    !Array.isArray(packageKg)||packageKg.length!==worksheet.items.length)throw Error('Enter a package size for every item.');
 const rows=worksheet.items.map((item,i)=>{
  let size;
  try{size=kilogramsToGrams(packageKg[i]);}catch(e){throw Error(item.name+' · '+e.message);}
  if(!size)throw Error(item.name+' needs a positive package size.');
  const perParcel=Math.ceil(item.per/size),available=Math.floor(item.stock/size);
  const required=perParcel*worksheet.target;
  return {name:item.name,size,perParcel,available,required,short:Math.max(0,required-available),
   capacity:Math.floor(available/perParcel),extraPerParcel:perParcel*size-item.per,
   looseGrams:item.stock-available*size};
 });
 const maximum=Math.min(...rows.map(r=>r.capacity)),parcels=Math.min(worksheet.target,maximum);
 return {target:worksheet.target,maximum,parcels,limiting:rows.filter(r=>r.capacity===maximum).map(r=>r.name),
  rows:rows.map(r=>({...r,pick:r.perParcel*parcels,remainingWhole:r.available-r.perParcel*parcels}))};
}

export function packagePlanCsv(plan,{stockLabel='Unverified user input',recipeLabel='User-edited recipe',packageLabel='Unverified package sizes'}={}){
 const cell=v=>{let s=String(v);if(/^[=+\-@\t\r]/.test(s.trimStart()))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
 const rows=[['Item','Package kg','Packages per parcel','Whole packages available','Packages for target',
  'Additional packages for target','Proposed parcels','Packages to pick','Whole packages left','Loose stock kg',
  'Extra kg per parcel','Target parcels','Stock source','Recipe source','Package size source'],
  ...plan.rows.map(r=>[r.name,formatKg(r.size),r.perParcel,r.available,r.required,r.short,plan.parcels,r.pick,
   r.remainingWhole,formatKg(r.looseGrams),formatKg(r.extraPerParcel),plan.target,stockLabel,recipeLabel,packageLabel])];
 return rows.map(r=>r.map(cell).join(',')).join('\r\n');
}
