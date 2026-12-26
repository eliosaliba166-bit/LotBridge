const supported=new Map([
 ["en:gluten","gluten"],["en:milk","milk"],["en:soybeans","soy"],["en:tree-nuts","nuts"],
 ["en:eggs","eggs"],["en:fish","fish"],["en:crustaceans","crustaceans"],
 ["en:peanuts","peanuts"],["peanuts","peanuts"],["en:wheat","wheat"],
 ["en:sesame-seeds","sesame"],["en:sesame","sesame"]
]);
// A public catalogue record cannot establish the condition of a donated lot.
export function inspectLabel(input){
 if(typeof input!=="string"||input.length>100000)throw Error("Label JSON must be under 100,000 characters.");
 let raw;try{raw=JSON.parse(input);}catch{throw Error("Label is not valid JSON.");}
 const p=raw?.product??raw;
 if(!p||typeof p!=="object"||Array.isArray(p)||typeof p.code!=="string"||!/^\d{8,14}$/.test(p.code))throw Error("Provide a product with an 8–14 digit code.");
 const name=typeof p.product_name==="string"?p.product_name.slice(0,100):"Unnamed product";
 const read=(key)=>{
  if(!Array.isArray(p[key])||p[key].some(x=>typeof x!=="string"||x.length>80)||p[key].length>100)return {known:false,tags:[],mapped:[],unmapped:[]};
  const tags=[...new Set(p[key])];
  return {known:tags.length>0,tags,mapped:[...new Set(tags.map(t=>supported.get(t)).filter(Boolean))],unmapped:tags.filter(t=>!supported.has(t))};
 };
 const declared=read("allergens_tags"),traces=read("traces_tags");
 return {code:p.code,name,declared,traces,requiresManualReview:true,
  limitations:["Catalogue data may be incomplete or outdated.","An empty tag list does not establish absence.","Verify the physical label, lot, packaging, recalls and cross-contact with a qualified lead."]};
}
// Selected factual fields from the historical example in the Open Food Facts API repository.
export const exampleLabel=JSON.stringify({product:{code:"737628064502",product_name:"Stir-Fry Rice Noodles",traces_tags:["peanuts"]}},null,2);
