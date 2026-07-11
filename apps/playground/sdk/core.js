export const CORE_VERSION = "1.0.0";
export const FORMULA_VERSIONS = Object.freeze({
  "mifflin-st-jeor": "1.0.0",
  "katch-mcardle": "1.0.0",
  "revised-harris-benedict": "1.0.0",
  "bmi": "1.0.0",
  "healthy-weight": "1.0.0",
  "macro-energy": "1.0.0",
  "calorie-deficit": "1.0.0"
});
export const ACTIVITY_MULTIPLIERS = Object.freeze({
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  heavy: 1.725,
  athlete: 1.9
});
const KG_PER_LB = 0.45359237;
const CM_PER_IN = 2.54;
const round = (value, decimals = 2) => {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
};
function finite(value, name) {
  const number = Number(value);
  if (!Number.isFinite(number)) throw new TypeError(`${name} must be a finite number.`);
  return number;
}
function between(value, min, max, name) {
  const number = finite(value, name);
  if (number < min || number > max) throw new RangeError(`${name} must be between ${min} and ${max}.`);
  return number;
}
function sexValue(value) {
  const sex = String(value || "").toLowerCase();
  if (sex !== "male" && sex !== "female") throw new RangeError('sex must be "male" or "female".');
  return sex;
}
function meta(formula, assumptions = [], warnings = []) {
  return { package: "@bmitdee/core", packageVersion: CORE_VERSION, formula, formulaVersion: FORMULA_VERSIONS[formula], assumptions, warnings };
}
export function convertWeight(value, from, to) {
  const number = finite(value, "value");
  if (from === to) return number;
  if (from === "lb" && to === "kg") return number * KG_PER_LB;
  if (from === "kg" && to === "lb") return number / KG_PER_LB;
  throw new RangeError('weight units must be "kg" or "lb".');
}
export function convertHeight(value, from, to) {
  const number = finite(value, "value");
  if (from === to) return number;
  if (from === "in" && to === "cm") return number * CM_PER_IN;
  if (from === "cm" && to === "in") return number / CM_PER_IN;
  throw new RangeError('height units must be "cm" or "in".');
}
export function calculateBMI(input) {
  const weightKg = between(input.weightKg, 20, 500, "weightKg");
  const heightCm = between(input.heightCm, 80, 260, "heightCm");
  const value = weightKg / ((heightCm / 100) ** 2);
  const category = value < 18.5 ? "underweight" : value < 25 ? "healthy-weight" : value < 30 ? "overweight" : "obesity";
  return { value: round(value, 2), unit: "kg/m²", category, inputsUsed: { weightKg, heightCm }, ...meta("bmi", ["Adult BMI categories are screening categories, not a diagnosis."]) };
}
export function calculateBMR(input) {
  const sex = sexValue(input.sex);
  const age = between(input.age, 15, 100, "age");
  const weightKg = between(input.weightKg, 25, 350, "weightKg");
  const heightCm = between(input.heightCm, 120, 230, "heightCm");
  const bodyFat = input.bodyFatPercentage == null || input.bodyFatPercentage === "" ? null : between(input.bodyFatPercentage, 3, 60, "bodyFatPercentage");
  let formula = input.formula || "auto";
  if (formula === "auto") formula = bodyFat == null ? "mifflin-st-jeor" : "katch-mcardle";
  let value, leanMassKg = null;
  const assumptions = [];
  if (formula === "mifflin-st-jeor") {
    value = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
  } else if (formula === "katch-mcardle") {
    if (bodyFat == null) throw new RangeError("bodyFatPercentage is required for Katch-McArdle.");
    leanMassKg = weightKg * (1 - bodyFat / 100);
    value = 370 + 21.6 * leanMassKg;
    assumptions.push("Body-fat percentage accuracy directly affects the result.");
  } else if (formula === "revised-harris-benedict") {
    value = sex === "male"
      ? 88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * age
      : 447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.330 * age;
  } else {
    throw new RangeError("Unsupported BMR formula.");
  }
  return {
    value: round(value, 2), unit: "kcal/day", formula, leanMassKg: leanMassKg == null ? null : round(leanMassKg, 3),
    inputsUsed: { sex, age, weightKg, heightCm, bodyFatPercentage: bodyFat },
    ...meta(formula, assumptions, ["BMR equations estimate resting energy needs; they do not directly measure metabolism."])
  };
}
export function calculateTDEE(input) {
  const activityMultiplier = between(input.activityMultiplier, 1.0, 2.5, "activityMultiplier");
  const bmr = calculateBMR(input);
  return {
    value: round(bmr.value * activityMultiplier, 2), unit: "kcal/day", formula: bmr.formula,
    formulaVersion: bmr.formulaVersion, package: bmr.package, packageVersion: bmr.packageVersion,
    bmr: bmr.value, activityMultiplier, inputsUsed: { ...bmr.inputsUsed, activityMultiplier },
    assumptions: [...bmr.assumptions, "The activity multiplier represents average total daily activity."],
    warnings: [...bmr.warnings, "Treat TDEE as a starting estimate and calibrate against longitudinal data when appropriate."]
  };
}
export function compareTDEEFormulas(input) {
  const formulas = ["mifflin-st-jeor", "revised-harris-benedict"];
  if (input.bodyFatPercentage != null && input.bodyFatPercentage !== "") formulas.push("katch-mcardle");
  const results = formulas.map(formula => calculateTDEE({ ...input, formula }));
  const values = results.map(result => result.value);
  return {
    results,
    minimum: Math.min(...values), maximum: Math.max(...values), spread: round(Math.max(...values) - Math.min(...values), 2),
    unit: "kcal/day", package: "@bmitdee/core", packageVersion: CORE_VERSION,
    warning: "Formula agreement does not make an estimate a direct metabolic measurement."
  };
}
export function calculateHealthyWeightRange(input) {
  const heightCm = between(input.heightCm, 100, 250, "heightCm");
  const lowerBMI = input.lowerBMI == null ? 18.5 : between(input.lowerBMI, 10, 40, "lowerBMI");
  const upperBMI = input.upperBMI == null ? 24.9 : between(input.upperBMI, lowerBMI, 60, "upperBMI");
  const square = (heightCm / 100) ** 2;
  const lowerKg = lowerBMI * square;
  const upperKg = upperBMI * square;
  return {
    lowerKg: round(lowerKg, 2), upperKg: round(upperKg, 2),
    lowerLb: round(convertWeight(lowerKg, "kg", "lb"), 2), upperLb: round(convertWeight(upperKg, "kg", "lb"), 2),
    lowerBMI, upperBMI, heightCm,
    ...meta("healthy-weight", ["Uses adult BMI boundaries as a screening reference."], ["This is not an individualized ideal-weight recommendation."])
  };
}
export function calculateMacros(input) {
  const calories = between(input.calories, 500, 10000, "calories");
  const presets = {
    moderate: { protein: 0.30, fat: 0.35, carbs: 0.35 },
    lowerCarb: { protein: 0.40, fat: 0.40, carbs: 0.20 },
    higherCarb: { protein: 0.30, fat: 0.20, carbs: 0.50 }
  };
  const split = input.split || presets[input.preset || "moderate"];
  if (!split) throw new RangeError("Unknown macro preset.");
  const protein = between(split.protein, 0, 1, "protein share");
  const fat = between(split.fat, 0, 1, "fat share");
  const carbs = between(split.carbs, 0, 1, "carbohydrate share");
  const total = protein + fat + carbs;
  if (Math.abs(total - 1) > 0.0001) throw new RangeError("Macro shares must total 1.0.");
  return {
    calories, preset: input.preset || "custom", split: { protein, fat, carbs },
    grams: { protein: round(calories * protein / 4, 1), fat: round(calories * fat / 9, 1), carbs: round(calories * carbs / 4, 1) },
    ...meta("macro-energy", ["Protein and carbohydrate use 4 kcal/g; fat uses 9 kcal/g."], ["Macro targets are planning estimates, not individualized clinical nutrition prescriptions."])
  };
}
export function calculateCalorieDeficit(input) {
  const tdee = between(input.tdee, 800, 7000, "tdee");
  const floorCalories = input.floorCalories == null ? 1200 : between(input.floorCalories, 500, 4000, "floorCalories");
  let requestedDeficit;
  if (input.deficitCalories != null) requestedDeficit = between(input.deficitCalories, 0, 3000, "deficitCalories");
  else if (input.deficitPercent != null) requestedDeficit = tdee * between(input.deficitPercent, 0, 0.7, "deficitPercent");
  else requestedDeficit = 500;
  const uncappedTarget = tdee - requestedDeficit;
  const targetCalories = Math.max(floorCalories, uncappedTarget);
  const appliedDeficit = tdee - targetCalories;
  return {
    tdee, requestedDeficit: round(requestedDeficit, 2), appliedDeficit: round(appliedDeficit, 2), targetCalories: round(targetCalories, 2),
    floorApplied: targetCalories !== uncappedTarget, unit: "kcal/day",
    ...meta("calorie-deficit", ["A static energy-gap estimate does not model long-term metabolic adaptation."], ["Avoid large calorie changes based only on a calculator output."])
  };
}
export function calculateAll(input) {
  const tdee = calculateTDEE(input);
  const bmi = calculateBMI(input);
  const healthyWeight = calculateHealthyWeightRange(input);
  return { bmi, bmr: calculateBMR(input), tdee, healthyWeight, formulaComparison: compareTDEEFormulas(input) };
}
