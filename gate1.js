// Gate 1: compare calc.js against the Python reference used for the Tax Tracker
// spreadsheet (same formulas, independent code).
// Reference: products/tax-tracker-2027/gate1.py in the Moira project (override with GATE1_PY).
const {estimate} = require('./calc.js');
const {execFileSync} = require('child_process');
const path = require('path');
const REF = process.env.GATE1_PY || path.join(__dirname, '..', '..', 'products', 'tax-tracker-2027', 'gate1.py');
const PY = process.platform === 'win32' ? 'py' : 'python3';
const cases = [
 {gross:60000},{gross:300000},{gross:80000,expenses:2500,status:'mfj',w2:100000,withheld:9000},
 {gross:350},{gross:90000,lastYearTax:5000,highAgi:true},{gross:70000,expenses:2000,stateRate:5},
 {gross:0},{gross:150000,expenses:20000,w2:180000},{gross:45000,expenses:50000}];
let pass = 0;
for (const c of cases) {
  const args = [c.gross||0, 0, c.expenses||0, 0, c.status==='mfj'?'Married Filing Jointly':'Single',
    c.w2||0, c.withheld||0, (c.stateRate||0)/100, c.lastYearTax||0, c.highAgi?'Yes':'No'];
  const r = JSON.parse(execFileSync(PY, [path.join(__dirname, 'ref.py'), REF, JSON.stringify(args)]).toString());
  const j = estimate(c);
  const got = {se:j.se, it:j.income, st:j.state, tot:j.total, req:j.required};
  const ok = ['se','it','st','tot','req'].every(k => Math.abs(r[k]-got[k]) < 0.01);
  pass += ok; console.log(ok?'PASS':'FAIL', JSON.stringify(c), Math.round(j.total), Math.round(r.tot));
}
console.log(pass+'/'+cases.length+' passed');
process.exitCode = pass === cases.length ? 0 : 1;
