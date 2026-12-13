import { useMemo, useState } from "react";
import { Activity, AlertTriangle, Info, RotateCcw } from "lucide-react";

type RecordRow = { time: number; event: 0 | 1; group: 0 | 1; age: number };
type KMPoint = { time: number; survival: number; atRisk: number; events: number; censored: number };
const randFor = (seed: number) => { let x=seed>>>0; return () => { x=(1664525*x+1013904223)>>>0; return x/4294967296; }; };
function cohort(n:number, censoring:number, effect:number):RecordRow[] {
  const rand=randFor(20261213+n+censoring+effect*1000);
  return Array.from({length:n},(_,i)=>{
    const group=(i%2) as 0 | 1;
    const age=45+35*rand();
    const baselineHazard=0.012*Math.exp((age-60)*0.018);
    const treatmentMultiplier=group===1?effect:1;
    const eventTime=-Math.log(Math.max(1e-9,rand()))/(baselineHazard*treatmentMultiplier);
    const censorTime=-Math.log(Math.max(1e-9,rand()))/(0.004+censoring/100*0.035);
    return {time:Math.min(eventTime,censorTime,180),event:(eventTime<=censorTime&&eventTime<=180?1:0),group,age};
  });
}
function km(rows:RecordRow[]):KMPoint[] {
  const times=[...new Set(rows.map(r=>r.time))].sort((a,b)=>a-b);
  let survival=1;
  const points:KMPoint[]=[{time:0,survival:1,atRisk:rows.length,events:0,censored:0}];
  times.forEach(time=>{
    const atRisk=rows.filter(r=>r.time>=time).length;
    const events=rows.filter(r=>r.time===time&&r.event===1).length;
    const censored=rows.filter(r=>r.time===time&&r.event===0).length;
    if(atRisk>0) survival*=1-events/atRisk;
    points.push({time,survival,atRisk,events,censored});
  });
  return points;
}
function logRank(a:RecordRow[],b:RecordRow[]) {
  const times=[...new Set([...a,...b].filter(r=>r.event===1).map(r=>r.time))].sort((x,y)=>x-y);
  let observed=0,expected=0,variance=0;
  times.forEach(t=>{
    const n1=a.filter(r=>r.time>=t).length,n0=b.filter(r=>r.time>=t).length;
    const d1=a.filter(r=>r.time===t&&r.event===1).length,d0=b.filter(r=>r.time===t&&r.event===1).length;
    const n=n1+n0,d=d1+d0;
    if(n>1&&d>0){observed+=d1;expected+=d*n1/n;variance+=n1*n0*d*(n-d)/(n*n*(n-1));}
  });
  const chi=variance>0?(observed-expected)**2/variance:0;
  const z=Math.sqrt(chi/2); const t=1/(1+0.5*z); const p=t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277)))))))));
  return {chi,p,observed,expected};
}
function coxGroup(rows:RecordRow[]) {
  const events=rows.filter(r=>r.event===1).sort((a,b)=>a.time-b.time);
  const score=(beta:number)=>{
    let u=0,info=0;
    events.forEach(e=>{
      const risk=rows.filter(r=>r.time>=e.time);
      const weights=risk.map(r=>Math.exp(Math.max(-20,Math.min(20,beta*r.group))));
      const s0=weights.reduce((x,y)=>x+y,0);
      const s1=risk.reduce((x,r,i)=>x+weights[i]*r.group,0);
      const s2=risk.reduce((x,r,i)=>x+weights[i]*r.group*r.group,0);
      u+=e.group-s1/s0; info+=s2/s0-(s1/s0)**2;
    });
    return {u,info};
  };
  let beta=0;
  for(let i=0;i<30;i++){const v=score(beta);if(v.info<1e-9)break;const step=v.u/v.info;beta+=step;if(Math.abs(step)<1e-7)break;}
  const final=score(beta),se=final.info>0?Math.sqrt(1/final.info):Infinity;
  return {hr:Math.exp(beta),se,lower:Math.exp(beta-1.96*se),upper:Math.exp(beta+1.96*se)};
}
function SurvivalChart({curves}:{curves:KMPoint[][]}) {
  const W=720,H=280,L=48,R=18,T=15,B=35,x=(t:number)=>L+t/180*(W-L-R),y=(s:number)=>T+(1-s)*(H-T-B);
  const colors=["#5bb8a8","#8c91e8"];
  return <svg viewBox={`0 0 ${W} ${H}`} className="survival-chart" role="img" aria-label="Kaplan Meier survival curves for two simulated groups">
    {[0,.25,.5,.75,1].map(v=><g key={v}><line x1={L} x2={W-R} y1={y(v)} y2={y(v)} stroke="currentColor" opacity=".13" strokeDasharray="3 5"/><text x={L-9} y={y(v)+4} textAnchor="end" fill="currentColor" opacity=".65" fontSize="10">{Math.round(v*100)}%</text></g>)}
    {[0,30,60,90,120,150,180].map(t=><g key={t}><line x1={x(t)} x2={x(t)} y1={T} y2={H-B} stroke="currentColor" opacity=".07"/><text x={x(t)} y={H-10} textAnchor="middle" fill="currentColor" opacity=".65" fontSize="10">{t}</text></g>)}
    {curves.map((curve,k)=>{
      let d=`M ${x(0)} ${y(1)}`;
      curve.slice(1).forEach(p=>{d+=` H ${x(p.time)} V ${y(p.survival)}`;});
      return <g key={k}><path d={d} fill="none" stroke={colors[k]} strokeWidth="3" strokeLinejoin="round"/>{curve.slice(1).filter(p=>p.censored>0).map(p=><path key={p.time} d={`M ${x(p.time)-4} ${y(p.survival)-4} l8 8 m-8 0 l8 -8`} stroke={colors[k]} strokeWidth="1.5"/>)}</g>;
    })}
  </svg>;
}
const pct=(v:number)=>`${(v*100).toFixed(1)}%`;
export default function SurvivalLab(){
  const [size,setSize]=useState(600),[censoring,setCensoring]=useState(45),[effect,setEffect]=useState(0.72);
  const result=useMemo(()=>{
    const rows=cohort(size,censoring,effect),groups=[rows.filter(r=>r.group===0),rows.filter(r=>r.group===1)];
    return {rows,groups,curves:groups.map(km),lr:logRank(groups[0],groups[1]),cox:coxGroup(rows)};
  },[size,censoring,effect]);
  const at180=result.curves.map(c=>c[c.length-1]?.survival??1);
  const events=result.rows.filter(r=>r.event===1).length;
  return <div className="stack survival-lab">
    <section className="outcome-intro"><div><div className="eyebrow"><span/> TIME-TO-EVENT ANALYSIS · SYNTHETIC DATA</div><h2>Understand survival<br/><span>across follow-up.</span></h2><p>Explore Kaplan–Meier estimates, right censoring, the log-rank test and a Cox proportional-hazards model.</p></div><div className="outcome-symbol"><Activity size={42}/><small>MODEL / SURVIVAL</small></div></section>
    <div className="notice"><AlertTriangle size={18}/><div><b>Demonstration only — simulated time-to-event records</b><p>No patient data are used. The groups and treatment-like contrast are hypothetical; the hazard ratio is not a treatment-effect estimate. The Cox example includes group as its sole covariate and assumes proportional hazards.</p></div></div>
    <section className="panel"><div className="panel-head"><div><small>SIMULATION DESIGN</small><h3>Configure follow-up and censoring</h3></div></div>
      <div className="outcome-controls">
        <label><span>Simulated cohort size</span><strong>{size.toLocaleString("en-US")} participants</strong><input type="range" min="200" max="1600" step="100" value={size} onChange={e=>setSize(Number(e.target.value))}/><small>Equal-sized groups · deterministic seed</small></label>
        <label><span>Censoring intensity</span><strong>{censoring}% setting</strong><input type="range" min="0" max="90" step="5" value={censoring} onChange={e=>setCensoring(Number(e.target.value))}/><small>Controls the simulated loss-to-follow-up process</small></label>
        <label><span>Group B hazard multiplier</span><strong>{effect.toFixed(2)}×</strong><input type="range" min="0.4" max="1.8" step="0.02" value={effect} onChange={e=>setEffect(Number(e.target.value))}/><small>Below 1.0 means lower generated hazard in Group B</small></label>
      </div>
    </section>
    <div className="stats outcome-stats">
      <div className="stat"><div className="stat-icon"><Activity/></div><small>Participants</small><strong>{size}</strong><em>Two simulated groups</em></div>
      <div className="stat"><div className="stat-icon"><Activity/></div><small>Observed events</small><strong>{events}</strong><em>{pct(events/size)} of cohort</em></div>
      <div className="stat"><div className="stat-icon"><Info/></div><small>Right-censored</small><strong>{size-events}</strong><em>{pct((size-events)/size)} of cohort</em></div>
      <div className="stat"><div className="stat-icon"><Info/></div><small>Median follow-up*</small><strong>{[...result.rows].sort((a,b)=>a.time-b.time)[Math.floor(size/2)].time.toFixed(0)} d</strong><em>*Median observed time</em></div>
    </div>
    <section className="panel"><div className="panel-head"><div><small>KAPLAN–MEIER ESTIMATOR</small><h3>Survival probability over time</h3></div><span className="tag">0–180 DAYS</span></div>
      <SurvivalChart curves={result.curves}/>
      <div className="markov-legend"><span><i style={{background:"#5bb8a8"}}/>Group A</span><span><i style={{background:"#8c91e8"}}/>Group B</span><span><i style={{background:"transparent",border:"1px solid currentColor"}}/>× Censored observation</span></div>
      <div className="markov-final"><div><small>GROUP A · DAY 180</small><strong style={{color:"#5bb8a8"}}>{pct(at180[0])}</strong></div><div><small>GROUP B · DAY 180</small><strong style={{color:"#8c91e8"}}>{pct(at180[1])}</strong></div></div>
      <p className="muted-note">The step function changes at observed event times. Cross marks indicate censoring; censored participants contribute to the risk set until their censoring time. The final curve value is the last observed Kaplan–Meier estimate.</p>
    </section>
    <div className="grid-two">
      <section className="panel"><div className="panel-head"><div><small>UNADJUSTED GROUP COMPARISON</small><h3>Log-rank test</h3></div><span className="tag">1 DEGREE OF FREEDOM</span></div>
        <div className="survival-result"><small>CHI-SQUARE STATISTIC</small><strong>{result.lr.chi.toFixed(3)}</strong><small>APPROXIMATE P-VALUE</small><strong>{result.lr.p<0.001?"< 0.001":result.lr.p.toFixed(3)}</strong></div>
        <p className="muted-note">Tests the null hypothesis that the groups share the same survival function. It is an unadjusted comparison and does not quantify a causal effect.</p>
      </section>
      <section className="panel"><div className="panel-head"><div><small>PROPORTIONAL-HAZARDS MODEL</small><h3>Cox regression · Group B vs A</h3></div></div>
        <div className="survival-result"><small>HAZARD RATIO</small><strong>{result.cox.hr.toFixed(2)}</strong><small>WALD 95% CI</small><strong>{Number.isFinite(result.cox.se)?`[${result.cox.lower.toFixed(2)}, ${result.cox.upper.toFixed(2)}]`:"Not estimable"}</strong></div>
        <p className="muted-note">Univariate partial-likelihood estimate for group only. This sandbox does not adjust for age or other covariates; check proportional-hazards assumptions in real analyses.</p>
      </section>
    </div>
    <section className="panel"><div className="panel-head"><div><small>INTERPRETATION & LIMITATIONS</small><h3>What this analysis does — and does not — show</h3></div><button className="icon-btn" onClick={()=>{setSize(600);setCensoring(45);setEffect(.72);}} title="Reset simulation"><RotateCcw size={15}/></button></div>
      <div className="policy-grid"><div><b className="good">ESTIMATED HERE</b><p>Kaplan–Meier curves, right-censoring markers, a two-group log-rank statistic and a univariate Cox hazard ratio with a Wald confidence interval.</p></div><div><b className="blocked">REQUIRES REAL STUDY DESIGN</b><p>Prespecified time origin and endpoint, censoring rationale, adjusted covariates, diagnostics for proportional hazards, competing-risk handling and external validation.</p></div></div>
      <p className="muted-note">For competing events (for example, non-target death), a cumulative-incidence estimator and Fine–Gray or cause-specific hazard model may be more appropriate than treating all competing events as ordinary censoring. Report numbers at risk and confidence intervals in a real study.</p>
    </section>
  </div>;
}
