import {parseCapacityRequest,describeCapacityPreview} from './agent-capacity.js';
import {previewCapacityOnBoard} from './capacity-preview.js';
import {answerQuestion} from './questions.js';

// A bounded, deterministic guide for imported records. No model or network calls.
export function runLocalGuide(board,request){
 if(!board?.localOnly)throw Error('Local guide requires an imported scenario');
 const steps=[];
 const finish=answer=>({answer,steps,changed:false,execution:'local rules only'});
 if(typeof request!=='string'||!request.trim()||request.length>500)
  return finish({status:'clarify',answer:'Enter a question of up to 500 characters.',sources:[]});
 const capacity=parseCapacityRequest(request);
 if(capacity){
  if(!board.needs.some(n=>n.id===capacity.need))
   return finish({status:'clarify',answer:'That receiver ID is not in the current draft.',sources:[]});
  const preview=previewCapacityOnBoard(board,capacity.need,capacity.cases);
  steps.push({tool:'preview_capacity',status:'read',arguments:capacity});
  return finish(describeCapacityPreview(preview));
 }
 const answer=answerQuestion(board,request);
 steps.push({tool:'answer_question',status:answer.status==='answered'?'read':'clarification required'});
 return finish(answer);
}
