# Adaptive TDEE methodology

`@bmitdee/adaptive` infers a working TDEE from average logged calorie intake and the slope of body weight over time:

`adaptive TDEE = average intake − (weight trend kg/day × 7,700 kcal/kg)`

The engine:

1. Validates and deduplicates ISO-date records.
2. Selects a 14-, 21-, 28-, 42-day, or full-history window ending on the latest record.
3. Fits ordinary least squares to weight over calendar time.
4. Screens large robust residual outliers using median absolute deviation.
5. Computes calorie and weight coverage over calendar days.
6. Uses a deterministic residual bootstrap for an uncertainty interval.
7. Returns exclusions, coverage, trend fit, quality score, method metadata, and warnings.

The 7,700 kcal/kg value is a simplified short-term calibration convention. Weight includes water, glycogen, gastrointestinal contents, fat, and lean tissue. Logged calorie intake has error. The result is not direct calorimetry or a long-term weight forecast.
