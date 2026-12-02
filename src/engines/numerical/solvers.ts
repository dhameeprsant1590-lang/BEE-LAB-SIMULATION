export type Step = { label: string; expression: string };
export type Solution = { answer: number; unit: string; steps: Step[]; verification: string };
const positive = (name: string, value: number) => { if (!Number.isFinite(value) || value <= 0) throw new Error(`${name} must be a finite value greater than zero.`); };
const finite = (name: string, value: number) => { if (!Number.isFinite(value)) throw new Error(`${name} must be a finite number.`); };
const clean = (n: number) => Number(Number(n.toPrecision(10)));

export function solveOhmsLaw(given: { voltage?:number; current?:number; resistance?:number }): Solution {
  const entries = Object.entries(given).filter(([,v]) => v !== undefined);
  if (entries.length !== 2) throw new Error('Enter exactly two known quantities.');
  for (const [k,v] of entries) { finite(k, v!); if (k === 'resistance') positive(k, v!); }
  const [a,b] = entries as [ [string,number], [string,number] ]; let answer:number, unit:string, formula:string, result:string;
  const values = Object.fromEntries(entries) as Record<string,number>;
  if ('voltage' in values && 'current' in values) { answer=values.voltage/values.current; unit='Ω'; formula='R = V / I'; result=`R = ${values.voltage} / ${values.current} = ${clean(answer)} Ω`; }
  else if ('voltage' in values && 'resistance' in values) { answer=values.voltage/values.resistance; unit='A'; formula='I = V / R'; result=`I = ${values.voltage} / ${values.resistance} = ${clean(answer)} A`; }
  else if ('current' in values && 'resistance' in values) { answer=values.current*values.resistance; unit='V'; formula='V = IR'; result=`V = ${values.current} × ${values.resistance} = ${clean(answer)} V`; }
  else throw new Error(`Unsupported known values: ${a[0]}, ${b[0]}`);
  if (!Number.isFinite(answer)) throw new Error('The calculation is outside the supported numeric range.');
  return { answer:clean(answer), unit, steps:[{label:'Relationship',expression:'V = IR'},{label:'Rearrange',expression:formula},{label:'Substitute',expression:result}],verification:'Substitute the result back into V = IR.' };
}

export function deltaToStar(rAB:number,rBC:number,rCA:number) {
  [rAB,rBC,rCA].forEach((v,i)=>positive(`Delta resistance ${i+1}`,v)); const sum=rAB+rBC+rCA;
  return { R_A:clean(rAB*rCA/sum), R_B:clean(rAB*rBC/sum), R_C:clean(rBC*rCA/sum), steps:[`ΣΔ = ${rAB} + ${rBC} + ${rCA} = ${clean(sum)} Ω`,`R_A = R_AB × R_CA / ΣΔ = ${clean(rAB*rCA/sum)} Ω`,`R_B = R_AB × R_BC / ΣΔ = ${clean(rAB*rBC/sum)} Ω`,`R_C = R_BC × R_CA / ΣΔ = ${clean(rBC*rCA/sum)} Ω`] };
}
export function starToDelta(rA:number,rB:number,rC:number) {
  [rA,rB,rC].forEach((v,i)=>positive(`Star resistance ${i+1}`,v)); const sum=rA*rB+rB*rC+rC*rA;
  return { R_AB:clean(sum/rC), R_BC:clean(sum/rA), R_CA:clean(sum/rB), steps:[`Pairwise product sum = ${clean(sum)} Ω²`,`R_AB = (R_A R_B + R_B R_C + R_C R_A) / R_C = ${clean(sum/rC)} Ω`,`R_BC = pairwise product sum / R_A = ${clean(sum/rA)} Ω`,`R_CA = pairwise product sum / R_B = ${clean(sum/rB)} Ω`] };
}

export function solveCurrentDivider(totalCurrent:number,r1:number,r2:number) {
  finite('Total current',totalCurrent); positive('R₁',r1); positive('R₂',r2);
  const i1=clean(totalCurrent*r2/(r1+r2)); const i2=clean(totalCurrent*r1/(r1+r2));
  return { branch1:i1, branch2:i2, steps:[`I₁ = Iₜ × R₂/(R₁+R₂) = ${totalCurrent} × ${r2}/(${r1}+${r2}) = ${i1} A`,`I₂ = Iₜ × R₁/(R₁+R₂) = ${totalCurrent} × ${r1}/(${r1}+${r2}) = ${i2} A`], verification:`I₁ + I₂ = ${clean(i1+i2)} A, matching Iₜ = ${totalCurrent} A.` };
}

export function solveVoltageDivider(inputVoltage:number,r1:number,r2:number) {
  finite('Input voltage',inputVoltage); positive('R₁',r1); positive('R₂',r2);
  const output=clean(inputVoltage*r2/(r1+r2)); const current=clean(inputVoltage/(r1+r2));
  return { outputVoltage:output, current, steps:[`R_total = R₁ + R₂ = ${clean(r1+r2)} Ω`,`I = V_in/R_total = ${current} A`,`V_out = I × R₂ = ${output} V`], verification:`V₁ + V₂ = ${clean(inputVoltage-r2*current+output)} V; V_out is measured across R₂.` };
}

export function solveTheveninLoad(vth:number,rth:number,loadResistance:number) {
  finite('Thevenin voltage',vth); positive('Thevenin resistance',rth); positive('Load resistance',loadResistance);
  const current=clean(vth/(rth+loadResistance)); const loadVoltage=clean(current*loadResistance);
  return { current, loadVoltage, steps:[`I_L = V_th/(R_th+R_L) = ${vth}/(${rth}+${loadResistance}) = ${current} A`,`V_L = I_L × R_L = ${current} × ${loadResistance} = ${loadVoltage} V`], verification:`V_L + I_L R_th = ${clean(loadVoltage+current*rth)} V, matching V_th = ${vth} V.` };
}

export function solveLinearSystem(matrix:number[][], rhs:number[]) {
  const n=rhs.length; if (!n || matrix.length!==n || matrix.some(r=>r.length!==n)) throw new Error('The coefficient matrix must be a non-empty square matrix.');
  const a=matrix.map((row,i)=>[...row,rhs[i]]); if (a.flat().some(v=>!Number.isFinite(v))) throw new Error('Matrix values must be finite.');
  for(let col=0;col<n;col++){ let pivot=col; for(let row=col+1;row<n;row++) if(Math.abs(a[row][col])>Math.abs(a[pivot][col])) pivot=row;
    if(Math.abs(a[pivot][col])<1e-12) throw new Error('The circuit equations have no unique solution (singular matrix).');
    [a[col],a[pivot]]=[a[pivot],a[col]]; const d=a[col][col]; for(let j=col;j<=n;j++) a[col][j]/=d;
    for(let row=0;row<n;row++){if(row===col)continue; const f=a[row][col]; for(let j=col;j<=n;j++)a[row][j]-=f*a[col][j];}
  }
  return a.map(row=>clean(row[n]));
}
