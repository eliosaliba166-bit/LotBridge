import {readTable,spreadsheetScenario,spreadsheetExample} from './spreadsheet.js';
import {parseScenario} from './scenario.js';

const REPORT=['reference','storage','pounds','casePounds','lotId','name','category','expires','allergens','packaging','recall','crossContact','crossContactAllergens'];
const LOT=['id','name','category','cases','expires','source','allergens','packaging','recall','crossContact','crossContactAllergens','itemCode'];
const csv=rows=>rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');

// The operator supplies a unique source *line* reference. Repeated transaction
// headers can be legitimate, so require line identifiers rather than guessing.
// Never silently discard a row or assume two different references are distinct.
export function checkDonationReferences(rows){
 const canonical=value=>String(value??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
 for(const field of ['reference','lotId']){
  const seen=new Map();
  for(let i=0;i<rows.length;i++){
   const key=canonical(rows[i][field]),line=i+2;
   if(!key)throw Error('Donation row '+line+' needs a unique '+(field==='reference'?'source line reference':'lot ID')+'.');
   if(seen.has(key)){
    const first=seen.get(key);
    throw Error('Donation rows '+first+' and '+line+' repeat the same '+(field==='reference'?'source line reference':'lot ID')+
     '. Check the source and remove the duplicate or supply distinct verified line IDs. No rows were imported.');
   }
   seen.set(key,line);
  }
 }
}

// Exact thousandths of a pound avoid rounding partial cases into stock.
export function weight(value,label){
 if(!/^\d{1,7}(?:\.\d{1,3})?$/.test(value))throw Error(label+' must be a positive weight in pounds with up to three decimal places.');
 const [whole,fraction='']=value.split('.');
 const scaled=Number(whole)*1000+Number(fraction.padEnd(3,'0'));
 if(!scaled)throw Error(label+' must be greater than zero.');
 return scaled;
}

// This accepts a normalized, operator-completed table. It never infers a lot,
// case size, expiry or safety status from a donation report.
export function donationScenario(day,report,needs){
 const rows=readTable(report,REPORT,['itemCode']);
 if(rows.length>12)throw Error('Use at most 12 donation rows.');
 checkDonationReferences(rows);
 const converted=rows.map((r,i)=>{
  const label='Donation row '+(i+2);
  if(r.storage!=='DRY')throw Error(label+' is outside the dry shelf-stable scope. Separate it for your normal process.');
  const pounds=weight(r.pounds,label+' pounds'),casePounds=weight(r.casePounds,label+' case weight');
  if(pounds%casePounds)throw Error(label+' contains a partial case. Confirm whole cases separately before importing.');
  const cases=pounds/casePounds;
  if(cases>1000)throw Error(label+' exceeds 1,000 cases.');
  const lot={id:r.lotId,name:r.name,category:r.category,cases,expires:r.expires,source:r.reference,
   allergens:r.allergens,packaging:r.packaging,recall:r.recall,crossContact:r.crossContact,
   crossContactAllergens:r.crossContactAllergens,itemCode:r.itemCode||''};
  return {lot,summary:{reference:r.reference,id:r.lotId,pounds:r.pounds,casePounds:r.casePounds,cases}};
 });
 const lots=csv([LOT,...converted.map(r=>LOT.map(k=>r.lot[k]))]);
 const json=spreadsheetScenario(day,lots,needs);
 parseScenario(json);
 return {json,rows:converted.map(r=>r.summary)};
}

export function donationExample(){
 return {day:'2027-01-08',report:csv([[...REPORT,'itemCode'],
  ['REPORT-01','DRY','125','25','LOT-01','Rice bags','Grains','2027-06-01','none-declared','intact','clear','documented','none-documented','rice'],
  ['REPORT-02','DRY','48','12','LOT-02','Canned chickpeas','Pulses','2027-05-01','none-declared','unknown','unknown','unknown','unknown','chickpeas']]),
  needs:spreadsheetExample().needs.replace('Pulses','Grains').replace('chickpeas','rice').replace('Vegetables','Pulses').replace('tomatoes','chickpeas')};
}
