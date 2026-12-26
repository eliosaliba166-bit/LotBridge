import {answerQuestion} from './questions.js';
import {parseCapacityRequest} from './agent-capacity.js';

// Route only supported, read-only questions. The model still creates the call.
// Other requests retain the runtime's automatic tool selection.
export function installQuestionRouting(client,boardProvider){
 if(!client||typeof client.chat!=='function')throw Error('Model client is unavailable.');
 const original=client.chat,run=original.bind(client),state={guided:false};
 client.chat=async options=>{
  const user=options.messages?.at(-1),available=options.tools?.some(t=>t.function?.name==='website_answer_question');
  const capacity=user?.role==='user'?parseCapacityRequest(user.content):null;
  if(capacity&&options.tools?.some(t=>t.function?.name==='website_preview_capacity')){
   state.guided=true;return run({...options,toolChoice:'website_preview_capacity'});
  }
  if(user?.role==='user'&&available&&answerQuestion(boardProvider(),user.content).status==='answered'){
   state.guided=true;
   return run({...options,toolChoice:'website_answer_question'});
  }
  return run(options);
 };
 return {state,restore:()=>{client.chat=original;}};
}

export function hasMatchingQuestionRead(spans,question){
 return [...spans].some(s=>s.kind==='tool'&&s.tool==='website_answer_question'&&s.status==='ok'&&
  s.args?.question===question&&typeof s.resultPreview==='string'&&s.resultPreview.length>0&&!s.resultPreview.startsWith('Error:'));
}
