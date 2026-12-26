import {getBoard,resetBoard} from '../state.js';
import {makeAudit,digestAudit} from '../audit.js';
import {openReceiptAudit,reconcileReceipts} from '../receipts.js';
import {supplementBalances,buildSupplement} from '../supplement.js';
import {reviewHistory,historyExample} from '../history-review.js';

resetBoard();
const audit=makeAudit(getBoard()),opened=await openReceiptAudit({audit,sha256:await digestAudit(audit)});
const first=audit.allocations[0],received=first.cases-10;
const report=reconcileReceipts(opened,[{lot:first.lot,need:first.need,received,reason:'partial'}]);
const closedPairs=[{lot:first.lot,need:first.need}];
const before=supplementBalances(opened,report),after=supplementBalances(opened,report,closedPairs);
const available=after.lots.find(l=>l.id===first.lot).remaining;
const draft=buildSupplement(opened,report,{closedPairs,confirmedStock:[{lot:first.lot,cases:available}],day:audit.planningDate});
const end=Date.parse(audit.planningDate+'T00:00:00Z')-86400000;
const date=n=>new Date(n).toISOString().slice(0,10);
const history=reviewHistory(draft,{table:historyExample(draft),start:date(end-29*86400000),end:date(end),kind:'synthetic'});
console.log(JSON.stringify({evidenceKind:'synthetic-rehearsal',originalProposalSha256:opened.sha256,
 firstPair:{lot:first.lot,need:first.need,proposed:first.cases,reported:received},
 lotBeforeClosure:before.lots.find(l=>l.id===first.lot),lotAfterClosure:after.lots.find(l=>l.id===first.lot),
 confirmedAvailable:available,additionalProposed:draft.allocated,allocations:draft.allocations,
 historicalReview:history,limits:['All quantities and history are invented for a test.',
 'No receipt, delivery or operational outcome was observed.']},null,2));
