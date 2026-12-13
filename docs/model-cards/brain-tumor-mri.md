# Model Card — Brain Tumor MRI classification

**Record type:** experimental image-classification study  
**Repository:** `iamdatagabs/neuralrepo`  
**Status:** research prototype; not clinically validated  
**Last documentation review:** 2026-12-13

## 1. Model and task

Binary image classification on MRI images labelled by the source dataset as **NORMAL** or **TUMOR**. The repository records two experiments:

- CNN Baseline.
- EfficientNetB3 transfer learning.

The model outputs are experimental class predictions. They are not tumour segmentation, tumour typing, grading, localization, diagnosis, screening, triage, prognosis or treatment recommendations.

## 2. Dataset and provenance

- Source: [Brain MRI Images for Brain Tumor Detection](https://www.kaggle.com/datasets/navoneel/brain-mri-images-for-brain-tumor-detection), credited to Navoneel Chakrabarty on Kaggle.
- Recorded image count: 171 (86 TUMOR; 85 NORMAL).
- Modality: brain MRI images as packaged by the public dataset.
- The repository does not claim that the source sample represents a consecutive, population-based or clinically representative cohort.
- Dataset licence and redistribution limitations are documented in [DATASET_LICENSE.md](../../experiments/braintumor/DATASET_LICENSE.md). The repository MIT licence does not apply to third-party images.

## 3. Recorded performance

| Model | Accuracy | Precision | Recall | F1 | ROC-AUC |
|---|---:|---:|---:|---:|---:|
| CNN Baseline | 0.6154 | 0.5833 | 0.8077 | 0.6774 | 0.6243 |
| EfficientNetB3 (transfer learning) | 0.8846 | 0.8571 | 0.9231 | 0.8889 | 0.9556 |

These are the experiment's recorded metrics, not independently re-estimated here. The exact split strategy, patient-level grouping, confidence intervals, threshold selection protocol and external test performance are not sufficiently documented in the published summary to support stronger claims. Do not infer that the reported test set is independent at patient level.

## 4. Intended use

- Educational demonstration of a computer-vision research workflow.
- Reproducible exploration of CNN and transfer-learning approaches on the cited dataset.
- Inspection of aggregate metrics and exploratory Grad-CAM visualizations.

## 5. Out-of-scope and prohibited use

- Clinical diagnosis, screening, triage, prognosis or treatment decisions.
- Use as a medical device or clinical decision-support system.
- Use on clinical images from a different scanner, institution, population or acquisition protocol without a separately designed validation study.
- Interpretation of Grad-CAM as proof of clinically valid reasoning.

## 6. Evaluation and limitations

- Small dataset (171 images) and limited class/sample diversity.
- No external validation documented.
- No calibration analysis or clinical utility study documented for this classifier.
- No documented prospective evaluation, reader study or impact assessment.
- Performance may be sensitive to image source, acquisition, preprocessing, leakage, label quality and class composition.
- Grad-CAM is an exploratory visualization and does not establish causal or clinically meaningful feature attribution.

## 7. Fairness, privacy and governance

The available aggregate record does not provide sufficient demographic, scanner, institution or subgroup metadata to assess fairness or performance heterogeneity. Do not infer these characteristics. Only use data with appropriate legal basis, permissions, security controls and ethical oversight. Do not upload identifiable patient data to this public repository.

## 8. Maintenance and versioning

Changes to architecture, weights, preprocessing, dataset version, split, threshold or evaluation protocol require a new experiment record and updated metrics. Preserve source artifacts and environment versions. A model card is a living record; missing information should be marked unknown rather than guessed.

## 9. Author and project history

Project author: Gabriel Passos de Jesus (aka Gabriel Morgenstern Passos), ORCID [0000-0001-5813-7462](https://orcid.org/0000-0001-5813-7462).

The project originated during the author's period at PUCPR; the PUCPR logo is retained as historical context for that origin. It must not be read as a statement of current affiliation or institutional endorsement. Current academic affiliation supplied by the author: Department of Medicine, State University of Maringá (UEM).
