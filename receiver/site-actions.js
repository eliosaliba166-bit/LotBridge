export function registerActions(registry){
 registry.register({name:"read_profile",description:"Read the public synthetic receiving capacity and restrictions.",effect:"read",availability:"bridge",callerOrigins:["*"],inputSchema:{type:"object",properties:{},additionalProperties:false},execute:async()=>{const r=await fetch(new URL("./availability.json",import.meta.url),{credentials:"omit"});if(!r.ok)throw Error("Receiver profile unavailable");return r.json();}});
}

