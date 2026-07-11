export interface AdaptiveEntry{date:string;weightKg:number;calories:number;steps?:number|null;note?:string}
export interface AdaptiveOptions{formulaTdee?:number|null;windowDays?:14|21|28|42|"all";bootstrapIterations?:number}
export declare const ADAPTIVE_VERSION:string;
export declare function analyzeAdaptiveTDEE(entries:AdaptiveEntry[],options?:AdaptiveOptions):any;
export declare function generateSyntheticScenario(options?:Record<string,unknown>):any;
