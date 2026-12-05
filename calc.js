// 2027 US federal estimated tax for self-employed people.
// Figures: IRS Rev. Proc. 2026-35 (brackets, standard deduction, sec. 199A thresholds and
// minimum deduction) and the SSA 2027 wage base. Additional Medicare thresholds are statutory.
(function (root) {
  const BR = {
    single: [[0, .10], [12800, .12], [52025, .22], [109125, .24], [208325, .32], [264550, .35], [661375, .37]],
    mfj:    [[0, .10], [25600, .12], [104050, .22], [218250, .24], [416650, .32], [529100, .35], [793650, .37]],
  };
  const STD = { single: 16600, mfj: 33200 };
  const SS_BASE = 192300;
  const ADDL_MED = { single: 200000, mfj: 250000 };          // 0.9% Additional Medicare Tax
  const QBI_THRESHOLD = { single: 208300, mfj: 416600 };     // Rev. Proc. 2026-35 sec. 3.28
  const QBI_RANGE = { single: 75000, mfj: 150000 };          // phase-in range ends 283,300 / 566,600
  const QBI_MIN = 415, QBI_MIN_BASE = 1030;                  // sec. 199A(i), 2027 amounts

  function bracketTax(x, t) {
    let tax = 0;
    for (let i = 0; i < t.length; i++) {
      const lo = t[i][0], hi = i + 1 < t.length ? t[i + 1][0] : Infinity;
      if (x > lo) tax += (Math.min(x, hi) - lo) * t[i][1];
    }
    return tax;
  }

  // o: gross, expenses, status ('single'|'mfj'), w2 (your own wages), spouseW2 (joint only),
  //    withheld (expected federal withholding for all of 2027), stateRate (%), lastYearTax, highAgi,
  //    sstb (true for a specified service business)
  function estimate(o) {
    const status = o.status === 'mfj' ? 'mfj' : 'single';
    const num = v => (isFinite(+v) && +v > 0 ? +v : 0);
    const gross = num(o.gross), exp = num(o.expenses), w2 = num(o.w2);
    const spouseW2 = status === 'mfj' ? num(o.spouseW2) : 0, withheld = num(o.withheld);
    const stateRate = Math.min(num(o.stateRate), 100) / 100, last = num(o.lastYearTax);
    const wages = w2 + spouseW2;

    // Self-employment tax. Only your OWN wages use up the Social Security wage base.
    const net = gross - exp;
    const ne = Math.max(0, net * 0.9235);
    const owesSE = ne >= 400;
    const ss = owesSE ? Math.min(ne, Math.max(0, SS_BASE - w2)) * 0.124 : 0;
    const med = owesSE ? ne * 0.029 : 0;
    const se = ss + med;
    // Additional Medicare Tax on SE income above the threshold, reduced by all wages on the return.
    const addlMed = owesSE ? Math.max(0, ne - Math.max(0, ADDL_MED[status] - wages)) * 0.009 : 0;

    // Income tax
    const agi = Math.max(0, net + wages - se / 2);
    const pre = Math.max(0, agi - STD[status]);
    const qbiIncome = Math.max(0, net - se / 2);
    // Above the threshold a sole proprietor with no employees or business property loses the
    // deduction across the phase-in range. For a specified service business (consulting, law,
    // accounting, health, finance...) only (1-p) of QBI counts AND the wage-limit reduction applies,
    // so the deduction is 20% x QBI x (1-p)^2. Otherwise it is 20% x QBI x (1-p).
    const phase = Math.min(1, Math.max(0, (pre - QBI_THRESHOLD[status]) / QBI_RANGE[status]));
    let qbi = Math.min(qbiIncome * 0.2 * (1 - phase) * (o.sstb ? (1 - phase) : 1), pre * 0.2);
    if (qbiIncome >= QBI_MIN_BASE) qbi = Math.max(qbi, QBI_MIN);   // sec. 199A(i) minimum, not capped
    const taxable = Math.max(0, pre - qbi);
    const income = taxable > 0 ? bracketTax(taxable, BR[status]) : 0;

    // Federal total, safe harbor and what's left after withholding
    const fedTax = income + se + addlMed;
    const safe = last > 0 ? last * (o.highAgi ? 1.1 : 1) : Infinity;
    const fedDue = Math.max(0, fedTax - withheld);
    const fedRequired = Math.max(0, Math.min(fedTax, safe) - withheld);
    const quarterly = fedRequired / 4;

    // State: a flat rate on AGI, paid separately to the state
    const state = agi * stateRate;
    const stateQuarterly = state / 4;

    const total = fedDue + state;
    const setAside = net > 0 ? Math.min(1, total / net) : 0;
    return { net, se, ss, med, addlMed, qbi, qbiPhase: phase, taxable, income, fedTax, fedDue, fedRequired,
             quarterly, state, stateQuarterly, total, required: fedRequired, setAside, usedSafeHarbor: safe < fedTax };
  }
  const DUE = ['2027-04-15', '2027-06-15', '2027-09-15', '2028-01-18'];
  const api = { estimate, bracketTax, DUE };
  if (typeof module !== 'undefined') module.exports = api; else root.TaxCalc = api;
})(this);
