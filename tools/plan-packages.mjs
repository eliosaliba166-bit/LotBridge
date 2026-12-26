// Offline command-line adapter for the same whole-package planner used in the UI.
import {readFileSync,statSync} from 'node:fs';
import {calculateParcels} from '../parcel.js';
import {planWholePackages,packagePlanCsv} from '../package-plan.js';

try{
 const file=process.argv[2];
 if(!file||process.argv.length!==3)throw Error('Usage: node tools/plan-packages.mjs <input.json|->');
 if(file!=='-'&&statSync(file).size>100000)throw Error('Input exceeds 100,000 bytes.');
 const raw=readFileSync(file==='-'?0:file,'utf8');
 if(Buffer.byteLength(raw)>100000)throw Error('Input exceeds 100,000 bytes.');
 let data;try{data=JSON.parse(raw);}catch{throw Error('Input must be valid JSON.');}
 const fields=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k));
 if(!fields(data,['schema','source','target','items'])||data.schema!=='lotbridge-package-plan/1'||
    !['synthetic','unverified'].includes(data.source)||!Array.isArray(data.items)||
    data.items.some(r=>!fields(r,['name','perKg','stockKg','packageKg'])))throw Error('Invalid package-plan input schema.');
 const worksheet=calculateParcels(data.items.map(r=>({name:r.name,per:r.perKg,stock:r.stockKg})),data.target);
 const plan=planWholePackages(worksheet,data.items.map(r=>r.packageKg));
 const label=data.source==='synthetic'?'Synthetic example':'Unverified local input';
 process.stdout.write(packagePlanCsv(plan,{stockLabel:label,recipeLabel:'User-entered recipe',packageLabel:label})+'\n');
}catch(e){process.stderr.write('Package plan: '+e.message+'\n');process.exitCode=1;}
