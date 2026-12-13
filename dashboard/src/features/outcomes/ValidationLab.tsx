import { useMemo, useState } from "react";
import { Activity, AlertTriangle, BarChart3, Info, ShieldCheck } from "lucide-react";

type RecordRow={p:number;y:number;group:"Group A"|"Group B"};
const sigmoid=(x:number)=>1/(1+Math.exp(-Math.max(-25,Math.min(25,x))));
function rng(seed:number){let x=seed>>>0;return()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296;};}
function cohort(n:number):RecordRow[]{
 const r=rng(20261213);
 return Array.from({length:n},(_,i)=>{
  const group=i%2===0?"Group A":"Group B";
  const risk=sigmoid(-2.1+1.15*(r()<.32?1:0)+.75*(r()<.22?1:0)+(group==="Group B"?.28:0));
  const p=Math.max(.015,Math.min(.97,sigmoid(-2.05+1.05*(risk>.45?1:0)+.85*(risk>.68?1:0)+(group==="Group B"?.25:0))));
  return {p,y:r()<p?1:0,group};
 });
}
function auc(rows:RecordRow[]){const positives=rows.filter(x=>x.y===1).length,negatives=rows.length-positives;if(!positives||!negatives)return .5;const sorted=[...rows].sort((a,b)=>a.p-b.p);let rankSum=0;for(let i=0;i<sorted.length;){let j=i+1;while(j<sorted.length&&sorted[j].p===sorted[i].p)j++;const averageRank=((i+1)+j)/2;for(let k=i;k<j;k++)if(sorted[k].y===1)rankSum+=averageRank;i=j;}return (rankSum-positives*(positives+1)/2)/(positives*negatives);}
function calibration(rows:RecordRow[],bins=10){return Array.from({length:bins},(_,i)=>{const lo=i/bins,hi=(i+1)/bins;const g=rows.filter(x=>x.p>=lo&&(i===bins-1?x.p<=hi:x.p<hi));return {mid:(lo+hi)/2,pred:g.length?g.reduce((s,x)=>s+x.p,0)/g.length:0,obs:g.length?g.reduce((s,x)=>s+x.y,0)/g.length:0,n:g.length};}).filter(x=>x.n>0);}
function dca(rows:RecordRow[],threshold:number){const n=rows.length,tp=rows.filter(x=>x.p>=threshold&&x.y).length,fp=rows.filter(x=>x.p>=threshold&&!x.y).length;const w=threshold/(1-threshold);return tp/n-fp/n*w;}
function boot(rows:RecordRow[],seed:number){const r=rng(seed),vals:number[]=[];for(let b=0;b<180;b++){const sample=Array.from({length:rows.length},()=>rows[Math.floor(r()*rows.length)]);if(sample.some(x=>x.y)&&sample.some(x=>!x.y))vals.push(auc(sample));}vals.sort((a,b)=>a-b);return vals.length?[vals[Math.floor(.025*(vals.length-1))],vals[Math.floor(.975*(vals.length-1))]] as [number,number]:[0,1] as [number,number];}
const pct=(v:number)=>`${(v*100).toFixed(1)}%`;
export default function ValidationLab(){
 const [size,setSize]=useState(600);const [threshold,setThreshold]=useState(.2);
 const rows=useMemo(()=>cohort(size),[size]);const curve=useMemo(()=>calibration(rows),[rows]);const interval=useMemo(()=>boot(rows,20261214+size),[rows,size]);
 const groups=["Group A","Group B"] as const;
 const subgroup=groups.map(group=>{const g=rows.filter(x=>x.group===group);return {group,n:g.length,auc:auc(g),brier:g.reduce((s,x)=>s+(x.p-x.y)**2,0)/g.length,prevalence:g.reduce((s,x)=>s+x.y,0)/g.length};});
 const thresholds=[.05,.1,.15,.2,.25,.3,.4,.5];
 const prevalence=rows.reduce((s,x)=>s+x.y,0)/rows.length;
 const model=dca(rows,threshold),all=dca(rows,prevalence),none=0;
 return <div className="stack">
  <section className="outcome-intro"><div><div className="eyebrow"><span/> MODEL EVALUATION · SYNTHETIC COHORT</div><h2>Beyond discrimination:<br/><span>calibration & utility.</span></h2><p>Explore probability calibration, bootstrap uncertainty, subgroup performance and decision-curve net benefit in a reproducible demonstration.</p></div><div className="outcome-symbol"><BarChart3 size={42}/><small>VALIDATION / LAB</small></div></section>
  <div className="notice"><AlertTriangle size={18}/><div><b>Synthetic demonstration — not clinical evidence</b><p>All observations and predictions are generated in-browser from a fixed seed. This is not an evaluation of the Brain MRI classifier or a clinical prediction model. Subgroups are illustrative labels, not demographic or clinical strata.</p></div></div>
  <section className="panel"><div className="panel-head"><div><small>SIMULATION CONTROLS</small><h3>Evaluation cohort</h3></div><Activity size={18}/></div><div className="outcome-controls">
   <label><span>Sample size</span><strong>{size} records</strong><input type="range" min="300" max="1600" step="100" value={size} onChange={e=>setSize(Number(e.target.value))}/><small>Deterministic synthetic cohort</small></label>
   <label><span>Decision threshold</span><strong>{pct(threshold)}</strong><input type="range" min=".05" max=".5" step=".01" value={threshold} onChange={e=>setThreshold(Number(e.target.value))}/><small>Used for threshold-dependent net benefit</small></label>
  </div></section>
  <div className="section-head"><div><small>DISCRIMINATION WITH UNCERTAINTY</small><h2>Bootstrap ROC-AUC</h2></div><span>{size} OBSERVATIONS</span></div>
  <div className="stats outcome-stats">
   <div className="stat"><div className="stat-icon"><BarChart3/></div><small>ROC-AUC</small><strong>{auc(rows).toFixed(3)}</strong><em>Pairwise rank statistic</em></div>
   <div className="stat"><div className="stat-icon"><Activity/></div><small>Bootstrap 95% interval</small><strong>{interval[0].toFixed(2)}–{interval[1].toFixed(2)}</strong><em>180 resamples · percentile interval</em></div>
   <div className="stat"><div className="stat-icon"><Info/></div><small>Brier score</small><strong>{(rows.reduce((s,x)=>s+(x.p-x.y)**2,0)/size).toFixed(3)}</strong><em>Mean squared probability error</em></div>
   <div className="stat"><div className="stat-icon"><Info/></div><small>Observed prevalence</small><strong>{pct(prevalence)}</strong><em>Synthetic outcome frequency</em></div>
  </div>
  <section className="panel"><div className="panel-head"><div><small>CALIBRATION</small><h3>Predicted vs observed probability</h3></div><span className="tag">10 BINS</span></div>
   <div className="calibration-chart"><div className="calibration-axis"><span>Observed</span><div className="calibration-plot"><div className="calibration-diagonal"/>{curve.map((b,i)=><div className="calibration-point" key={i} title={`Predicted ${pct(b.pred)} · observed ${pct(b.obs)} · n=${b.n}`} style={{left:`${b.pred*100}%`,bottom:`${b.obs*100}%`}}/> )}</div><div className="calibration-labels"><span>0</span><span>Predicted probability →</span><span>1</span></div></div></div>
   <p className="muted-note">Points near the diagonal indicate agreement between predicted and observed frequencies. Empty bins are omitted; binning is descriptive and sample-size dependent.</p>
  </section>
  <div className="grid-two">
   <section className="panel"><div className="panel-head"><div><small>SUBGROUP ROBUSTNESS</small><h3>Performance by synthetic group</h3></div></div><div className="table-wrap"><table><thead><tr><th>GROUP</th><th>N</th><th>ROC-AUC</th><th>BRIER</th><th>PREVALENCE</th></tr></thead><tbody>{subgroup.map(g=><tr key={g.group}><td><b>{g.group}</b></td><td>{g.n}</td><td>{g.auc.toFixed(3)}</td><td>{g.brier.toFixed(3)}</td><td>{pct(g.prevalence)}</td></tr>)}</tbody></table></div><p className="muted-note">Small subgroup sizes and uncertainty can make point estimates unstable. Real subgroup definitions must be prespecified and justified.</p></section>
   <section className="panel"><div className="panel-head"><div><small>DECISION CURVE ANALYSIS</small><h3>Net benefit at selected threshold</h3></div></div><div className="dca-summary"><div><small>MODEL</small><strong>{model.toFixed(3)}</strong></div><div><small>TREAT ALL</small><strong>{all.toFixed(3)}</strong></div><div><small>TREAT NONE</small><strong>{none.toFixed(3)}</strong></div></div><div className="dca-bars">{thresholds.map(t=><div className="dca-row" key={t}><span>{pct(t)}</span><i style={{width:`${Math.max(2,Math.min(100,(Math.max(0,dca(rows,t))+.02)*1000))}%`}}/><b>{dca(rows,t).toFixed(3)}</b></div>)}</div><p className="muted-note">Net benefit = TP/N − FP/N × threshold/(1−threshold). Compare with treat-all and treat-none strategies; thresholds need clinical justification.</p></section>
  </div>
  <section className="panel"><div className="panel-head"><div><small>METHODS & LIMITATIONS</small><h3>Interpretation guardrails</h3></div><ShieldCheck size={18}/></div><div className="policy-grid"><div><b className="good">DEMONSTRATED</b><p>Calibration bins, Brier score, percentile bootstrap interval for ROC-AUC, subgroup summaries and threshold-specific decision-curve net benefit.</p></div><div><b className="blocked">NOT ESTABLISHED</b><p>Clinical validity, causal benefit, fairness, transportability, calibration in a real population or clinical utility. Bootstrap resampling here does not correct design bias or data leakage.</p></div></div></section>
 </div>;
}