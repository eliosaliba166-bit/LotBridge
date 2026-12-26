export const STUDY_VERSION="lotbridge-pair-study/3";
const base={
 A:{day:"2027-01-08",lot:{id:"ST-A1",name:"Rice cartons",category:"Grains",cases:24,expires:"2027-03-12",source:"Study record A",allergens:[],packaging:"intact",recall:"clear",crossContact:"documented",crossContactAllergens:["gluten"],evidence:"pending"},
  need:{id:"SITE-A1",name:"Harbor site",category:"Any",cases:16,minDays:14,transit:2,avoid:["gluten"],closedWeekdays:[],priority:2}},
 B:{day:"2027-02-10",lot:{id:"ST-B1",name:"Soy cartons",category:"Pulses",cases:18,expires:"2027-04-20",source:"Study record B",allergens:["soy"],packaging:"intact",recall:"clear",crossContact:"documented",crossContactAllergens:[],evidence:"pending"},
  need:{id:"SITE-B1",name:"Community site",category:"Grains",cases:12,minDays:14,transit:2,avoid:[],closedWeekdays:[],priority:2}}
};
export const options=["intake","category","allergen","cross-contact","shelf-life","closure","packaging","recall","none"];
export const labels={intake:"Intake review pending",category:"Category mismatch",allergen:"Excluded allergen declared", "cross-contact":"Excluded or unknown cross-contact", "shelf-life":"Insufficient life on arrival",closure:"Receiver closed on arrival",packaging:"Packaging damaged or unknown",recall:"Recall held or unknown",none:"No recorded blockers"};
// Each key is independently specified for the study task and checked in tests.
const keys={A:["intake","cross-contact"],B:["intake","category"]};
export const sequences=[
 [{mode:"manual",variant:"A"},{mode:"tool",variant:"B"}],
 [{mode:"tool",variant:"B"},{mode:"manual",variant:"A"}],
 [{mode:"manual",variant:"B"},{mode:"tool",variant:"A"}],
 [{mode:"tool",variant:"A"},{mode:"manual",variant:"B"}]
];
export function studyFixture(variant){
 if(!Object.hasOwn(base,variant))throw Error("Unknown study variant");
 const f=structuredClone(base[variant]);
 return {day:f.day,lots:[f.lot],needs:[f.need],localOnly:true,study:true};
}

// Both conditions expose the same recorded fields. These values describe the
// fixture and never reveal the answer key.
export function studyRecordFields({lots:[l],needs:[n]}){
 const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
 return {lot:[["Name",l.name],["Category",l.category],["Cases",l.cases],["Best before",l.expires],
  ["Intake",l.evidence],["Declared allergens",l.allergens.join(', ')||'No allergens declared'],
  ["Packaging",l.packaging],["Recall",l.recall],["Cross-contact status",l.crossContact],
  ["Documented possibilities",l.crossContact==='documented'?(l.crossContactAllergens.join(', ')||'None documented'):'Unknown']],
  need:[["Name",n.name],["Category",n.category],["Cases",n.cases],["Minimum arrival life",n.minDays+" days"],
  ["Transit",n.transit+" days"],["Excluded allergens",n.avoid.join(', ')||'None recorded'],
  ["Closed weekdays",n.closedWeekdays.map(i=>days[i]).join(', ')||'None recorded']]};
}
export function scoreRound({mode,variant,outcome,coaching,selected,elapsedMs}){
 if(!["manual","tool"].includes(mode)||!Object.hasOwn(base,variant)||!["completed","stopped","failed","not-run"].includes(outcome)||
  !["none","some","unknown"].includes(coaching)||!Number.isSafeInteger(elapsedMs)||elapsedMs<0||elapsedMs>86400000||
  !Array.isArray(selected)||selected.some(x=>!options.includes(x))||new Set(selected).size!==selected.length||
  (selected.includes("none")&&selected.length>1)||(outcome==="not-run"&&(elapsedMs!==0||selected.length||coaching!=="unknown")))throw Error("Invalid study round");
 const correct=outcome==="completed"&&selected.length===keys[variant].length&&keys[variant].every(x=>selected.includes(x));
 return {mode,variant,outcome,coaching,selected:[...selected],elapsedMs,correct};
}
export function validateSession(session){
 if(session?.schema!==STUDY_VERSION||typeof session.sessionId!=="string"||! /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(session.sessionId)||session.consent!==true||!["first","repeat","unknown"].includes(session.experience)||!Number.isInteger(session.sequence)||!sequences[session.sequence]||
  !Array.isArray(session.rounds)||session.rounds.length!==2)throw Error("Invalid study session");
 const rounds=session.rounds.map((r,i)=>{
  const expected=sequences[session.sequence][i];
  if(r.mode!==expected.mode||r.variant!==expected.variant)throw Error("Unexpected study order");
  return scoreRound(r);
 });
 if(rounds[0].outcome==="not-run")throw Error("Invalid missing round order");
 return {schema:STUDY_VERSION,sessionId:session.sessionId,consent:true,experience:session.experience,sequence:session.sequence,rounds};
}
export function summarizeSessions(input){
 const sessions=input.map(validateSession),rounds=sessions.flatMap(s=>s.rounds);
 if(new Set(sessions.map(s=>s.sessionId)).size!==sessions.length)throw Error("Duplicate session file detected. Remove the duplicate and analyze again.");
 const median=xs=>{if(!xs.length)return null;const a=[...xs].sort((a,b)=>a-b),i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2;};
 const byMode=Object.fromEntries(["manual","tool"].map(mode=>{
  const rs=rounds.filter(r=>r.mode===mode);
  return [mode,{attempts:rs.filter(r=>r.outcome!=="not-run").length,notRun:rs.filter(r=>r.outcome==="not-run").length,correct:rs.filter(r=>r.correct).length,incorrectCompleted:rs.filter(r=>r.outcome==="completed"&&!r.correct).length,failed:rs.filter(r=>r.outcome==="failed").length,
   stopped:rs.filter(r=>r.outcome==="stopped").length,coachedOrUnknown:rs.filter(r=>r.outcome!=="not-run"&&r.coaching!=="none").length}];
 }));
 const paired=sessions.filter(s=>s.rounds.every(r=>r.correct&&r.coaching==="none"));
 const differences=paired.map(s=>s.rounds.find(r=>r.mode==="manual").elapsedMs-s.rounds.find(r=>r.mode==="tool").elapsedMs);
 // Retain unsuccessful attempts in the accuracy comparison. A missing second
 // round has no outcome and is reported separately.
 const attempted=sessions.filter(s=>s.rounds.every(r=>r.outcome!=="not-run"));
 const outcomeTable=rows=>({pairs:rows.length,bothCorrect:rows.filter(s=>s.rounds.every(r=>r.correct)).length,
  manualOnlyCorrect:rows.filter(s=>s.rounds.find(r=>r.mode==="manual").correct&&!s.rounds.find(r=>r.mode==="tool").correct).length,
  toolOnlyCorrect:rows.filter(s=>s.rounds.find(r=>r.mode==="tool").correct&&!s.rounds.find(r=>r.mode==="manual").correct).length,
  neitherCorrect:rows.filter(s=>s.rounds.every(r=>!r.correct)).length});
 const pairedOutcomes={bothAttempted:outcomeTable(attempted),bothUncoached:outcomeTable(attempted.filter(s=>s.rounds.every(r=>r.coaching==="none"))),
  incomplete:sessions.length-attempted.length};
 const timeByOutcome=Object.fromEntries(["manual","tool"].map(mode=>[mode,Object.fromEntries(["completed","stopped","failed"].map(outcome=>{
  const times=rounds.filter(r=>r.mode===mode&&r.outcome===outcome).map(r=>r.elapsedMs);
  return [outcome,{attempts:times.length,medianMs:median(times)}];
 }))]));
 // Show variant difficulty separately so an imbalanced rotation cannot hide it.
 const byVariant=Object.fromEntries(Object.keys(base).map(variant=>[variant,Object.fromEntries(["manual","tool"].map(mode=>{
  const rs=rounds.filter(r=>r.variant===variant&&r.mode===mode&&r.outcome!=="not-run");
  return [mode,{attempts:rs.length,correct:rs.filter(r=>r.correct).length,
   stoppedOrFailed:rs.filter(r=>r.outcome!=="completed").length,medianElapsedMs:median(rs.map(r=>r.elapsedMs))}];
 }))]));
 return {schema:STUDY_VERSION,sessions:sessions.length,byVariant,sequenceCounts:sequences.map((_,i)=>sessions.filter(s=>s.sequence===i).length),
  experienceCounts:Object.fromEntries(["first","repeat","unknown"].map(x=>[x,sessions.filter(s=>s.experience===x).length])),byMode,pairedOutcomes,timeByOutcome,uncoachedCorrectPairs:paired.length,medianManualMinusToolMs:median(differences),
  medianBySequence:sequences.map((_,i)=>median(paired.filter(s=>s.sequence===i).map(s=>s.rounds.find(r=>r.mode==="manual").elapsedMs-s.rounds.find(r=>r.mode==="tool").elapsedMs))),
  limitation:"Descriptive synthetic task results only. Time differences exclude incorrect, stopped and coached pairs. No field impact or causal effect is established."};
}
