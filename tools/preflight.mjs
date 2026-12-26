// Offline publication preflight. Reads data files only and never loads site code.
import {readFile,realpath,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseHocon} from '../runtime/hocon.js';
import {AgentNetwork,validateNetwork} from '../runtime/kernel.js';

export async function preflight(directory) {
  const checks=[];
  const add=(level,code,message)=>checks.push({level,code,message});
  let root;
  try {root=await realpath(directory);} catch {add('error','root','Site directory not found.');return checks;}
  async function local(ref,label,read=false) {
    if(typeof ref!=='string'||!ref.trim()) {add('error','reference',`${label}: missing path.`);return null;}
    let decoded;
    try {decoded=decodeURIComponent(ref.split(/[?#]/,1)[0]);} catch {add('error','reference',`${label}: invalid encoding.`);return null;}
    if(!decoded||/^(?:[a-z][a-z0-9+.-]*:|[\\/])/i.test(decoded)||decoded.includes('\\')) {
      add('error','reference',`${label}: expected a relative local path.`);return null;
    }
    try {
      const target=await realpath(path.resolve(root,decoded));
      const relative=path.relative(root,target);
      if(relative==='..'||relative.startsWith('..'+path.sep)||path.isAbsolute(relative)) throw Error('outside site');
      const info=await stat(target);
      if(!info.isFile()||info.size>2*1024*1024) throw Error('not a small file');
      add('pass','file',`${label}: local file found.`);
      return read?await readFile(target,'utf8'):true;
    } catch {add('error','file',`${label}: missing, outside the site, or larger than 2 MiB.`);return null;}
  }
  const manifestText=await local('agent-manifest.json','Manifest',true);
  if(manifestText===null)return checks;
  let manifest;
  try {manifest=JSON.parse(manifestText);} catch {add('error','manifest-json','Manifest is not valid JSON.');return checks;}
  if(!manifest||!Array.isArray(manifest.networks)||!manifest.networks.length) {
    add('error','networks','Manifest must list at least one network.');return checks;
  }
  const names=new Set();
  for(const entry of manifest.networks) {
    if(!entry||typeof entry.name!=='string'||!entry.name.trim()||names.has(entry.name)) {
      add('error','network-name','Network names must be nonempty and unique.');continue;
    }
    names.add(entry.name);
    if(typeof entry.front_man!=='string'||!entry.front_man.trim())add('error','front-man',`${entry.name}: missing front agent.`);
    const text=await local(entry.hocon,`${entry.name} network`,true);
    if(text===null)continue;
    try {
      if(/^\s*include\s/m.test(text)||/\$\{[^}]+\}/.test(text)) {
        add('error','unresolved',`${entry.name}: local includes or substitutions must be resolved before publication.`);continue;
      }
      const config=/\.json(?:[?#]|$)/i.test(entry.hocon)?JSON.parse(text):parseHocon(text);
      const network=new AgentNetwork(config,entry.name);
      const validation=validateNetwork(network);
      for(const error of validation.errors)add('error','network-validation',`${entry.name}: ${error}`);
      if(!validation.errors.length)add('pass','network-validation',`${entry.name}: reference kernel validation passed.`);
      if(network.findFrontMan()!==entry.front_man)add('error','front-man',`${entry.name}: manifest front agent differs from network.`);
      for(const warning of validation.warnings)add('warning','network-validation',`${entry.name}: ${warning}`);
    } catch {add('error','network-parse',`${entry.name}: network could not be parsed or validated.`);}
  }
  if(manifest.actions?.module)await local(manifest.actions.module,'Action module');
  if(manifest.actions?.bridge)await local(manifest.actions.bridge,'Action bridge');
  if(manifest.llm_router?.mock===true)add('warning','mock','Default inference is scripted. Verify the intended model route separately.');
  if(!manifest.llm_router?.base_url)add('warning','router','No default router declared.');
  for(const peer of Array.isArray(manifest.allowed_peers)?manifest.allowed_peers:[]) {
    try {const u=new URL(peer);if(u.protocol!=='https:')add('warning','peer-transport','A peer is not HTTPS. Replace local addresses before publication.');}
    catch {add('error','peer-url','Invalid allowed peer URL.');}
  }
  add('warning','publication','Offline checks cannot verify public HTTPS, CORS, browser behavior, consent, or organizer acceptance.');
  return checks;
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const directory=process.argv[2];
  if(!directory){console.error('Usage: node tools/preflight.mjs <site-directory> [--json]');process.exitCode=2;}
  else {
    const checks=await preflight(directory);
    if(process.argv.includes('--json'))console.log(JSON.stringify(checks,null,2));
    else for(const c of checks)console.log(`${c.level.toUpperCase()} ${c.code} ${c.message}`);
    if(checks.some(c=>c.level==='error'))process.exitCode=1;
  }
}
