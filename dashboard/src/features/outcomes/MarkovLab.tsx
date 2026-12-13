import { useMemo, useState } from "react";
import { Activity, AlertTriangle, GitBranch, Info, RotateCcw } from "lucide-react";

const states = ["Stable", "Deteriorating", "Critical", "Discharged", "Death"];
const colors = ["#5bb8a8", "#e0ad59", "#d97878", "#8296d8", "#9a829e"];
type Matrix = number[][];
const base: Matrix = [
  [0.78,0.14,0.00,0.06,0.02],
  [0.12,0.55,0.25,0.00,0.08],
  [0.00,0.18,0.57,0.15,0.10],
  [0.00,0.00,0.00,1.00,0.00],
  [0.00,0.00,0.00,0.00,1.00]
];
const pct=(v:number)=>`${(v*100).toFixed(1)}%`;
function evolve(matrix:Matrix, initial:number[], days:number) {
  const values=[initial];
  let current=initial;
  for(let d=1;d<=days;d++){
    const next=states.map((_,j)=>current.reduce((sum,p,i)=>sum+p*matrix[i][j],0));
    current=next; values.push(next);
  }
  return values;
}
function LineChart({series}:{series:number[][]}) {
  const W=720,H=260,L=48,R=12,T=12,B=32;
  const x=(i:number)=>L+i/(series.length-1)*(W-L-R);
  const y=(v:number)=>T+(1-v)*(H-T-B);
  return <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Probability of occupying each clinical state over 30 days" className="markov-chart">
    {[0,.25,.5,.75,1].map(v=><g key={v}><line x1={L} x2={W-R} y1={y(v)} y2={y(v)} stroke="currentColor" opacity=".13" strokeDasharray="3 5"/><text x={L-9} y={y(v)+4} textAnchor="end" fill="currentColor" opacity=".65" fontSize="10">{Math.round(v*100)}%</text></g>)}
    {[0,5,10,15,20,25,30].map(d=><g key={d}><line x1={x(d)} x2={x(d)} y1={T} y2={H-B} stroke="currentColor" opacity=".07"/><text x={x(d)} y={H-9} textAnchor="middle" fill="currentColor" opacity=".65" fontSize="10">{d}</text></g>)}
    {states.map((s,k)=><polyline key={s} fill="none" stroke={colors[k]} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={series.map((row,i)=>`${x(i)},${y(row[k])}`).join(" ")}/>)}
  </svg>;
}
export default function MarkovLab() {
  const [initial,setInitial]=useState(0);
  const [scenario,setScenario]=useState("baseline");
  const [days,setDays]=useState(30);
  const [criticalRisk,setCriticalRisk]=useState(25);
  const matrix=useMemo(()=>{
    const m=base.map(row=>[...row]);
    m[1][2]=criticalRisk/100;
    m[1][1]=0.80-m[1][2];
    if(scenario==="support"){
      m[0]=[0.82,0.10,0,0.07,0.01];
      m[1]=[0.18,0.52,criticalRisk/100,0,0.30-criticalRisk/100];
      m[2]=[0,0.24,0.50,0.18,0.08];
    }
    return m;
  },[criticalRisk,scenario]);
  const initialVector=states.map((_,i)=>i===initial?1:0);
  const series=useMemo(()=>evolve(matrix,initialVector,days),[matrix,initial,days]);
  const last=series[series.length-1];
  const transitionRisk=matrix[1][2];
  return <div className="stack markov-lab">
    <section className="outcome-intro markov-intro"><div><div className="eyebrow"><span/> MULTI-STATE MODELING · MARKOV CHAIN</div><h2>Model the clinical<br/><span>trajectory over time.</span></h2><p>Explore how probability mass moves between clinical states through a discrete-time, time-homogeneous Markov chain.</p></div><div className="outcome-symbol"><GitBranch size={42}/><small>P(t+1) = P(t) · T</small></div></section>
    <div className="notice"><AlertTriangle size={18}/><div><b>Mathematical demonstration with illustrative transition probabilities</b><p>This is not estimated from clinical data. The model assumes fixed transition probabilities per day and the Markov property (the next state depends on the current state, not the full prior history). Real clinical pathways may require time-varying or semi-Markov models, competing risks, and covariate-dependent transitions.</p></div></div>
    <section className="panel"><div className="panel-head"><div><small>SCENARIO DESIGN</small><h3>Configure the state process</h3></div><Activity size={18}/></div>
      <div className="outcome-controls">
        <label><span>Initial clinical state</span><strong>{states[initial]}</strong><select value={initial} onChange={e=>setInitial(Number(e.target.value))}>{states.map((s,i)=><option key={s} value={i}>{s}</option>)}</select><small>100% of the initial probability mass begins in this state.</small></label>
        <label><span>Time horizon</span><strong>{days} days</strong><input type="range" min="7" max="60" step="1" value={days} onChange={e=>setDays(Number(e.target.value))}/><small>One transition step represents one day.</small></label>
      </div>
      <div className="markov-scenario"><div><span>Transition scenario</span><div className="scenario-buttons"><button className={scenario==="baseline"?"selected":""} onClick={()=>setScenario("baseline")}>Baseline</button><button className={scenario==="support"?"selected":""} onClick={()=>setScenario("support")}>Enhanced support*</button></div></div><div className="markov-slider"><label> Deteriorating → Critical <b>{pct(transitionRisk)}</b></label><input type="range" min="5" max="40" value={criticalRisk} onChange={e=>setCriticalRisk(Number(e.target.value))}/><small>*Illustrative alternative transition matrix, not an estimated treatment effect.</small></div></div>
    </section>
    <div className="section-head"><div><small>STATE OCCUPANCY PROBABILITIES</small><h2>Probability trajectories</h2></div><span>DAY 0 — DAY {days}</span></div>
    <section className="panel"><div className="panel-head"><div><small>MODEL-BASED STATE PROBABILITY</small><h3>Probability of being in each state</h3></div><span className="tag">SUM = 100%</span></div>
      <LineChart series={series}/>
      <div className="markov-legend">{states.map((s,i)=><span key={s}><i style={{background:colors[i]}}/>{s}</span>)}</div>
      <div className="markov-final">{states.map((s,i)=><div key={s}><small>{s.toUpperCase()}</small><strong style={{color:colors[i]}}>{pct(last[i])}</strong></div>)}</div>
      <p className="muted-note">At each time point, the five state probabilities sum to 100%. These are marginal state-occupancy probabilities for the modeled cohort, not individual patient predictions.</p>
    </section>
    <section className="panel"><div className="panel-head"><div><small>TRANSITION MATRIX</small><h3>One-day transition probabilities</h3></div><span className="tag">ROW-STOCHASTIC</span></div>
      <div className="table-wrap"><table className="markov-table"><thead><tr><th>FROM ↓ / TO →</th>{states.map(s=><th key={s}>{s}</th>)}</tr></thead><tbody>{matrix.map((row,i)=><tr key={states[i]}><td><b>{states[i]}</b></td>{row.map((v,j)=><td key={j}><span style={{background:`${colors[j]}22`,color:colors[j]}}>{pct(v)}</span></td>)}</tr>)}</tbody></table></div>
      <div className="markov-check"><Info size={15}/> Each row sums to 1.00; Discharged and Death are absorbing states in this simplified example.</div>
    </section>
    <section className="panel"><div className="panel-head"><div><small>MATHEMATICAL FORMULATION</small><h3>How the chain evolves</h3></div><button className="icon-btn" onClick={()=>{setInitial(0);setScenario("baseline");setDays(30);setCriticalRisk(25);}} title="Reset model"><RotateCcw size={15}/></button></div>
      <div className="markov-equation">π<sub>t+1</sub> = π<sub>t</sub> T &nbsp; · &nbsp; π<sub>t</sub> = π<sub>0</sub> T<sup>t</sup></div>
      <p className="muted-note">π is the row vector of state probabilities and T is the transition matrix. The model is discrete-time and time-homogeneous. A real analysis would estimate transition probabilities from longitudinal patient-level observations and quantify uncertainty (e.g., confidence intervals or Bayesian posterior intervals).</p>
    </section>
  </div>;
}
