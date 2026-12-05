"""Run ref() from the Tax Tracker's Python reference (gate1.py) on JSON args.
Only the pure tax math is loaded: lines that touch the spreadsheet build
(openpyxl, SRC, RECALC) are skipped so this works on any machine.
  py ref.py <path-to-gate1.py> '[60000,0,0,0,"Single",0,0,0,0,"No"]'
"""
import json, sys

src = open(sys.argv[1], encoding="utf-8").read().split("def run")[0]
skip = ("from openpyxl", "SRC=", "RECALC=")
code = "\n".join(l for l in src.splitlines() if not l.startswith(skip))
ns = {}
exec(code, ns)
print(json.dumps(ns["ref"](*json.loads(sys.argv[2]))))
