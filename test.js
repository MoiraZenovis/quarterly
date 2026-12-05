// Run: node test.js  (expected figures were cross-checked against an independent Python model
// and hand-worked examples)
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
const total = cases.length + 2;
console.log(`${ok}/${total} passed`);
process.exit(ok === total ? 0 : 1);
