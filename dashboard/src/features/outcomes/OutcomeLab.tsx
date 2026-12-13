import { useMemo, useState } from "react";
import { Activity, AlertTriangle, BarChart3, Info, SlidersHorizontal } from "lucide-react";

type Row = { x: number[]; y: number };
type Metrics = { auc: number; brier: number; sensitivity: number; specificity: number; ppv: number; npv: number; tp: number; fp: number; tn: number; fn: number; prevalence: number };
const sigmoid = (z: number) => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z))));
const random = (seed: number) => { let x = seed >>> 0; return () => { x = (1664525 * x + 1013904223) >>> 0; return x / 4294967296; }; };
function normal(rand: () => number) { return Math.sqrt(-2 * Math.log(Math.max(rand(), 1e-9))) * Math.cos(2 * Math.PI * rand()); }
function makeCohort(n: number): Row[] {
  const rand = random(20261213);
  return Array.from({ length: n }, () => {
    const age = Math.max(18, Math.min(95, 62 + 13 * normal(rand)));
    const severity = Math.max(0, Math.min(20, 7 + 3.5 * normal(rand)));
    const lactate = Math.max(0.4, Math.min(12, 1.8 + 1.25 * normal(rand)));
    const comorbidity = rand() < sigmoid(-1.1 + (age - 60) * 0.025) ? 1 : 0;
    const linear = -3.7 + 0.025 * (age - 60) + 0.19 * (severity - 7) + 0.42 * (lactate - 1.8) + 0.55 * comorbidity;
    return { x: [age, severity, lactate, comorbidity], y: rand() < sigmoid(linear) ? 1 : 0 };
  });
}
const labels = ["Age (per SD)", "Severity score (per SD)", "Lactate (per SD)", "Comorbidity (yes vs no)"];
function fitAndEvaluate(rows: Row[], threshold: number) {
  const train = rows.filter((_, i) => i % 4 !== 0), test = rows.filter((_, i) => i % 4 === 0);
  const means = [0,1,2,3].map(j => train.reduce((s,r)=>s+r.x[j],0)/train.length);
  const sds = [0,1,2,3].map(j => Math.sqrt(train.reduce((s,r)=>s+(r.x[j]-means[j])**2,0)/train.length) || 1);
  const scale = (x:number[]) => x.map((v,j)=>(v-means[j])/sds[j]);
  const xs = train.map(r=>scale(r.x)), ys = train.map(r=>r.y);
  let w = [0,0,0,0,0];
  for (let epoch=0; epoch<1800; epoch++) {
    const grad = [0,0,0,0,0];
    xs.forEach((x,i)=>{const p=sigmoid(w[0]+x.reduce((s,v,j)=>s+w[j+1]*v,0));const err=p-ys[i];grad[0]+=err;x.forEach((v,j)=>grad[j+1]+=err*v);});
    w = w.map((v,j)=>v-0.07*(grad[j]/xs.length + (j===0?0:0.015*v)));
  }
  const scored = test.map(r=>({y:r.y,p:sigmoid(w[0]+scale(r.x).reduce((s,v,j)=>s+w[j+1]*v,0))}));
  let tp=0,fp=0,tn=0,fn=0,brier=0;
  scored.forEach(({y,p})=>{const pred=p>=threshold?1:0;if(y&&pred)tp++;else if(!y&&pred)fp++;else if(!y&&!pred)tn++;else fn++;brier+=(p-y)**2;});
  const positives=scored.filter(r=>r.y).length, negatives=scored.length-positives;
  const sorted=[...scored].sort((a,b)=>a.p-b.p);
  let rankSum=0; sorted.forEach((r,i)=>{if(r.y)rankSum+=i+1;});
  const auc=positives&&negatives?(rankSum-positives*(positives+1)/2)/(positives*negatives):0.5;
  const safe=(a:number,b:number)=>b?a/b:0;
  const metrics:Metrics={auc,brier:brier/scored.length,sensitivity:safe(tp,tp+fn),specificity:safe(tn,tn+fp),ppv:safe(tp,tp+fp),npv:safe(tn,tn+fn),tp,fp,tn,fn,prevalence:safe(positives,scored.length)};
  return {metrics, coefficients:w.slice(1), nTrain:train.length,nTest:test.length};
}
const pct=(v:number)=>`${(v*100).toFixed(1)}%`;
export default function OutcomeLab() {
  const [size,setSize]=useState(800);
  const [threshold,setThreshold]=useState(0.25);
  const result=useMemo(()=>fitAndEvaluate(makeCohort(size),threshold),[size,threshold]);
  const m=result.metrics;
  return <div className="stack outcome-lab">
    <section className="outcome-intro"><div><div className="eyebrow"><span/> STATISTICAL MODELING SANDBOX · SYNTHETIC DATA</div><h2>From clinical variables<br/>to <span>estimated outcomes.</span></h2><p>Interactive demonstration of a logistic-regression workflow for a hypothetical binary outcome. Change the cohort size and decision threshold to inspect how model performance shifts.</p></div><div className="outcome-symbol"><Activity size={42}/><small>MODEL / LOGIT</small></div></section>
    <div className="notice"><AlertTriangle size={18}/><div><b>Demonstration only — not a clinical prediction model</b><p>All records are simulated with a fixed random seed and a known data-generating process. No patient data, trained clinical model, or validated risk equation is used. Metrics describe this synthetic test split only.</p></div></div>
    <section className="panel">
      <div className="panel-head"><div><small>INTERACTIVE EXPERIMENT DESIGN</small><h3>Adjust the simulation</h3></div><SlidersHorizontal size={18}/></div>
      <div className="outcome-controls">
        <label><span>Simulated cohort size</span><strong>{size.toLocaleString("en-US")} records</strong><input type="range" min="300" max="2000" step="100" value={size} onChange={e=>setSize(Number(e.target.value))}/><small>75% training · 25% test (deterministic split)</small></label>
        <label><span>Classification threshold</span><strong>{pct(threshold)}</strong><input type="range" min="0.05" max="0.8" step="0.01" value={threshold} onChange={e=>setThreshold(Number(e.target.value))}/><small>Predicted positive when estimated probability ≥ threshold</small></label>
      </div>
    </section>
    <div className="section-head"><div><small>HELD-OUT TEST SET</small><h2>Discrimination & prediction error</h2></div><span>{result.nTest} TEST RECORDS</span></div>
    <div className="stats outcome-stats">
      <div className="stat"><div className="stat-icon"><BarChart3/></div><small>ROC-AUC</small><strong>{m.auc.toFixed(3)}</strong><em>Rank discrimination</em></div>
      <div className="stat"><div className="stat-icon"><Activity/></div><small>Brier score</small><strong>{m.brier.toFixed(3)}</strong><em>Lower is better · probability error</em></div>
      <div className="stat"><div className="stat-icon"><Info/></div><small>Sensitivity</small><strong>{pct(m.sensitivity)}</strong><em>At selected threshold</em></div>
      <div className="stat"><div className="stat-icon"><Info/></div><small>Specificity</small><strong>{pct(m.specificity)}</strong><em>At selected threshold</em></div>
    </div>
    <div className="grid-two">
      <section className="panel"><div className="panel-head"><div><small>CONFUSION MATRIX</small><h3>Threshold-dependent classification</h3></div><span className="tag">TEST SET</span></div>
        <div className="confusion-grid"><div/><b>Predicted +</b><b>Predicted −</b><b>Observed +</b><strong className="cm-tp">{m.tp}</strong><strong className="cm-fn">{m.fn}</strong><b>Observed −</b><strong className="cm-fp">{m.fp}</strong><strong className="cm-tn">{m.tn}</strong></div>
        <div className="outcome-predictive"><span>PPV <b>{pct(m.ppv)}</b></span><span>NPV <b>{pct(m.npv)}</b></span><span>Test prevalence <b>{pct(m.prevalence)}</b></span></div>
      </section>
      <section className="panel"><div className="panel-head"><div><small>MODEL PARAMETERS</small><h3>Standardized logistic coefficients</h3></div></div>
        <div className="coefficient-list">{labels.map((label,i)=><div className="coefficient-row" key={label}><span>{label}</span><div><i style={{width:`${Math.min(100,Math.abs(result.coefficients[i])*34)}%`}}/></div><b>{result.coefficients[i].toFixed(2)}</b></div>)}</div>
        <p className="muted-note">Positive coefficients increase estimated log-odds in this fitted synthetic model. These are associations learned from the simulated training set, not causal effects.</p>
      </section>
    </div>
    <section className="panel"><div className="panel-head"><div><small>METHODS NOTE</small><h3>What this sandbox demonstrates</h3></div></div><div className="policy-grid"><div><b className="good">MODEL DEVELOPMENT</b><p>Deterministic synthetic cohort → 75/25 split → standardization on training data → logistic regression fitted by gradient descent.</p></div><div><b className="good">EVALUATION</b><p>Held-out ROC-AUC and Brier score; sensitivity, specificity, PPV and NPV recalculated as the threshold moves.</p></div></div><p className="muted-note">A real prognostic study would additionally require a prespecified outcome and prediction horizon, clinically justified predictors, missing-data strategy, temporal or external validation, calibration plots/intercept/slope, confidence intervals, subgroup performance, and a transparent protocol (e.g., TRIPOD+AI).</p></section>
  </div>;
}
