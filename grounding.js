import {answerQuestion} from './questions.js';
import {hasMatchingQuestionRead} from './question-routing.js';
import {parseCapacityRequest,matchingCapacityRead,describeCapacityPreview} from './agent-capacity.js';
import {previewCapacityOnBoard} from './state.js';

// A read establishes tool activity, not the truth of the model's prose.
export function hasLocalRead(spans) {
  const reads = new Set(["website_answer_question", "website_read_board", "website_check_pair", "website_read_constraints"]);
  return [...spans].some(s => s.kind === "tool" && s.status === "ok" && reads.has(s.tool)
    && typeof s.resultPreview === "string" && s.resultPreview.length > 0 && !s.resultPreview.startsWith("Error:"));
}

// Produce the displayed answer from current records and the original question.
// Model text is never used as evidence or passed through to this result.
export function groundedDisplay(board, question, spans, {questionReadOnly=false}={}) {
  const capacity=parseCapacityRequest(question);
  if(capacity){
    if(!matchingCapacityRead(spans,capacity))return {status:'unread'};
    try{return {status:'verified',answer:describeCapacityPreview(previewCapacityOnBoard(board,capacity.need,capacity.cases))};}
    catch{return {status:'unsupported',answer:{answer:'Unknown receiver or invalid capacity.',sources:[]}};}
  }
  if (!(questionReadOnly?hasMatchingQuestionRead(spans,question):hasLocalRead(spans))) return {status:'unread'};
  const answer=answerQuestion(board,question);
  if (answer.status!=='answered') return {status:'unsupported',answer};
  return {status:'verified',answer};
}
