import yaml
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.model_selection import train_test_split

import tensorflow as tf

from src.data_utils import build_dataset
from src.models import build_baseline, build_efficientnet
from src.evaluation import evaluate_model
from src.experiment_tracking import record_experiment


# -----------------------------
# Load config
# -----------------------------
CONFIG_PATH = Path("configs/config.yaml")
with CONFIG_PATH.open("r", encoding="utf-8") as f:
    config = yaml.safe_load(f)

SEED = config["seed"]
np.random.seed(SEED)
tf.random.set_seed(SEED)


# -----------------------------
# Load dataset paths
# -----------------------------
DATA_DIR = Path(config["paths"]["data_dir"])
DATASET_ROOT = DATA_DIR / "brain_tumor_dataset"
yes_dir = DATASET_ROOT / "yes"
no_dir = DATASET_ROOT / "no"

paths = []
labels = []

for p in yes_dir.rglob("*.jpg"):
    paths.append(str(p))
    labels.append(1)

for p in no_dir.rglob("*.jpg"):
    paths.append(str(p))
    labels.append(0)

df = pd.DataFrame({"path": paths, "label": labels})
if df.empty:
    raise ValueError(f"No .jpg images found under {DATASET_ROOT}")

# -----------------------------
# Split (image-level; patient grouping is not available in this dataset pipeline)
# -----------------------------
X_train, X_test, y_train, y_test = train_test_split(
    df["path"], df["label"],
    test_size=config["data"]["test_size"],
    stratify=df["label"],
    random_state=SEED
)

X_train, X_val, y_train, y_val = train_test_split(
    X_train, y_train,
    test_size=config["data"]["val_size"],
    stratify=y_train,
    random_state=SEED
)

# -----------------------------
# Build datasets
# -----------------------------
train_ds = build_dataset(X_train, y_train, augment=True, shuffle=True)
val_ds = build_dataset(X_val, y_val)
test_ds = build_dataset(X_test, y_test)

# -----------------------------
# Model selection
# -----------------------------
if config["model"]["name"] == "baseline":
    model = build_baseline()
elif config["model"]["name"] == "efficientnet":
    model, base = build_efficientnet()
else:
    raise ValueError("Modelo inválido")

# -----------------------------
# Train
# -----------------------------
model.fit(
    train_ds,
    validation_data=val_ds,
    epochs=config["training"]["epochs"]
)

# -----------------------------
# Fine-tuning (optional)
# -----------------------------
if config["model"]["name"] == "efficientnet" and config["model"]["fine_tune"]:
    base.trainable = True
    for layer in base.layers[:-config["model"]["unfreeze_layers"]]:
        layer.trainable = False

    model.compile(
        optimizer=tf.keras.optimizers.Adam(1e-5),
        loss="binary_crossentropy",
        metrics=["accuracy", tf.keras.metrics.AUC(name="auc")]
    )
    model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=config["training"]["fine_tune_epochs"]
    )

# -----------------------------
# Evaluation and run tracking
# -----------------------------
metrics = evaluate_model(model, test_ds)
print("\nRESULTADOS:")
for key, value in metrics.items():
    if key != "confusion_matrix":
        print(f"{key}: {value:.4f}")

models_dir = Path(config["paths"]["models_dir"])
models_dir.mkdir(parents=True, exist_ok=True)
model_path = models_dir / "final_model.keras"
model.save(model_path)

run_dir = record_experiment(
    dataset_root=DATASET_ROOT,
    class_directories={"yes": "TUMOR", "no": "NORMAL"},
    extensions=(".jpg",),
    config_path=CONFIG_PATH,
    metrics=metrics,
    output_root=Path("results") / "runs",
    artifacts=[model_path],
    experiment_name="brain-tumor-mri",
)
print(f"\nModelo salvo em: {model_path}")
print(f"Registro da execução: {run_dir}")
