# Public experiment tracking and registry policy

## Purpose
The training pipeline writes a complete local run bundle under experiments/braintumor/results/runs/. These run folders are ignored by Git because they may include dataset manifests, machine/runtime metadata and model artifact checksums. They belong in controlled research storage, not automatic publication.

## Dashboard publication boundary
The GitHub Pages exporter reads reviewed aggregate experiment metrics, registry/runs/public_runs.json and an allowlist of descriptive model-registry fields from governance/models/model_registry.yaml.

The exporter does not crawl local ignored run directories or publish sample-level records, hashes, source filenames, patient identifiers, predictions, checkpoints or raw images as run metadata.

## Promoting a run
1. Execute the training script and preserve the full local run bundle in approved research storage.
2. Review the bundle, metrics, data provenance and privacy/licensing implications.
3. Add only reviewed aggregate fields to registry/runs/public_runs.json.
4. Keep patient_level_independence_verified false unless a valid grouped split has been implemented and independently checked.
5. Use a distinct run ID and describe whether the record is historical or produced by the automated tracker.

A public registry entry is a curated provenance summary, not a substitute for the complete private run bundle.

## Model registry
Every registered model version must include task, dataset provenance, architecture, source metrics, evaluation split unit, external-validation status and clinical-safety status. Missing evidence must remain false or unknown; it must not be inferred from high benchmark metrics.

No model in this repository is approved for clinical use.
