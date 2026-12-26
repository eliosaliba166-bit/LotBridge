// Broad categories for this prototype. "nuts" means tree nuts, and "peanuts"
// is separate. These categories do not replace a complete ingredient review.
export const ALLERGENS=Object.freeze([
 "milk","eggs","fish","crustaceans","nuts","peanuts","wheat","soy","sesame","gluten"
]);
export const isAllergen=value=>ALLERGENS.includes(value);

// A proposal may match a receiver with no recorded exclusions even when
// cross-contact is unknown. Keep that uncertainty visible at handoff.
export function crossContactNotice(lot){
 if(lot?.evidence!=="verified"||lot.crossContact!=="documented"||
    !Array.isArray(lot.crossContactAllergens)||lot.crossContactAllergens.some(a=>!isAllergen(a)))
  return "Cross-contact unknown · lead review required";
 return lot.crossContactAllergens.length
  ?"Recorded cross-contact possibilities: "+lot.crossContactAllergens.join(", ")+" · lead review required"
  :"No cross-contact allergens listed in the record · lead review required";
}

// Wheat and gluten labels overlap. Conservatively block either direction.
export function conflicts(declared,excluded){
 return declared.some(a=>excluded.includes(a)||
  (a==="wheat"&&excluded.includes("gluten"))||
  (a==="gluten"&&excluded.includes("wheat")));
}
