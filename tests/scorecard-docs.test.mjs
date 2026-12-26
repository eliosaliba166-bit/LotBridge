import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mean,concordance} from '../judging/audit.mjs';

test('owner podium comparison matches the current scorecard and published places',()=>{
 const card=JSON.parse(readFileSync(new URL('../judging/scorecard.json',import.meta.url),'utf8'));
 const text=readFileSync(new URL('../docs/PODIUM-COMPARISON.md',import.meta.url),'utf8');
 const rows=text.split(/\r?\n/).filter(line=>line.startsWith('|')).map(line=>line.split('|').slice(1,-1).map(s=>s.trim()));
 const find=(name)=>{const matches=rows.filter(row=>row.includes(name));assert.equal(matches.length,1,'Unique comparison row for '+name);return matches[0];};
 const ours=find(card.lotbridge.name);
 assert.equal(Number(ours[2].replace('/10','')),Number(mean(card.lotbridge.scores).toFixed(2)));
 for(const edition of card.historical){
  assert.equal(concordance(edition.projects).pairs,3);
  for(const p of edition.projects){
   const row=find(p.name);assert.equal(Number(row[0]),p.place,p.name+' place');
   const estimate=row.at(-1).replace('/10','');
   assert.equal(Number(estimate),mean(p.scores),p.name+' estimate');
  }
 }
 assert.equal(card.lotbridge.stageOne,'unverified');
});

test('detailed podium audit matches every criterion in the scorecard',()=>{
 const card=JSON.parse(readFileSync(new URL('../judging/scorecard.json',import.meta.url),'utf8'));
 const text=readFileSync(new URL('../docs/PODIUM-EVIDENCE-AUDIT.md',import.meta.url),'utf8');
 const rows=text.split(/\r?\n/).filter(line=>line.startsWith('|')).map(line=>line.split('|').slice(1,-1).map(s=>s.trim()));
 for(const p of [card.lotbridge,...card.historical.flatMap(h=>h.projects)]){
  const matches=rows.filter(row=>row[1]===p.name);
  assert.equal(matches.length,1,p.name+' unique row');
  assert.deepEqual(matches[0].slice(-5,-1).map(Number),p.scores,p.name+' criteria');
  assert.equal(Number(matches[0].at(-1)),Number(mean(p.scores).toFixed(2)),p.name+' mean');
  if(p.place)assert.equal(Number(matches[0][0]),p.place,p.name+' place');
 }
});
