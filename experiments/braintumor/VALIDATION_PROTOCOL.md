# Brain Tumor MRI — validation protocol and reproducibility record

**Status:** retrospective documentation of the repository pipeline; not a prospectively registered clinical protocol.  
**Last reviewed:** 2026-12-13  
**Task:** binary image classification using source labels NORMAL / TUMOR.

## 1. Data provenance

- Dataset: [Brain MRI Images for Brain Tumor Detection](https://www.kaggle.com/datasets/navoneel/brain-mri-images-for-brain-tumor-detection), credited to Navoneel Chakrabarty.
- The model card records 171 images (86 TUMOR; 85 NORMAL).
- Download and licensing caveats: [DATASET_LICENSE.md](DATASET_LICENSE.md).
- The dataset must be obtained from its source; do not commit source images or identifiable clinical images to this repository.

## 2. Pipeline settings currently recorded in `configs/config.yaml`

| Setting | Recorded value |
|---|---:|
| Random seed | 42 |
| Image size | 224 × 224 |
| Batch size | 32 |
| Test fraction | 0.30 |
| Validation fraction of the remaining training pool | 0.20 |
| Initial training epochs | 30 |
| Fine-tuning epochs | 20 |
| Fine-tuning | Enabled |
| Unfrozen EfficientNet layers | 30 |
| Model selection | EfficientNet |

The training script performs a stratified image-level split with `train_test_split`: first 30% is held out for testing; then 20% of the remaining 70% is assigned to validation. This corresponds approximately to 56% train, 14% validation and 30% test, subject to integer rounding and class stratification.

## 3. Critical limitations of the current evaluation design

- **Image-level, not patient-level split:** the available pipeline uses image paths and labels, with no patient/group identifier. It therefore cannot establish that images from the same person are isolated across partitions.
- **No external validation:** the recorded test split comes from the same public dataset source.
- **Small sample:** the model card records only 171 images.
- **Historical metrics:** the values in [the model card](../../docs/model-cards/brain-tumor-mri.md) are transcribed from existing experiment records; this document does not claim a fresh rerun.
- **Threshold and calibration:** the current record does not establish a prespecified clinical threshold or calibrated probabilities.
- **Reproducibility gap:** the random seed and configuration are recorded, but the exact dataset snapshot, file-level manifest, package lock, hardware/runtime, and trained weight hashes are not yet captured in a complete run artifact.

Consequently, the reported metrics should be interpreted as exploratory performance on a small image-level split, not as independent patient-level or clinical generalization evidence.

## 4. Metrics reconciliation update (2026-12-13)

The historical CSV metrics are arithmetically compatible with a 52-image test subset, consistent with a 30% holdout from 171 images after integer rounding. This does not recover exact test membership or establish patient-level independence. The detailed check and its limits are in [results/METRICS_AUDIT.md](results/METRICS_AUDIT.md). The historical results remain distinct from any future run produced by the automated experiment tracker.

## 5. Recommended next evaluation version

Before presenting a new result as a validation improvement:

1. Obtain documented patient identifiers or grouping metadata, if legitimately available. If not, explicitly state that patient-level separation cannot be guaranteed.
2. Freeze and version the dataset snapshot; store a non-identifying manifest with relative file path, label, file hash, and source/version information. Do not publish patient identifiers or sensitive metadata.
3. Separate training, validation and test data before any augmentation. Fit preprocessing and tuning steps only on training data; use validation data for model selection.
4. Keep the test set untouched until the final evaluation. For comparisons, use the same split and report uncertainty.
5. Record accuracy, sensitivity, specificity, precision, F1, ROC-AUC and PR-AUC as appropriate, with confidence intervals and confusion matrix. Add calibration metrics only when probability outputs and sample size support meaningful estimates.
6. Report subgroup performance only when valid subgroup metadata and adequate sample sizes exist; otherwise mark it unavailable.
7. For transportability claims, evaluate a genuinely independent dataset/site or time period with documented provenance and compatible labels.
8. Save the exact config, code commit, environment versions, random seeds, dataset manifest hash, model artifact hash, metrics JSON and evaluation timestamp for every run.

## 6. Reproducibility checklist

- [x] Random seed declared in config.
- [x] Image size, batch size, split fractions and training epochs declared.
- [x] Stratification by class in the current split.
- [ ] Patient-level/grouped split verified.
- [ ] Dataset snapshot and file manifest versioned.
- [ ] Full environment lock and hardware/runtime recorded.
- [ ] Model artifact and evaluation outputs hashed and versioned.
- [ ] Independent external validation completed.

## 7. Intended use and safety

This experiment is for educational and methodological research only. It is not validated for diagnosis, screening, triage, prognosis, treatment selection or clinical decision support. No clinical data feed or hospital deployment is connected to this repository.
