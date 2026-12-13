# Brain Tumor MRI — metrics and evaluation audit

**Review date:** 2026-12-13  
**Scope:** historical CSV metrics, configured split and visual-audit notes. No model retraining or independent evaluation was performed.

## 1. Source metrics

| Model | Accuracy | Precision | Recall | F1 | ROC-AUC |
|---|---:|---:|---:|---:|---:|
| CNN Baseline | 0.6154 | 0.5833 | 0.8077 | 0.6774 | 0.6243 |
| EfficientNetB3 (TL) | 0.8846 | 0.8571 | 0.9231 | 0.8889 | 0.9556 |

Source: [model_comparison.csv](model_comparison.csv).

## 2. Arithmetic consistency check

The dataset audit records 171 images and the training configuration holds out 30% for testing. A test subset of 52 images is compatible with that fraction after integer rounding (171 × 0.30 = 51.3).

The rounded metrics are also arithmetically compatible with 52 evaluation observations and 26 positive-labelled observations. For example, EfficientNetB3 is compatible with 46/52 correct predictions, 24/26 positive-class sensitivity and 24/28 positive predictive value. CNN Baseline is compatible with 32/52 correct predictions, 21/26 sensitivity and 21/36 positive predictive value.

This is a consistency check based on rounded aggregate metrics, **not a reconstruction or verification of the original confusion matrices**. The source CSV does not contain sample-level predictions, exact test membership, or a machine-readable confusion matrix. The visual audit notes that the displayed matrices sum to 52, consistent with the configured test fraction.

## 3. What is and is not established

- [x] Recorded metrics are internally compatible with a 52-image evaluation set at displayed precision.
- [x] Configured split is stratified at image level with a 30% test fraction.
- [ ] Exact test-set membership is versioned.
- [ ] Patient identifiers or group IDs are available to verify patient-level separation.
- [ ] Independent external validation has been completed.
- [ ] Historical metrics have been reproduced from a preserved checkpoint and exact dataset snapshot.

The current training script uses image paths and labels only. It cannot guarantee that images from the same person are isolated between partitions. Do not describe this evaluation as patient-independent.

## 4. Reporting policy

Until a fresh run is produced with preserved run bundle and versioned data snapshot:
1. Label these values as historical experiment-reported metrics.
2. Do not claim the audit has reproduced model performance.
3. Do not use the values as clinical performance estimates.
4. Preserve the limitation that the dataset is small, source-specific and lacks documented external validation.
5. Publish only reviewed aggregate metadata; never expose raw images, sample-level predictions, patient identifiers, local paths or model checkpoints through the dashboard exporter.

## 5. Next reproducibility actions

- Run the integrated tracker against a frozen dataset snapshot.
- Preserve dataset_manifest.json, config.yaml, metrics.json, metrics.csv, run_metadata.json, model artifact hash and SHA256SUMS in approved research storage.
- Review and manually promote only non-sensitive aggregate metadata into registry/runs/public_runs.json.
- If legitimate patient/group identifiers become available, implement grouped splitting before any claim of patient-level independence.
- Record external validation as a separate study with its own dataset provenance and protocol.
