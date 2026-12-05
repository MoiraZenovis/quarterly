# Quarterly: 2027 estimated tax calculator for freelancers

**Live:** https://moirazenovis.github.io/quarterly/

What do I send the IRS this quarter? Enter your expected 2027 freelance (1099) income and expenses and get:

- self-employment tax (15.3%, with the 2027 Social Security wage base of $192,300 reduced only by your own wages, and the $400 threshold), plus the 0.9% Additional Medicare tax
- federal income tax with the 2027 brackets, standard deduction and the 20% QBI deduction, including the 2027 phase-out ($208,300 / $416,600), the faster phase-out for professional-service businesses, and the $415 minimum
- an optional flat state rate on your freelance profit (shown separately from the IRS payment), your and your spouse's W-2 wages, and full-year withholding (including the 0.9% employers withhold on wages over $200,000)
- a set-aside percentage that counts only the tax your freelance work adds
- the quarterly payment, using the IRS safe harbor (100% / 110% of last year's tax) when that's lower, or $0 if you owed no tax last year
- the four 2027 due dates: Apr 15, Jun 15, Sep 15 2027 and Jan 18 2028

Everything runs in the browser. There's no tracking, no cookies, and no build step: one HTML file and `calc.js`.

## Run the tests
```
node test.js
```
Input rules: amounts accept `72,000`, `72000`, `80k` and `1.2m`; negatives, `72.000`-style thousands and amounts over $100 million are rejected with a message. The state rate accepts `5`, `5.5` or `5,5` and must be 0 to 100.

Assumes the filer is the one with the freelance income. Not covered: credits, itemized deductions, retirement and health-insurance deductions, head of household and married filing separately, and state rules beyond a flat rate.

## Want it to update all year?
The [2027 Freelancer Tax Tracker](https://moirazenova.gumroad.com/l/freelancer-tax-tracker-2027) spreadsheet uses the same 2027 rules (QBI phase-out, Additional Medicare, safe harbor) on your logged payments and expenses, and tells you how much to set aside each time you get paid. It is a separate product with its own tests; see its Start Here tab for what it covers.

## How it was made
The code was written with an AI coding assistant. The 2027 figures come from IRS Rev. Proc. 2026-35 and the SSA wage-base announcement, and `test.js` checks the results against hand-worked cases and a separate reference model.

*A planning tool, not tax advice.*

MIT licensed.
