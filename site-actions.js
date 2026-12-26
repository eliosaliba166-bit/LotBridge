import {answerQuestion} from "./questions.js";
import { getPublicBoard, checkPair, previewCapacity } from "./state.js";
import { reasons } from "./planner.js";
export function registerActions(registry){
 registry.register({name:'preview_capacity',description:'Preview a hypothetical receiver demand change without modifying the proposal.',effect:'read',
  inputSchema:{type:'object',properties:{need:{type:'string',minLength:1,maxLength:40},cases:{type:'integer',minimum:0,maximum:1000}},required:['need','cases'],additionalProperties:false},
  execute:({need,cases})=>{getPublicBoard();const p=previewCapacity(need,cases);return {id:p.id,cases:p.cases,previous:p.previous,before:p.before,after:p.after,receivers:p.receivers,changed:false};}});
 registry.register({name:"answer_question",description:"Answer a bounded allocation question using recorded facts. Provide the user's question verbatim.",effect:"read",inputSchema:{type:"object",properties:{question:{type:"string",maxLength:500}},required:["question"],additionalProperties:false},execute:({question})=>answerQuestion(getPublicBoard(),question)});
 registry.register({name:"read_board",description:"Read the current synthetic lots, receiver requirements and allocation plan.",effect:"read",inputSchema:{type:"object",properties:{},additionalProperties:false},execute:()=>getPublicBoard()});
 registry.register({name:"check_pair",description:"Check a lot and receiver against the recorded allocation policy.",effect:"read",inputSchema:{type:"object",properties:{lot:{type:"string"},need:{type:"string"}},required:["lot","need"],additionalProperties:false},execute:({lot,need})=>{getPublicBoard();return checkPair(lot,need);}});
 registry.register({name:"read_constraints",description:"Read the compatibility matrix and reasons for each source and receiver pair.",effect:"read",inputSchema:{type:"object",properties:{},additionalProperties:false},execute:()=>{const b=getPublicBoard();return b.lots.flatMap(l=>b.needs.map(n=>({lot:l.id,need:n.id,reasons:reasons(l,n,b.day)})));}});
}
export const register=registerActions;
export default registerActions;

