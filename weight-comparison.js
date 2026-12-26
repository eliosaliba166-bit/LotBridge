import {plan} from './planner.js';

// A decimal kilogram entry is converted exactly to integer grams. Blank means
// unknown. These are user-entered weights for whole cases, never safety evidence.
export function parseCaseWeight(value){
 if(typeof value!=='string')throw Error('Enter a weight as text');
 const s=value.trim();
 if(!s)return null;
 if(!/^(?:0|[1-9]\d{0,3})(?:\.\d{1,3})?$/.test(s))throw Error('Use kilograms with up to three decimal places');
 const [whole,fraction='']=s.split('.');
 const grams=Number(whole)*1000+Number(fraction.padEnd(3,'0'));
 if(grams<1||grams>1000000)throw Error('Weight must be between 0.001 and 1000 kg per case');
 return grams;
}

export function formatKg(grams){
 if(!Number.isSafeInteger(grams)||grams<0)throw Error('Invalid gram total');
 const whole=Math.floor(grams/1000),fraction=String(grams%1000).padStart(3,'0').replace(/0+$/,'');
 return String(whole)+(fraction?'.'+fraction:'')+' kg';
}

export function compareCaseWeights(board,entries){
 if(!entries||typeof entries!=='object'||Array.isArray(entries))throw Error('Invalid case weights');
 const ids=new Set(board.lots.map(l=>l.id));
 if(Object.keys(entries).some(id=>!ids.has(id)))throw Error('Unknown lot in case weights');
 const weights=Object.fromEntries(board.lots.map(l=>[l.id,parseCaseWeight(entries[l.id]??'')]));
 if(!Object.values(weights).some(w=>w!==null))throw Error('Enter at least one case weight');
 const summarize=result=>{
  const empty=()=>({cases:0,knownGrams:0,unknownCases:0});
  const add=(row,id,cases)=>{row.cases+=cases;if(weights[id]===null)row.unknownCases+=cases;else row.knownGrams+=weights[id]*cases;};
  const receivers=Object.fromEntries(board.needs.map(n=>[n.id,empty()]));
  const lots=Object.fromEntries(board.lots.map(l=>[l.id,{proposed:0,remaining:l.cases,gramsPerCase:weights[l.id]}]));
  const proposed=empty(),remaining=empty();
  for(const a of result.allocations){add(proposed,a.lot,a.cases);add(receivers[a.need],a.lot,a.cases);lots[a.lot].proposed+=a.cases;lots[a.lot].remaining-=a.cases;}
  for(const l of board.lots)add(remaining,l.id,lots[l.id].remaining);
  return {proposed,remaining,receivers,lots};
 };
 const policies=Object.fromEntries(['priority','coverage'].map(policy=>[policy,summarize(plan(board.lots,board.needs,board.day,policy))]));
 return {version:1,day:board.day,weights,policies};
}
