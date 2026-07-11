// @ts-nocheck
#!/usr/bin/env node
import fs from "node:fs/promises";
import process from "node:process";
import {calculateBMI,calculateBMR,calculateTDEE,calculateMacros,calculateHealthyWeightRange,calculateCalorieDeficit,compareTDEEFormulas} from "../../core/dist/index.js";
import {analyzeAdaptiveTDEE,generateSyntheticScenario} from "../../adaptive/dist/index.js";
const commands={bmi:calculateBMI,bmr:calculateBMR,tdee:calculateTDEE,macros:calculateMacros,"healthy-weight":calculateHealthyWeightRange,deficit:calculateCalorieDeficit,compare:compareTDEEFormulas,adaptive:(input)=>analyzeAdaptiveTDEE(input.entries||input.history||[],input.options||{}),synthetic:generateSyntheticScenario};
async function readInput(file){if(file)return JSON.parse(await fs.readFile(file,"utf8"));let text="";for await(const chunk of process.stdin)text+=chunk;return text.trim()?JSON.parse(text):{}}
const[, ,command,file]=process.argv;if(!command||command==="help"||!commands[command]){console.log("Usage: bmitdee <bmi|bmr|tdee|macros|healthy-weight|deficit|compare|adaptive|synthetic> [input.json]\nJSON may also be piped through stdin.");process.exit(command&&command!=="help"?1:0)}
try{const input=await readInput(file),result=commands[command](input);console.log(JSON.stringify(result,null,2))}catch(error){console.error(JSON.stringify({ok:false,error:error.message},null,2));process.exit(1)}
