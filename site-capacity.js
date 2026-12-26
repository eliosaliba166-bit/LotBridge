// A site cap applies across all of its request lines in one planning window.
// Ungrouped requests retain their individual limits.
export function siteCaps(needs){
 const caps=new Map();
 for(const n of needs){
  const hasId=n.siteId!==undefined,hasCap=n.siteCapacity!==undefined;
  if(hasId!==hasCap)throw Error('Site ID and site capacity must be provided together');
  if(!hasId)continue;
  if(typeof n.siteId!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(n.siteId)||
   !Number.isSafeInteger(n.siteCapacity)||n.siteCapacity<0||n.siteCapacity>1000)throw Error('Invalid shared site capacity');
  if(caps.has(n.siteId)&&caps.get(n.siteId)!==n.siteCapacity)throw Error('Conflicting capacity for site '+n.siteId);
  caps.set(n.siteId,n.siteCapacity);
 }
 return caps;
}
