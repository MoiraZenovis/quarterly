// 2027 US federal estimated tax for self-employed people. Figures: IRS Rev. Proc. 2026 inflation adjustments and SSA 2027 wage base.
(function (root) {
  const BR = {
    single: [[0, .10], [12800, .12], [52025, .22], [109125, .24], [208325, .32], [264550, .35], [661375, .37]],
    mfj:    [[0, .10], [25600, .12], [104050, .22], [218250, .24], [416650, .32], [529100, .35], [793650, .37]],
  };
  const STD = { single: 16600, mfj: 33200 };
  const SS_BASE = 192300;
  function bracketTax(x, t) {
    let tax = 0;
    for (let i = 0; i < t.length; i++) {
      const lo = t[i][0], hi = i + 1 < t.length ? t[i + 1][0] : Infinity;
      if (x > lo) tax += (Math.min(x, hi) - lo) * t[i][1];
    }
    return tax;
  }
  function estimate(o) {
    const status = o.status === 'mfj' ? 'mfj' : 'single';
    const num = v => (isFinite(+v) && +v > 0 ? +v : 0);
    const gross = num(o.gross), exp = num(o.expenses), w2 = num(o.w2), withheld = num(o.withheld);
    const state = Math.min(num(o.stateRate), 100) / 100, last = num(o.lastYearTax);
    const net = gross - exp;
    const ne = Math.max(0, net * 0.9235);
    const ss = ne < 400 ? 0 : Math.min(ne, Math.max(0, SS_BASE - w2)) * 0.124;
    const med = ne < 400 ? 0 : ne * 0.029;
    const se = ss + med;
    const pre = Math.max(0, net + w2 - se / 2 - STD[status]);
    const qbi = Math.max(0, Math.min((net - se / 2) * 0.2, pre * 0.2));
    const taxable = pre - qbi;
    const income = taxable > 0 ? bracketTax(taxable, BR[status]) : 0;
    const st = Math.max(0, net + w2 - se / 2) * state;
    const total = Math.max(0, income + se + st - withheld);
    const safe = last > 0 ? last * (o.highAgi ? 1.1 : 1) : Infinity;
    const required = Math.min(total, safe);
    const quarterly = required / 4;
    const setAside = net > 0 ? Math.min(1, total / net) : 0;
    return { net, se, ss, med, qbi, taxable, income, state: st, total, required, quarterly, setAside, usedSafeHarbor: safe < total };
  }
  const DUE = ['2027-04-15', '2027-06-15', '2027-09-15', '2028-01-18'];
  const api = { estimate, bracketTax, DUE };
  if (typeof module !== 'undefined') module.exports = api; else root.TaxCalc = api;
})(this);
