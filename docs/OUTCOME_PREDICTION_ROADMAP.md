# Outcome prediction research track — methodological roadmap

**Status:** research proposal / design scaffold. No patient-level outcome model is trained or validated in this repository.

## 1. Research question before algorithm

A prognostic model must begin with a clinically meaningful estimand, not with an available algorithm. Before accessing data, agree with clinical collaborators on:

- **Target population:** care setting, inclusion/exclusion criteria, and intended users.
- **Index time (T0):** a reproducible moment when every predictor would be available in practice (e.g., first assessment or admission).
- **Outcome:** operational definition, ascertainment source, and handling of competing events.
- **Prediction horizon:** fixed period after T0 (e.g., in-hospital, 30-day, or 90-day outcome).
- **Intended action:** what decision or workflow the estimate could eventually inform, without assuming clinical deployment.

Candidate endpoints for discussion—not selected or validated—include in-hospital deterioration, ICU transfer, 30-day readmission, mortality, or a prespecified functional outcome. The endpoint must be selected with the clinical team and supported by data quality and event counts.

## 2. Cohort and data specification

Create a versioned data dictionary and cohort flow before modeling. For each variable, record definition, units, source, measurement window, missingness, and whether it is available at T0.

Potential predictor domains, subject to clinical justification:
- Demographics and baseline characteristics.
- Comorbidities and prior utilization.
- Initial clinical severity and vital signs.
- Laboratory measurements available at T0.
- Care-process variables only when temporally valid and appropriate.

Prevent temporal leakage: exclude variables recorded after T0, post-outcome interventions, discharge codes, and retrospective labels that reveal the endpoint. Define repeated-measure aggregation windows prospectively.

## 3. Statistical analysis plan

### Baseline model
Use multivariable logistic regression for a fixed binary horizon. Report adjusted coefficients, odds ratios, 95% confidence intervals, and assess non-linearity (e.g., restricted cubic splines) where sample size permits. Consider penalization (ridge / elastic net) if predictor count or collinearity warrants it.

### Alternative models
Compare against a small, prespecified set of models such as gradient-boosted trees. If event timing and censoring matter, use survival analysis (Cox model or another prespecified survival approach) rather than forcing a binary endpoint. Model selection must not be based on the test set.

### Validation
- Split by patient, never by row; account for repeated admissions.
- Prefer temporal validation for deployment-like evaluation; reserve external validation at another site or period when feasible.
- Use bootstrap or cross-validation inside the development data for optimism correction and tuning.
- Keep a final untouched test cohort for the final performance estimate.
- Report event counts and confidence intervals, not only point estimates.

### Performance
- **Discrimination:** ROC-AUC / C-statistic; precision-recall AUC when outcome prevalence is low.
- **Calibration:** calibration plot, calibration-in-the-large/intercept, calibration slope, and Brier score.
- **Threshold-dependent utility:** sensitivity, specificity, PPV, NPV and decision-curve analysis, with thresholds justified by clinical consequences.
- **Subgroups:** evaluate performance and calibration across clinically relevant groups, with adequate sample size and uncertainty.

## 4. Missing data, imbalance, and robustness

Describe missingness by variable and outcome. Choose imputation within each resampling/training fold to avoid leakage; compare complete-case and imputed analyses where appropriate. Do not use synthetic oversampling before the train/test split. If class weighting or resampling is considered, evaluate probability calibration afterward. Perform sensitivity analyses for coding changes, measurement shifts, and site/time distribution shift.

## 5. Minimum reporting and governance

Use TRIPOD+AI as the reporting framework and PROBAST+AI to structure risk-of-bias/applicability assessment. Maintain:
- Protocol and versioned cohort definition.
- Data provenance, access approvals, and privacy/security controls.
- Model card, model registry, code/environment versions, and audit trail.
- Explicit intended-use statement and prohibited uses.
- Clinical review and prospective impact evaluation before any clinical use.

## 6. Proposed staged deliverables

1. **Clinical framing:** agree population, T0, endpoint, horizon, and intended use.
2. **Cohort feasibility:** flow diagram, event prevalence, follow-up completeness, missingness, and predictor availability.
3. **Statistical protocol:** prespecified predictors, sample-size rationale, validation strategy, and analysis plan.
4. **Baseline model:** interpretable logistic or survival model with internal validation.
5. **Model comparison:** add machine-learning comparators only when justified; compare calibration and net benefit, not AUC alone.
6. **External validation:** assess transportability and recalibration needs.
7. **Impact study:** only after adequate validation and governance.

## 7. Questions for the clinical supervisor

- Which outcome is most clinically important and reliably recorded?
- At what point in care should the prediction be generated?
- What horizon would make the prediction actionable?
- Which variables are routinely available at that moment?
- Is there sufficient event count, follow-up, and a second temporal/site cohort?
- What decision would the model support, and what are the harms of false positives and false negatives?

---

**Current dashboard sandbox:** the interactive Outcome Modeling page uses simulated records and a synthetic data-generating process to demonstrate logistic-regression fitting, a held-out split, ROC-AUC, Brier score, confusion matrix, and threshold trade-offs. It is not evidence of performance on any clinical population.
