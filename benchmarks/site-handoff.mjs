import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {parseScenario,serializeScenario,scenarioTemplate} from '../scenario.js';
import {sitePacket,previewSitePacket,exampleSitePacket} from '../site-exchange.js';
import {plan} from '../planner.js';
import {assessProposal} from '../assessment.js';

export function siteHandoffReport(){
 const board=name=>{
  const b=parseScenario(readFileSync(new URL('../examples/'+name,import.meta.url),'utf8'));
  b.lots.forEach(l=>l.evidence='verified');b.result=plan(b.lots,b.needs,b.day);return b;
 };
 const sender=board('shared-site.json'),receiver=board('receiving-window.json');
 // Keep the incoming site independent of the receiver's existing IDs.
 const packet=sitePacket(sender,'HARBOR'),wire=JSON.stringify(packet),preview=previewSitePacket(receiver,wire);
 const result=plan(receiver.lots,preview.needs,receiver.day);
 const checked=assessProposal({...receiver,needs:preview.needs,result});
 const update=structuredClone(packet);update.siteCapacity=8;update.lines[0].cases=6;update.lines.pop();
 const after={...receiver,needs:preview.needs,result};
 const replacement=previewSitePacket(after,JSON.stringify(update));
 let rejected=false;try{previewSitePacket(receiver,JSON.stringify({...packet,inventory:sender.lots}));}catch{rejected=true;}
 // A separate adversarial fixture checks redistribution hidden by an unchanged total.
 const scarce=parseScenario(scenarioTemplate());scarce.lots[0].cases=10;scarce.lots[0].itemCode='rice';
 scarce.lots[0].evidence='verified';scarce.needs[0].cases=10;scarce.needs[0].priority=1;
 scarce.result=plan(scarce.lots,scarce.needs,scarce.day);
 const incoming=exampleSitePacket();incoming.siteCapacity=10;incoming.lines=incoming.lines.slice(0,1);
 const displacement=previewSitePacket(scarce,JSON.stringify(incoming));
 return {scope:'Synthetic two-board handoff. No external exchange or user study.',
  sourceInventoryRecords:sender.lots.length,packetInventoryRecords:0,requestLines:packet.lines.length,
  fullScenarioBytes:Buffer.byteLength(serializeScenario(sender)),packetBytes:Buffer.byteLength(wire),
  importChanges:preview.changes,replacementChanges:replacement.changes,
  replacementFieldChanges:replacement.details,extraInventoryRejected:rejected,proposalChecksPassed:checked.passed,
  displacement:{before:displacement.beforeAllocated,after:displacement.comparisonAllocated,
   otherCasesLost:displacement.otherCasesLost,receivers:displacement.allocationChanges}};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(siteHandoffReport(),null,2));
