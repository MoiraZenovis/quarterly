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
  const EMPLOYER_ADDL = 200000;                              // employers withhold 0.9% over this, per person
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
  const num = v => (isFinite(+v) && +v > 0 ? +v : 0);

  // Federal tax for one set of inputs (no withholding, no safe harbor).
  function federal(status, net, w2, spouseW2, sstb) {
    const wages = w2 + spouseW2;
    // Self-employment tax. Only your OWN wages use up the Social Security wage base.
    const ne = Math.max(0, net * 0.9235);
    const owesSE = ne >= 400;
    const ss = owesSE ? Math.min(ne, Math.max(0, SS_BASE - w2)) * 0.124 : 0;
    const med = owesSE ? ne * 0.029 : 0;
    const se = ss + med;
    // Additional Medicare (Form 8959): on wages over the threshold, and on SE earnings over the
    // threshold left after wages.
    const addlWages = Math.max(0, wages - ADDL_MED[status]) * 0.009;
    const addlSE = owesSE ? Math.max(0, ne - Math.max(0, ADDL_MED[status] - wages)) * 0.009 : 0;
    // Employers withhold 0.9% on each person's wages over $200,000; that counts as paid.
    const addlWithheld = (Math.max(0, w2 - EMPLOYER_ADDL) + Math.max(0, spouseW2 - EMPLOYER_ADDL)) * 0.009;

    const agi = Math.max(0, net + wages - se / 2);
    const pre = Math.max(0, agi - STD[status]);
    const qbiIncome = Math.max(0, net - se / 2);
    // Above the threshold a sole proprietor with no employees or business property loses the
    // deduction across the phase-in range. For a specified service business only (1-p) of QBI
    // counts AND the wage-limit reduction applies: 20% x QBI x (1-p)^2. Otherwise 20% x QBI x (1-p).
    const phase = Math.min(1, Math.max(0, (pre - QBI_THRESHOLD[status]) / QBI_RANGE[status]));
    // A specified service business above the threshold only counts the applicable percentage
    // (1-p) of its QBI, and none of it once fully phased out (sec. 199A(d)(3)).
    const qbiCounted = qbiIncome * (sstb ? (1 - phase) : 1);
    let qbi = Math.min(qbiCounted * 0.2 * (1 - phase), pre * 0.2);
    if (qbiCounted >= QBI_MIN_BASE) qbi = Math.max(qbi, QBI_MIN);  // sec. 199A(i) minimum, not capped
    const taxable = Math.max(0, pre - qbi);
    const income = taxable > 0 ? bracketTax(taxable, BR[status]) : 0;
    const addlMed = addlWages + addlSE;
    return { ss, med, se, addlMed, addlWithheld, agi, qbiIncome, qbi, phase, taxable, income,
             tax: income + se + addlMed };
  }

  // o: gross, expenses, status ('single'|'mfj'), w2 (your own wages), spouseW2 (joint only),
  //    withheld (federal income tax withheld for all of 2027), stateRate (%), lastYearTax,
  //    lastYearZero (owed no 2026 tax), highAgi, sstb (specified service business)
  function estimate(o) {
    const status = o.status === 'mfj' ? 'mfj' : 'single';
    const gross = num(o.gross), exp = num(o.expenses), w2 = num(o.w2);
    const spouseW2 = status === 'mfj' ? num(o.spouseW2) : 0;
    const stateRate = Math.min(num(o.stateRate), 100) / 100, last = num(o.lastYearTax);
    const net = gross - exp;

    const f = federal(status, net, w2, spouseW2, !!o.sstb);
    const base = federal(status, 0, w2, spouseW2, !!o.sstb);      // same return without the business
    const withheld = num(o.withheld) + f.addlWithheld;

    // Safe harbor (IRC 6654): 100% / 110% of last year's tax; a $0 prior year means no estimates.
    // This year's side uses 100% of the estimate (the law allows 90%) to leave a margin.
    const safe = o.lastYearZero ? 0 : (last > 0 ? last * (o.highAgi ? 1.1 : 1) : Infinity);
    const fedDue = Math.max(0, f.tax - withheld);
    const fedRequired = Math.max(0, Math.min(f.tax, safe) - withheld);
    const quarterly = fedRequired / 4;

    // State: flat rate on the business profit only (wages are normally covered by state withholding)
    const state = Math.max(0, net - f.se / 2) * stateRate;
    const stateQuarterly = state / 4;

    // Set-aside: only the tax the freelance income ADDS, as a share of each gross client payment
    const bizTax = Math.max(0, f.tax - base.tax) + state;
    const setAside = net > 0 && gross > 0 ? Math.min(1, bizTax / gross) : 0;
    const wageShortfall = Math.max(0, base.tax - withheld);         // withholding too low for wages alone

    return { net, se: f.se, ss: f.ss, med: f.med, addlMed: f.addlMed, addlWithheld: f.addlWithheld,
             qbi: f.qbi, qbiIncome: f.qbiIncome, qbiPhase: f.phase, taxable: f.taxable, income: f.income,
             fedTax: f.tax, withheldTotal: withheld, fedDue, fedRequired, required: fedRequired, quarterly,
             state, stateQuarterly, total: fedDue + state, setAside, bizTax, wageShortfall,
             usedSafeHarbor: safe < f.tax };
  }
  const DUE = ['2027-04-15', '2027-06-15', '2027-09-15', '2028-01-18'];
  const api = { estimate, bracketTax, DUE };
  if (typeof module !== 'undefined') module.exports = api; else root.TaxCalc = api;
})(this);
