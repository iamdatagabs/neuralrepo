# Domain generalization and drift monitoring

**Status:** methodological guidance and synthetic dashboard sandbox. No hospital feed or production model monitoring is connected.

## 1. Separate the questions

- **Covariate shift:** the feature distribution changes, P(X).
- **Label shift:** outcome prevalence changes, P(Y).
- **Concept drift:** the conditional relationship changes, P(Y | X).
- **Data quality drift:** schema, missingness, units, acquisition or coding changes.

These phenomena can coexist. A feature-distribution alert does not prove concept drift or model degradation.

## 2. Reference and target domains

Define a versioned reference population and a current target window. Record site, period, inclusion criteria, modality, scanner/acquisition protocol, preprocessing, measurement units and label definition. Compare like with like; account for seasonality and changes in clinical workflow.

## 3. Unlabelled monitoring

Monitor schema validity, missingness, out-of-range values, feature distributions, acquisition metadata and site mix. PSI and Kolmogorov–Smirnov distance can be descriptive signals for numeric variables, but their interpretation depends on binning, sample size and feature type. Use appropriate methods for categorical, ordinal and high-dimensional imaging data. Predefine alert thresholds and minimum sample sizes.

## 4. Label-dependent monitoring

When reliable outcomes become available, reassess discrimination, calibration, Brier score, threshold-specific errors, subgroup performance and clinical utility. Concept drift cannot be confirmed from P(X) alone; it requires labels or a defensible proxy for the outcome relationship. Check label delay, ascertainment changes and outcome-definition drift.

## 5. Domain generalization and external validation

A different hospital, scanner or population is not automatically an external validation cohort. Prespecify the target domain, freeze the model and preprocessing, prevent patient overlap, evaluate without tuning on the target test set, report uncertainty and investigate subgroup heterogeneity. If adaptation or recalibration is performed, use a separate adaptation sample and retain an untouched evaluation cohort.

## 6. Response to alerts

1. Verify data pipeline, units, schema and acquisition changes.
2. Confirm the alert is not a sampling fluctuation or seasonality artifact.
3. Review labels and outcome ascertainment when available.
4. Quantify model performance and calibration in a properly sampled labelled cohort.
5. Consider recalibration, adaptation or retraining only with a prespecified protocol, governance approval and independent evaluation.
6. Document decisions, versions, owners and rollback criteria.

## 7. Dashboard sandbox

The Domain Drift Lab generates two synthetic domains and exposes a feature mean displacement and a conditional outcome offset. It illustrates PSI, empirical KS distance and the distinction between covariate and concept drift. It does not ingest real data, monitor deployment or establish a clinical alert threshold.
