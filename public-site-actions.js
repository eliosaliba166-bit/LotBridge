import {initial,clone} from './data.js';
import {plan,reasons} from './planner.js';
import {answerQuestion} from './questions.js';
import {previewCapacityOnBoard} from './capacity-preview.js';

// The bridge publishes only the bundled synthetic example. It never reads workspace state.
export function publishedBoard(){
 const b=clone(initial);return {...b,result:plan(b.lots,b.needs,b.day)};
}
export function registerActions(registry){
 const policy={effect:'read',availability:'bridge',callerOrigins:['*']};
 const empty={type:'object',properties:{},additionalProperties:false};
 registry.register({...policy,name:'answer_question',description:'Answer a bounded question about the published synthetic example.',
  inputSchema:{type:'object',properties:{question:{type:'string',maxLength:500}},required:['question'],additionalProperties:false},
  execute:({question})=>answerQuestion(publishedBoard(),question)});
 registry.register({...policy,name:'read_constraints',description:'Read compatibility checks for the published synthetic example.',inputSchema:empty,
  execute:()=>{const b=publishedBoard();return b.lots.flatMap(l=>b.needs.map(n=>({lot:l.id,need:n.id,reasons:reasons(l,n,b.day)})));}});
 registry.register({...policy,name:'preview_capacity',description:'Preview a hypothetical demand change for the published synthetic example.',
  inputSchema:{type:'object',properties:{need:{type:'string',minLength:1,maxLength:40},cases:{type:'integer',minimum:0,maximum:1000}},required:['need','cases'],additionalProperties:false},
  execute:({need,cases})=>{const p=previewCapacityOnBoard(publishedBoard(),need,cases);
   return {id:p.id,cases:p.cases,previous:p.previous,before:p.before,after:p.after,receivers:p.receivers,changed:false};}});
}
