// Broad routing categories. Exact item requirements remain a separate check.
export const CATEGORIES=Object.freeze(["Grains","Pulses","Vegetables","Fruit","Protein","Dairy","Oils"]);
export const isCategory=value=>CATEGORIES.includes(value);
export const isReceiverCategory=value=>value==="Any"||isCategory(value);
