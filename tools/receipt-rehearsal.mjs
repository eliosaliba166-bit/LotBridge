// Reproduce a synthetic receipt reconciliation. Writes JSON to stdout only.
import {getBoard,resetBoard} from '../state.js';
import {makeAudit,digestAudit} from '../audit.js';
import {openReceiptAudit,reconcileReceipts} from '../receipts.js';
resetBoard();
const audit=makeAudit(getBoard());
const opened=await openReceiptAudit({audit,sha256:await digestAudit(audit)});
const first=audit.allocations[0];
const report=reconcileReceipts(opened,[
 {lot:first.lot,need:first.need,received:0,reason:'rejected'},
 {lot:'L-107',need:'R-01',received:3,reason:'rerouted'}
]);
process.stdout.write(JSON.stringify(report,null,2)+'\n');
