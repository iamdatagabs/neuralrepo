# Experiment tracking and provenance

The Brain Tumor MRI training script now creates a per-run provenance bundle under
`experiments/braintumor/results/runs/<run-id>/`.

## Files emitted for every completed training run

| File | Purpose |
|---|---|
| `dataset_manifest.json` | Deterministic file-level inventory with content SHA-256, class label and byte size |
| `config.yaml` | Exact configuration snapshot used by the run |
| `metrics.json` | Complete evaluation metrics, including confusion matrix |
| `metrics.csv` | Flat metric/value export for spreadsheets and analysis |
| `run_metadata.json` | UTC timestamp, Git commit when available, Python/platform/package versions, config and manifest hashes, model artifact hash |
| `SHA256SUMS` | SHA-256 checksums for the run bundle files |

## Run it

From the experiment directory, after downloading the dataset from its source and installing
`requirements.txt`:

```bash
cd experiments/braintumor
python train.py
```

The dataset is expected at `data/brain_tumor_dataset/yes` and
`data/brain_tumor_dataset/no`, matching the current training pipeline.

## Manifest privacy and interpretation

The manifest deliberately omits original filenames and source paths. Each record uses the
file's SHA-256 digest as a stable content identifier within the dataset snapshot. Hashes are
not anonymization: do not publish manifests for restricted or sensitive datasets without
reviewing the disclosure risk and applicable permissions.

This is a file/image-level manifest. It does not identify patients, deduplicate related
images from the same patient, or prove patient-level independence between train, validation
and test partitions. The current split remains image-level until legitimate grouping metadata
and a group-aware split are implemented.

## Reproducibility boundaries

The bundle records the current configuration and environment, but reproducibility can still
depend on hardware, nondeterministic kernels, library/runtime behavior and the exact source
dataset. The manifest hash helps detect changes in file content; it does not grant dataset
redistribution rights. Model weights remain local and are ignored by Git by default.

Run records and model files are excluded from version control. Preserve them in an approved
research storage location and publish only reviewed, non-sensitive summaries and hashes.
