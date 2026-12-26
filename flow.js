const escapeText=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// Keep each node and all of its links inside its own row at every supported size.
export function flowGeometry(lots,needs,allocations){
 const sums=(rows,key)=>rows.map(r=>allocations.filter(a=>a[key]===r.id).reduce((s,a)=>s+a.cases,0));
 const left=sums(lots,"lot"),right=sums(needs,"need");
 const scale=28/Math.max(1,...left,...right);
 const nodes=(rows,totals,x)=>rows.map((r,i)=>({id:r.id,name:r.name,x,y:24+i*48,height:Math.max(8,totals[i]*scale),total:totals[i]}));
 const sources=nodes(lots,left,145),targets=nodes(needs,right,455);
 const aOffset=new Map(),bOffset=new Map();
 const links=allocations.map(a=>{
  const source=sources.find(n=>n.id===a.lot),target=targets.find(n=>n.id===a.need);
  if(!source||!target)return null;
  const width=a.cases*scale;
  const y1=source.y-source.total*scale/2+(aOffset.get(a.lot)||0)+width/2;
  const y2=target.y-target.total*scale/2+(bOffset.get(a.need)||0)+width/2;
  aOffset.set(a.lot,(aOffset.get(a.lot)||0)+width);
  bOffset.set(a.need,(bOffset.get(a.need)||0)+width);
  return {...a,width,y1,y2,index:sources.indexOf(source)};
 }).filter(Boolean);
 return {sources,targets,links,height:Math.max(72,Math.max(lots.length,needs.length)*48)};
}
export function flowDiagram(board){
 const colors=["#43866c","#789b55","#558da1","#c4a36a"];
 const {sources,targets,links,height}=flowGeometry(board.lots,board.needs,board.result.allocations);
 const label=name=>{const chars=Array.from(name);return escapeText(chars.length>19?chars.slice(0,18).join("")+"…":name);};
 const paths=links.map(a=>'<path d="M155 '+a.y1+' C260 '+a.y1+' 350 '+a.y2+' 455 '+a.y2+'" stroke="'+colors[a.index%4]+'" stroke-width="'+a.width+'" fill="none" opacity=".74"><title>'+escapeText(a.lot+" to "+a.need+": "+a.cases+" cases")+'</title></path>').join("");
 const left=sources.map((n,i)=>'<g><title>'+escapeText(n.name)+'</title><text x="0" y="'+(n.y+4)+'">'+label(n.name)+'</text><rect x="'+n.x+'" y="'+(n.y-n.height/2)+'" width="10" height="'+n.height+'" rx="3" fill="'+colors[i%4]+'"/></g>').join("");
 const right=targets.map(n=>'<g><title>'+escapeText(n.name)+'</title><rect x="'+n.x+'" y="'+(n.y-n.height/2)+'" width="10" height="'+n.height+'" rx="3" fill="#436b58"/><text x="470" y="'+(n.y+4)+'">'+label(n.name)+'</text></g>').join("");
 return '<div class="flow-map"><div class="flow-label"><span>SOURCE LOTS</span><span>RECEIVERS</span></div><svg viewBox="0 0 640 '+height+'" role="img" aria-label="Allocation flow from source lots to receivers. Details follow.">'+paths+left+right+'</svg></div>';
}
