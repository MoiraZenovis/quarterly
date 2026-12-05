# Quarterly: 2027 estimated tax calculator for freelancers

**Live:** https://moirazenovis.github.io/quarterly/

What do I send the IRS this quarter? Enter your expected 2027 freelance (1099) income and expenses and get:

- self-employment tax (15.3%, with the 2027 Social Security wage base of $192,300 reduced only by your own wages, and the $400 threshold), plus the 0.9% Additional Medicare tax
- federal income tax with the 2027 brackets, standard deduction and the 20% QBI deduction, including the 2027 phase-out ($208,300 / $416,600) and the $415 minimum
- an optional flat state rate (shown separately from the IRS payment), your and your spouse's W-2 wages, and full-year withholding
- the quarterly payment, using the IRS safe harbor (100% / 110% of last year's tax) when that's lower
- the four 2027 due dates: Apr 15, Jun 15, Sep 15 2027 and Jan 18 2028

Everything runs in the browser. There's no tracking, no cookies, and no build step: one HTML file and `calc.js`.

## Run the tests
```
node test.js
```

## Want it to update all year?
The [2027 Freelancer Tax Tracker](https://moirazenova.gumroad.com/l/freelancer-tax-tracker-2027) spreadsheet does the same math from your actual payments, and tells you how much to set aside each time you get paid.

*A planning tool, not tax advice.*

MIT licensed.
