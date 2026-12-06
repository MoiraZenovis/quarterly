// Run: node test.js  (expected figures were cross-checked against a separately written reference
// model and hand-worked examples)
const { estimate } = require('./calc.js');
const cases = [
  [{ gross: 60000 }, 11981],
  [{ gross: 300000 }, 90014],                                              // QBI phased out, Additional Medicare
  [{ gross: 80000, expenses: 2500, status: 'mfj', w2: 100000, withheld: 9000 }, 18406],
  [{ gross: 350 }, 0],
  [{ gross: 70000, expenses: 2000, stateRate: 5 }, 16985],
  [{ gross: 150000, expenses: 20000, w2: 180000 }, 75332],
  [{ gross: 45000, expenses: 50000 }, 0],
  [{ gross: 80000, status: 'mfj', spouseW2: 180000 }, 45803],               // spouse wages don't use your SS base
];
let ok = 0;
for (const [input, want] of cases) {
  const got = Math.round(estimate(input).total);
  const pass = got === want; ok += pass;
  console.log(pass ? 'PASS' : 'FAIL', JSON.stringify(input), got, want);
}
const sh = estimate({ gross: 90000, lastYearTax: 5000, highAgi: true });
const shPass = sh.required === 5500 && sh.usedSafeHarbor; ok += shPass;
console.log(shPass ? 'PASS' : 'FAIL', 'safe harbor 110%', sh.required);
const wh = estimate({ gross: 60000, lastYearTax: 10000, withheld: 9000 });
const whPass = wh.quarterly === 250; ok += whPass;
console.log(whPass ? 'PASS' : 'FAIL', 'safe harbor counts withholding', wh.quarterly);
// Red-team round 1 fixes (hand-worked)
const checks = [
  ['state tax on freelance profit only = 2,788', Math.round(estimate({ gross: 60000, w2: 90000, withheld: 12000, stateRate: 5 }).state), 2788],
  ['owed nothing in 2026: no estimates required', estimate({ gross: 60000, lastYearZero: true }).quarterly, 0],
  ['0.9% employer withholding on wages over 200k counts as paid = 540', Math.round(estimate({ gross: 50000, w2: 260000 }).addlWithheld), 540],
  ['Additional Medicare on wages + SE = 540 + 416', Math.round(estimate({ gross: 50000, w2: 260000 }).addlMed), 956],
  ['set-aside excludes tax on wages (w2 70k, no withholding)', estimate({ gross: 40000, w2: 70000 }).setAside < 0.35, true],
  ['no $415 QBI minimum for a professional service past the phase-out', estimate({ gross: 400000, sstb: true }).qbi, 0],
  ['set-aside is a share of gross payments (60k, 10k expenses)', Math.round(estimate({ gross: 60000, expenses: 10000 }).setAside * 1000), Math.round(estimate({ gross: 60000, expenses: 10000 }).bizTax / 60 )],
  ['wage shortfall flagged when withholding < wage tax', estimate({ gross: 40000, w2: 70000, withheld: 2000 }).wageShortfall > 0, true],
  // Red-team round 2 (reference model and hand-worked)
  ['QBI phase-in, not a professional service: federal tax 65,738.24', Math.round(estimate({ gross: 250000 }).fedTax * 100), 6573824],
  ['$415 QBI minimum above the joint phase-out (MFJ, 700k)', estimate({ gross: 700000, status: 'mfj' }).qbi, 415],
  ['Additional Medicare with spouse wages 240k: (55,410 - 10,000) x 0.9% = 408.69', Math.round(estimate({ gross: 60000, status: 'mfj', spouseW2: 240000 }).addlMed * 100), 40869],
  ['under $1,000 owed (5k profit): SE tax 706.48, no income tax', Math.round(estimate({ gross: 5000 }).fedDue * 100), 70648],
  ['due dates', require('./calc.js').DUE.join(','), '2027-04-15,2027-06-15,2027-09-15,2028-01-18'],
];
for (const [label, got, want] of checks) { const p = got === want; ok += p; console.log(p ? 'PASS' : 'FAIL', label, got); }
const total = cases.length + 2 + checks.length;
console.log(`${ok}/${total} passed`);
process.exit(ok === total ? 0 : 1);
