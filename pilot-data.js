const choices={task:["held-lot","blocked-pair","receiver"],experience:["first","repeat","unknown"],device:["desktop","tablet","phone","unknown"],outcome:["completed","stopped","failed"],coaching:["none","some","unknown"]};
export function makeAttempt(fields,elapsedMs){
 if(fields.consent!==true)throw Error("Consent is required.");
 if(!Number.isSafeInteger(elapsedMs)||elapsedMs<0)throw Error("A valid timed attempt is required.");
 for(const [key,values] of Object.entries(choices))if(!values.includes(fields[key]))throw Error("Invalid "+key);
 return {task:fields.task,experience:fields.experience,device:fields.device,outcome:fields.outcome,coaching:fields.coaching,elapsedMs,consent:true};
}

