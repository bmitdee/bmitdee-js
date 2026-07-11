export type Sex="male"|"female"; export type BMRFormula="auto"|"mifflin-st-jeor"|"katch-mcardle"|"revised-harris-benedict";
export interface PersonInput{sex:Sex;age:number;weightKg:number;heightCm:number;bodyFatPercentage?:number|null;formula?:BMRFormula}
export interface TDEEInput extends PersonInput{activityMultiplier:number}
export declare const CORE_VERSION:string; export declare const FORMULA_VERSIONS:Readonly<Record<string,string>>; export declare const ACTIVITY_MULTIPLIERS:Readonly<Record<string,number>>;
export declare function convertWeight(value:number,from:"kg"|"lb",to:"kg"|"lb"):number;
export declare function convertHeight(value:number,from:"cm"|"in",to:"cm"|"in"):number;
export declare function calculateBMI(input:{weightKg:number;heightCm:number}):any;
export declare function calculateBMR(input:PersonInput):any;
export declare function calculateTDEE(input:TDEEInput):any;
export declare function compareTDEEFormulas(input:TDEEInput):any;
export declare function calculateHealthyWeightRange(input:{heightCm:number;lowerBMI?:number;upperBMI?:number}):any;
export declare function calculateMacros(input:{calories:number;preset?:"moderate"|"lowerCarb"|"higherCarb";split?:{protein:number;fat:number;carbs:number}}):any;
export declare function calculateCalorieDeficit(input:{tdee:number;deficitCalories?:number;deficitPercent?:number;floorCalories?:number}):any;
export declare function calculateAll(input:TDEEInput):any;
