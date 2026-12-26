// The structured preview is read-only and accepts an explicit, bounded request.
export function parseCapacityRequest(text){
 if(typeof text!=='string')return null;
 const m=/^Preview receiver ([A-Za-z0-9][A-Za-z0-9_-]{0,31}) at (\d{1,4}) cases\.$/.exec(text.trim());
 if(!m||Number(m[2])>1000)return null;
 return {need:m[1],cases:Number(m[2])};
}

export function describeCapacityPreview(preview){
 const changed=preview.receivers.filter(r=>r.delta!==0);
 const detail=changed.map(r=>r.name+' ('+r.id+'): '+r.before+' to '+r.after).join('; ');
 return {status:'answered',answer:'Hypothetical '+preview.id+' demand: '+preview.previous+' to '+preview.cases+
  ' cases. Total proposed: '+preview.before+' to '+preview.after+'. '+(detail?'Receiver changes: '+detail+'. ':'No receiver allocation changes. ')+
  'The current proposal is unchanged.',sources:[{kind:'receiver',id:preview.id},{kind:'proposal',id:'current'}]};
}

export function matchingCapacityRead(spans,request){
 return [...spans].some(s=>s.kind==='tool'&&s.tool==='website_preview_capacity'&&s.status==='ok'&&
  s.args?.need===request.need&&s.args?.cases===request.cases&&typeof s.resultPreview==='string'&&
  s.resultPreview.length>0&&!s.resultPreview.startsWith('Error:'));
}
