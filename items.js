// Operator-defined exact item codes. Codes do not describe ingredients or
// establish equivalence between products.
export const validItemCode=s=>typeof s==="string"&&/^[a-z0-9][a-z0-9_-]{0,39}$/.test(s);
export const validAcceptedItems=a=>Array.isArray(a)&&a.length<=30&&a.every(validItemCode)&&new Set(a).size===a.length;
