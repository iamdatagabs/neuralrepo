# Model card — Brain Tumor MRI experiment

**Version:** 1.1  
**Review date:** 2026-12-13  
**Repository:** `iamdatagabs/neuralrepo`  
**Experiment:** `experiments/braintumor/`  
**Maturity:** Exploratory research — not for clinical use

## Summary

This model card describes one image-classification experiment using the public Brain MRI Images for Brain Tumor Detection dataset referenced in the experiment README. The task is binary classification of images labelled `NORMAL` and `TUMOR`.

This is not a multimodal clinical model. The repository does not provide evidence for a model combining clinical video, physiological telemetry, ECG, SpO2, or blood pressure. Such modalities and associated performance claims are therefore not attributed to this experiment.

## Intended use

- Reproducible experimentation and education in medical-image machine learning.
- Inspection of model-training artifacts, aggregate metrics, and exploratory Grad-CAM visualizations.
- Method development that may motivate separately designed and independently validated studies.

**Out of scope:** diagnosis, triage, screening, prognosis, treatment selection, clinical decision support, or deployment in patient care.

## Data

- **Source:** Brain MRI Images for Brain Tumor Detection, referenced in `experiments/braintumor/README.md`.
- **Task labels:** NORMAL and TUMOR, inherited from the source dataset.
- **Exploratory dataset audit:** 171 images (86 labelled TUMOR and 85 labelled NORMAL), as documented in `experiments/braintumor/results/VISUAL_AUDIT.md`.
- **Data split:** the experiment configuration records `test_size: 0.3` and `val_size: 0.2`; the exact split semantics and sample-level partition manifest should be verified before treating the metrics as a reproducible held-out evaluation.
- **Licensing:** the repository's MIT license does not apply to the third-party images. See `experiments/braintumor/DATASET_LICENSE.md`.

No patient-level metadata, clinical outcomes, or hospital-origin external cohort are documented for this experiment.

## Model and reported results

The experiment compares a CNN baseline with EfficientNetB3 transfer learning. The values below are transcribed from `experiments/braintumor/results/model_comparison.csv`.

| Model | Accuracy | Precision | Recall | F1-score | ROC-AUC |
|---|---:|---:|---:|---:|---:|
| CNN Baseline | 0.6154 | 0.5833 | 0.8077 | 0.6774 | 0.6243 |
| EfficientNetB3 (TL) | 0.8846 | 0.8571 | 0.9231 | 0.8889 | 0.9556 |

These are experiment-reported metrics, not estimates of clinical performance. The result file alone does not establish the independence of the test set, confidence intervals, calibration, robustness, or generalization to other scanners, institutions, or populations.

## Explainability

The repository includes Grad-CAM visualizations. These are exploratory activation maps and must not be interpreted as proof that the model relies on clinically meaningful features, as causal explanations, or as evidence of faithful reasoning.

## Limitations and risks

- Small, curated dataset; limited representation of real-world clinical and acquisition variability.
- No external validation across institutions, scanners, or populations is documented.
- The relationship between the CSV metrics and the evaluation figure's confusion matrices requires reconciliation. The visual audit notes that the displayed matrices each sum to 52 observations; the split and evaluation protocol should be documented before further performance claims.
- Potential image-level or source-level leakage must be excluded by documenting the split procedure and ensuring related images do not cross partitions.
- No calibration, prospective evaluation, clinical utility, or subgroup fairness assessment is documented.
- Dataset labels may not represent a complete clinical reference standard.

## Governance and status

- **Clinical validation:** not performed.
- **Approved for clinical use:** no.
- **Human oversight:** required for any future research interpretation; this does not make the system suitable for clinical use.
- **Release status:** experimental research artifact only.

Before any stronger performance claim, publish the exact split manifest or reproducible split seed, reconcile evaluation counts, report uncertainty and error analysis, and conduct an appropriately designed external validation. Do not use this model to make decisions about individual patients.
