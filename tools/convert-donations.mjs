import {readFile} from 'node:fs/promises';
import {donationScenario} from '../donation-import.js';

const [day,reportFile,needsFile,...extra]=process.argv.slice(2);
if(!day||!reportFile||!needsFile||extra.length){
 console.error('Usage: node tools/convert-donations.mjs YYYY-MM-DD REPORT.csv NEEDS.csv');process.exitCode=1;
}else{
 try{
  const [report,needs]=await Promise.all([readFile(reportFile,'utf8'),readFile(needsFile,'utf8')]);
  const result=donationScenario(day,report,needs);process.stdout.write(result.json+'\n');
 }catch(err){console.error(err.message);process.exitCode=1;}
}
