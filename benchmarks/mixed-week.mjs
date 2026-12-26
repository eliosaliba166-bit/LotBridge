import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {parseScenario,SCENARIO_SCHEMA} from '../scenario.js';
import {plan,expiryFirstPlan} from '../planner.js';
import {assessProposal} from '../assessment.js';

const iso=(day,n)=>new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
export async function mixedWeek(){
 const csv=await readFile(new URL('./foodgo-quantities.csv',import.meta.url),'utf8');
 const orders=csv.trim().split(/\r?\n/).slice(1).map(line=>{
  const [id,quantity,perishable]=line.split(',');
  if(!/^\d+$/.test(id)||!/^\d+$/.test(quantity)||!['true','false'].includes(perishable))throw Error('Invalid source row');
  return {id:Number(id),quantity:Number(quantity),perishable:perishable==='true'};
 }).filter(r=>!r.perishable);
 const day='2027-01-08',groups=Array.from({length:12},(_,i)=>orders.slice(Math.floor(i*orders.length/12),Math.floor((i+1)*orders.length/12)));
 const names=['Oat cartons','Rice bags','Lentil cases','Bean cartons','Oat sacks','Rice cartons','Chickpea cases','Bean bags','Rice sacks','Lentil bags','Oat cases','Bean cases'];
 const expiry=[8,12,16,20,22,25,30,35,40,45,50,60];
 const lots=groups.map((group,i)=>({id:'M-'+String(i+1).padStart(2,'0'),name:names[i],category:[2,3,6,7,9,11].includes(i)?'Pulses':'Grains',
  cases:group.reduce((s,r)=>s+r.quantity,0),expires:iso(day,expiry[i]),source:'FoodGo quantity group '+(i+1)+' · simulated record',
  crossContact:'documented',crossContactAllergens:[],allergens:[0,4,10].includes(i)?['gluten']:[],packaging:i===3?'damaged':i===8?'unknown':'intact',recall:i===7?'held':i===11?'unknown':'clear'}));
 const namesR=['Harbor Pantry','Eastside Kitchen','Community Shelf','North Hub','West Pantry','South Kitchen','Hill Centre','Mobile Pantry'];
 const requirements=[['Grains',105,7,1,[],[0],3],['Pulses',105,10,2,[],[6,0],2],['Any',115,14,1,['gluten'],[0],3],
  ['Grains',90,18,3,[],[1],2],['Pulses',100,21,2,['soy'],[],2],['Any',110,25,4,[],[5,6],1],
  ['Any',95,8,1,['gluten'],[2],2],['Grains',85,12,2,[],[0,6],1]];
 const needs=requirements.map(([category,cases,minDays,transit,avoid,closedWeekdays,priority],i)=>({id:'S-'+String(i+1).padStart(2,'0'),name:namesR[i],category,cases,minDays,transit,avoid,closedWeekdays,priority,requestWindow:{confirmedOn:day,reviewBy:iso(day,23)}}));
 const input={schema:SCENARIO_SCHEMA,day,lots,needs};
 const board=parseScenario(JSON.stringify(input));
 // All review statuses are simulated for this benchmark. Imports start pending.
 board.lots=board.lots.map((l,i)=>({...l,evidence:[1,5].includes(i)?'pending':'verified'}));
 return {input,board,groups:groups.map(g=>({orders:g.length,first:g[0]?.id,last:g.at(-1)?.id,quantity:g.reduce((s,r)=>s+r.quantity,0)}))};
}
export async function mixedReport(){
 const {input,board,groups}=await mixedWeek();
 const priority=plan(board.lots,board.needs,board.day,'priority'),coverage=plan(board.lots,board.needs,board.day,'coverage');
 const baseline=expiryFirstPlan(board.lots,board.needs,board.day);
 const verify=result=>assessProposal({...board,result:{...result,requested:priority.requested}});
 const checks={priority:verify(priority),coverage:verify(coverage),baseline:verify(baseline)};
 if(Object.values(checks).some(c=>!c.passed))throw Error('A proposal failed independent verification');
 const receivers=board.needs.map(n=>{
  const count=r=>r.allocations.filter(a=>a.need===n.id).reduce((s,a)=>s+a.cases,0);
  return {id:n.id,requested:n.cases,priority:count(priority),coverage:count(coverage),baseline:count(baseline)};
 });
 const report={scope:'FoodGo quantities aggregated into synthetic lots; all constraints and review statuses simulated',
  sourceOrders:groups.reduce((s,g)=>s+g.orders,0),lots:board.lots.length,receivers:board.needs.length,
  abstractUnits:board.lots.reduce((s,l)=>s+l.cases,0),requested:priority.requested,
  allocated:{priority:priority.allocated,coverage:coverage.allocated,baseline:baseline.allocated},
  verified:{priority:checks.priority.passed,coverage:checks.coverage.passed,baseline:checks.baseline.passed},groups,receivers};
 return {input,report};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {input,report}=await mixedReport();
 if(process.argv.includes('--write')){
  const dir=new URL('../examples/',import.meta.url);await mkdir(dir,{recursive:true});
  await writeFile(new URL('mixed-week.json',dir),JSON.stringify(input,null,2)+'\n');
  await writeFile(new URL('./mixed-week-results.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
 }else console.log(JSON.stringify(report,null,2));
}
