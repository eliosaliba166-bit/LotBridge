import {verifyRun} from "./evidence-contract.mjs";
try{console.log(JSON.stringify(verifyRun(),null,2));}
catch(error){console.error(error.message);process.exitCode=1;}
