# BMITDEE JavaScript Platform

Transparent, deterministic health-calculation utilities, an explainable adaptive TDEE engine, accessible Web Components, and a small command-line interface.

**Live developer hub:** https://www.bmitdee.com/developers/  
**Interactive playground:** https://www.bmitdee.com/developers/playground/  
**Methodology:** https://www.bmitdee.com/developers/documentation/

> Educational/general-wellness software. Results are estimates, not medical diagnosis or treatment.

## Packages

| Package | Version | Purpose |
|---|---:|---|
| `@bmitdee/core` | 1.0.0 | BMI, BMR, TDEE, macros, healthy-weight ranges, calorie deficits, conversions |
| `@bmitdee/adaptive` | 0.1.0 | Estimate a working TDEE from longitudinal calorie and weight records |
| `@bmitdee/elements` | 0.1.0 | Framework-independent accessible calculator Web Components |
| `@bmitdee/cli` | 0.1.0 | Run core and adaptive calculations from JSON files or stdin |

## Thirty-second example

```js
import { calculateTDEE } from "@bmitdee/core";

const result = calculateTDEE({
  sex: "male",
  age: 35,
  heightCm: 178,
  weightKg: 82,
  activityMultiplier: 1.55
});

console.log(result.value); // 2731.88 kcal/day
console.log(result.formula); // mifflin-st-jeor
```

## Adaptive example

```js
import { analyzeAdaptiveTDEE } from "@bmitdee/adaptive";

const result = analyzeAdaptiveTDEE(history, {
  formulaTdee: 2430,
  windowDays: 28,
  bootstrapIterations: 400
});
```

The engine reports the selected records, excluded outliers, calorie and weight coverage, estimated weekly weight trend, adaptive TDEE, deterministic uncertainty interval, data-quality score, and warnings.

## Web Component example

```html
<script type="module" src="./packages/elements/dist/index.js"></script>
<bmitdee-tdee-calculator units="metric"></bmitdee-tdee-calculator>
```

No component sends user inputs anywhere. Host applications may listen for the `bmitdee-result` event.

## Development

```bash
npm install
npm run check
npm run typecheck
npm run build
```

The committed `dist/` modules are dependency-free and can be tested without an install:

```bash
node --test tests/*.test.mjs
```

## Design principles

- Deterministic and explainable outputs
- Explicit units, formulas, versions, assumptions, and warnings
- No hidden network requests
- Browser and Node.js compatibility
- Accessible, progressively enhanced interfaces
- Public test vectors and synthetic scenarios
- Conservative general-wellness wording

## Citation

See [`CITATION.cff`](CITATION.cff). When citing a calculation, include the package name, package version, formula name, and formula version returned in the output.

## Security and privacy

See [`SECURITY.md`](SECURITY.md). Never submit production credentials, user records, private analytics, or personal health histories to issues.

## License

MIT. Formula references and source attributions are documented separately; the license does not override third-party data terms.
