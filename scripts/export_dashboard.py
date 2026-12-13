#!/usr/bin/env python3
"""Export reviewed aggregate experiment data and safe model metadata for GitHub Pages."""
from __future__ import annotations
import csv, json, re, unicodedata
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
try:
    import yaml
except ImportError:
    yaml = None
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "dashboard" / "public" / "data" / "experiments.json"
PUBLIC_RUNS = ROOT / "registry" / "runs" / "public_runs.json"
MODEL_REGISTRY = ROOT / "governance" / "models" / "model_registry.yaml"
ALIASES = {"accuracy":"accuracy","acuracia":"accuracy","acc":"accuracy","precision":"precision","precisao":"precision","recall":"recall","sensibilidade":"recall","f1":"f1_score","f1_score":"f1_score","roc_auc":"roc_auc","auc":"roc_auc"}
METRIC_KEYS = {"accuracy","precision","recall","f1_score","roc_auc","loss","dice","iou","sensitivity","specificity","balanced_accuracy"}
def norm_key(value: str) -> str:
    raw=unicodedata.normalize("NFKD",value.strip().lower()).encode("ascii","ignore").decode("ascii").replace(" ","_")
    return ALIASES.get(raw,re.sub(r"[^a-z0-9_]+","_",raw).strip("_"))
def read_json(path: Path) -> dict[str,Any]:
    try:
        value=json.loads(path.read_text(encoding="utf-8")); return value if isinstance(value,dict) else {}
    except (OSError,json.JSONDecodeError): return {}
def read_yaml(path: Path) -> dict[str,Any]:
    if yaml is None: return {}
    try:
        value=yaml.safe_load(path.read_text(encoding="utf-8")); return value if isinstance(value,dict) else {}
    except (OSError,UnicodeError,yaml.YAMLError): return {}
def flatten_metrics(value: Any,prefix: str="") -> dict[str,float]:
    found={}
    if isinstance(value,dict):
        for key,item in value.items(): found.update(flatten_metrics(item,f"{prefix}_{key}" if prefix else str(key)))
    elif isinstance(value,(int,float)) and not isinstance(value,bool):
        key=norm_key(prefix)
        if key in METRIC_KEYS: found[key]=float(value)
    return found
def record_from_csv(path: Path) -> list[dict[str,Any]]:
    if path.name!="model_comparison.csv": return []
    records=[]
    try:
        with path.open(newline="",encoding="utf-8-sig") as handle:
            for index,row in enumerate(csv.DictReader(handle)):
                model=row.get("Modelo") or row.get("Model") or row.get("model") or f"Model {index+1}"
                metrics={}
                for label,raw in row.items():
                    key=norm_key(label or "")
                    if key in METRIC_KEYS and raw not in (None,""):
                        try: metrics[key]=float(raw.replace(",","."))
                        except (ValueError,AttributeError): pass
                if metrics:
                    records.append({"id":f"{path.parent.relative_to(ROOT).as_posix().replace('/','__')}__{index+1}","name":f"Brain tumor MRI · {model}","path":path.relative_to(ROOT).as_posix(),"status":"historical_record","dataset":"Brain tumor MRI","model":model,"task":"Binary image classification","date":"","metrics":metrics,"outputs":0,"files":[path.name],"source":"Historical CSV benchmark"})
    except (OSError,UnicodeError,csv.Error): return []
    return records
def public_model(model: dict[str,Any]) -> dict[str,Any]:
    metrics={key:value for key,value in (model.get("metrics") or {}).items() if key in METRIC_KEYS|{"interpretation"}}
    return {"model_name":model.get("model_name","unnamed_model"),"version":model.get("version","unversioned"),"status":model.get("status","unspecified"),"description":model.get("description",""),"task":model.get("task") or {},"dataset":model.get("dataset") or {},"architecture":model.get("architecture") or {},"metrics":metrics,"clinical_safety":model.get("clinical_safety") or {},"evaluation":model.get("evaluation") or {},"links":model.get("links") or {}}
def main() -> None:
    records=[]
    for folder in (ROOT/"studies",ROOT/"experiments",ROOT/"results",ROOT/"registry"/"runs"):
        if not folder.exists(): continue
        for metrics_file in folder.rglob("metrics.json"):
            doc=read_json(metrics_file); metrics=flatten_metrics(doc.get("metrics",doc))
            if metrics:
                records.append({"id":metrics_file.parent.relative_to(ROOT).as_posix().replace("/","__"),"name":doc.get("name") or metrics_file.parent.name,"path":metrics_file.relative_to(ROOT).as_posix(),"status":doc.get("status","recorded"),"dataset":doc.get("dataset") or "Unspecified","model":doc.get("model") or "Unspecified","task":doc.get("task") or "Unspecified","date":doc.get("date") or "","metrics":metrics,"outputs":0,"files":[metrics_file.name],"source":"metrics.json"})
        for csv_file in folder.rglob("model_comparison.csv"): records.extend(record_from_csv(csv_file))
    registry=read_yaml(MODEL_REGISTRY); raw_models=registry.get("models",[]) if isinstance(registry.get("models",[]),list) else []
    models=[public_model(m) for m in raw_models if isinstance(m,dict)]
    warnings=[]
    for model in models:
        safety=model["clinical_safety"]
        if safety.get("validated") is not True or safety.get("approved_for_clinical_use") is not True:
            warnings.append(f"Model registry: {model['model_name']} v{model['version']} is research-only; clinical validation and approval are not established.")
    run_doc=read_json(PUBLIC_RUNS); runs=[]
    for run in run_doc.get("runs",[]):
        if isinstance(run,dict):
            runs.append({"run_id":str(run.get("run_id","")),"experiment":str(run.get("experiment","")),"status":str(run.get("status","unreviewed")),"provenance":str(run.get("provenance","")),"recorded_at":str(run.get("recorded_at","")),"metrics_source":str(run.get("metrics_source","")),"patient_level_independence_verified":run.get("patient_level_independence_verified") is True})
    if any("braintumor" in r["path"] for r in records):
        warnings.append("Brain Tumor MRI metrics are historical experiment records from a small dataset. The split is image-level; patient-level independence and external validation are not established.")
    if not any("domain-adaptation" in r["path"] for r in records): warnings.append("Domain adaptation is documented, but no machine-readable benchmark metrics are indexed.")
    if not any("tinyml" in r["path"].lower() for r in records): warnings.append("TinyML is a research direction; no structured benchmark metrics are indexed.")
    records.sort(key=lambda item:(item["path"],item["name"]))
    payload={"generated_at":datetime.now(timezone.utc).isoformat(),"repository":"iamdatagabs/neuralrepo","total_experiments":len(records),"experiments":records,"runs":runs,"models":models,"metrics_available":sorted({k for r in records for k in r["metrics"]}),"warnings":warnings}
    OUT.parent.mkdir(parents=True,exist_ok=True); OUT.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(f"Exported {len(records)} benchmark records, {len(runs)} public run records and {len(models)} model registry entries to {OUT.relative_to(ROOT)}")
if __name__=="__main__": main()
