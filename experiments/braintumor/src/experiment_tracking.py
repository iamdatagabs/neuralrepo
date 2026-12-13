"""Lightweight, privacy-conscious experiment provenance utilities.

The manifest stores content hashes, labels and file sizes, never source paths or
filenames. It is a file-level inventory, not evidence of patient-level grouping.
"""
from __future__ import annotations

import csv
import hashlib
import json
import os
import platform
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Mapping


def sha256_file(path: Path, chunk_size: int = 1024 * 1024) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(chunk_size), b""):
            digest.update(chunk)
    return digest.hexdigest()


def sha256_bytes(content: bytes) -> str:
    return hashlib.sha256(content).hexdigest()


def _write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(payload, indent=2, sort_keys=True, ensure_ascii=False, default=_json_default) + "\n",
        encoding="utf-8",
    )


def _json_default(value: Any) -> Any:
    if hasattr(value, "tolist"):
        return value.tolist()
    if hasattr(value, "item"):
        return value.item()
    if isinstance(value, Path):
        return str(value)
    raise TypeError(f"Unsupported JSON value: {type(value).__name__}")


def build_dataset_manifest(
    dataset_root: Path,
    class_directories: Mapping[str, str],
    extensions: Iterable[str] = (".jpg", ".jpeg", ".png"),
) -> dict[str, Any]:
    """Create deterministic, path-free file manifest for labelled image folders."""
    root = Path(dataset_root)
    allowed = {ext.lower() for ext in extensions}
    entries = []
    for folder, label in sorted(class_directories.items()):
        class_root = root / folder
        if not class_root.is_dir():
            raise FileNotFoundError(f"Expected class directory is missing: {folder}")
        for path in sorted(p for p in class_root.rglob("*") if p.is_file() and p.suffix.lower() in allowed):
            digest = sha256_file(path)
            entries.append({
                "sample_id": digest,
                "sha256": digest,
                "label": str(label),
                "size_bytes": path.stat().st_size,
            })
    if not entries:
        raise ValueError(f"No supported data files found under {root}")
    entries.sort(key=lambda item: (item["label"], item["sample_id"]))
    canonical = json.dumps(entries, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return {
        "schema_version": "1.0",
        "manifest_sha256": sha256_bytes(canonical),
        "sample_count": len(entries),
        "class_counts": {
            label: sum(row["label"] == label for row in entries)
            for label in sorted({row["label"] for row in entries})
        },
        "unit_of_analysis": "file/image",
        "patient_grouping": "not_available_or_not_verified",
        "records": entries,
    }


def _git_revision() -> str | None:
    try:
        return subprocess.check_output(
            ["git", "rev-parse", "HEAD"], stderr=subprocess.DEVNULL, text=True
        ).strip()
    except (OSError, subprocess.CalledProcessError):
        return None


def _package_versions() -> dict[str, str | None]:
    from importlib import metadata
    names = ("tensorflow", "numpy", "pandas", "scikit-learn", "PyYAML")
    versions = {}
    for name in names:
        try:
            versions[name] = metadata.version(name)
        except metadata.PackageNotFoundError:
            versions[name] = None
    return versions


def _flatten_metrics(metrics: Mapping[str, Any]) -> list[tuple[str, Any]]:
    rows = []
    for key, value in sorted(metrics.items()):
        if hasattr(value, "tolist"):
            value = value.tolist()
        if isinstance(value, (dict, list, tuple)):
            value = json.dumps(value, ensure_ascii=False, sort_keys=True)
        rows.append((key, value))
    return rows


def record_experiment(
    *,
    dataset_root: Path,
    class_directories: Mapping[str, str],
    config_path: Path,
    metrics: Mapping[str, Any],
    output_root: Path,
    extensions: Iterable[str] = (".jpg", ".jpeg", ".png"),
    artifacts: Iterable[Path] = (),
    experiment_name: str = "brain-tumor-mri",
) -> Path:
    """Write an immutable run folder and return its path."""
    config_path = Path(config_path)
    if not config_path.is_file():
        raise FileNotFoundError(f"Config file not found: {config_path}")
    config_bytes = config_path.read_bytes()
    config_hash = sha256_bytes(config_bytes)
    timestamp = datetime.now(timezone.utc)
    run_id = f"{timestamp.strftime('%Y%m%dT%H%M%S%fZ')}-{config_hash[:8]}"
    run_dir = Path(output_root) / run_id
    run_dir.mkdir(parents=True, exist_ok=False)

    manifest = build_dataset_manifest(Path(dataset_root), class_directories, extensions=extensions)
    _write_json(run_dir / "dataset_manifest.json", manifest)
    (run_dir / "config.yaml").write_bytes(config_bytes)
    _write_json(run_dir / "metrics.json", dict(metrics))

    with (run_dir / "metrics.csv").open("w", newline="", encoding="utf-8") as stream:
        writer = csv.writer(stream)
        writer.writerow(["metric", "value"])
        writer.writerows(_flatten_metrics(metrics))

    artifact_records = []
    for artifact in artifacts:
        artifact = Path(artifact)
        if artifact.is_file():
            artifact_records.append({
                "name": artifact.name,
                "size_bytes": artifact.stat().st_size,
                "sha256": sha256_file(artifact),
            })

    metadata = {
        "schema_version": "1.0",
        "run_id": run_id,
        "experiment": experiment_name,
        "created_at_utc": timestamp.isoformat(),
        "git_commit": _git_revision(),
        "python": sys.version.split()[0],
        "platform": platform.platform(),
        "packages": _package_versions(),
        "config_sha256": config_hash,
        "dataset_manifest_sha256": manifest["manifest_sha256"],
        "dataset_sample_count": manifest["sample_count"],
        "data_unit_of_analysis": "file/image",
        "patient_level_independence_verified": False,
        "artifacts": artifact_records,
        "notes": [
            "Manifest contains content hashes and labels, not source filenames or paths.",
            "Content hashes do not anonymize a dataset and do not establish patient identity.",
            "Metrics are the values returned by the training/evaluation script; no independent rerun is implied.",
        ],
    }
    _write_json(run_dir / "run_metadata.json", metadata)

    checksum_targets = sorted(p for p in run_dir.iterdir() if p.is_file() and p.name != "SHA256SUMS")
    with (run_dir / "SHA256SUMS").open("w", encoding="utf-8") as stream:
        for path in checksum_targets:
            stream.write(f"{sha256_file(path)}  {path.name}\n")
    return run_dir
