import importlib.util
from pathlib import Path

MODULE = Path(__file__).resolve().parents[1] / "experiments" / "braintumor" / "src" / "experiment_tracking.py"
spec = importlib.util.spec_from_file_location("experiment_tracking", MODULE)
tracking = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tracking)


def test_manifest_is_deterministic_and_does_not_expose_paths(tmp_path):
    root = tmp_path / "dataset"
    (root / "yes").mkdir(parents=True)
    (root / "no").mkdir()
    (root / "yes" / "patient_123_scan.jpg").write_bytes(b"tumor-image")
    (root / "no" / "normal.jpg").write_bytes(b"normal-image")

    first = tracking.build_dataset_manifest(root, {"yes": "TUMOR", "no": "NORMAL"})
    second = tracking.build_dataset_manifest(root, {"yes": "TUMOR", "no": "NORMAL"})

    assert first["manifest_sha256"] == second["manifest_sha256"]
    assert first["sample_count"] == 2
    assert first["class_counts"] == {"NORMAL": 1, "TUMOR": 1}
    serialized = str(first)
    assert "patient_123" not in serialized
    assert "scan.jpg" not in serialized
    assert first["patient_grouping"] == "not_available_or_not_verified"


def test_record_experiment_exports_reproducibility_bundle(tmp_path):
    root = tmp_path / "dataset"
    (root / "tumor").mkdir(parents=True)
    (root / "normal").mkdir()
    (root / "tumor" / "a.jpg").write_bytes(b"tumor")
    (root / "normal" / "b.jpg").write_bytes(b"normal")
    config = tmp_path / "config.yaml"
    config.write_text("seed: 42\n", encoding="utf-8")
    model = tmp_path / "model.bin"
    model.write_bytes(b"model-weights")

    run = tracking.record_experiment(
        dataset_root=root,
        class_directories={"tumor": "TUMOR", "normal": "NORMAL"},
        config_path=config,
        metrics={"accuracy": 0.9, "confusion_matrix": [[1, 0], [0, 1]]},
        output_root=tmp_path / "runs",
        artifacts=[model],
    )

    expected = {
        "dataset_manifest.json", "config.yaml", "metrics.json",
        "metrics.csv", "run_metadata.json", "SHA256SUMS",
    }
    assert expected.issubset({p.name for p in run.iterdir()})
    metadata = (run / "run_metadata.json").read_text(encoding="utf-8")
    assert '"patient_level_independence_verified": false' in metadata
    assert "model.bin" in metadata
    assert "accuracy" in (run / "metrics.csv").read_text(encoding="utf-8")
