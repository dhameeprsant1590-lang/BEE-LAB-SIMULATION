import { describe, expect, it } from 'vitest';
import { deltaToStar, solveCurrentDivider, solveLinearSystem, solveOhmsLaw, solveTheveninLoad, solveVoltageDivider, starToDelta } from './solvers';
describe('numerical solvers',()=>{
  it('solves each Ohm law unknown',()=>{expect(solveOhmsLaw({voltage:12,current:2}).answer).toBe(6);expect(solveOhmsLaw({voltage:12,resistance:6}).answer).toBe(2);expect(solveOhmsLaw({current:2,resistance:6}).answer).toBe(12);});
  it('rejects invalid input',()=>{expect(()=>solveOhmsLaw({voltage:2})).toThrow();expect(()=>solveOhmsLaw({voltage:2,current:0})).toThrow();});
  it('converts equal delta and star networks',()=>{const s=deltaToStar(3,3,3);expect(s.R_A).toBe(1);const d=starToDelta(1,1,1);expect(d.R_AB).toBe(3);});
  it('solves simultaneous equations with pivoting',()=>{expect(solveLinearSystem([[0,2],[1,1]],[4,3])).toEqual([1,2]);});
  it('rejects singular systems',()=>{expect(()=>solveLinearSystem([[1,2],[2,4]],[1,2])).toThrow(/singular/i);});
  it('solves two-branch current and voltage dividers',()=>{expect(solveCurrentDivider(3,6,3).branch1).toBe(1);expect(solveCurrentDivider(3,6,3).branch2).toBe(2);expect(solveVoltageDivider(12,6,6).outputVoltage).toBe(6);});
  it('solves a Thevenin load and checks its terminal voltage',()=>{const result=solveTheveninLoad(12,3,3);expect(result.current).toBe(2);expect(result.loadVoltage).toBe(6);});
});
