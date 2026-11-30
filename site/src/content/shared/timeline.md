---
# The career timeline: the stack chart (Stacks), the small chart in the hero and the 3D stack
# graph. The same in every language. Years are decimal: 2021.75 is the start of October 2021.

# the time axis
start: 2003
end: 2027
axisYears: [2005, 2010, 2015, 2020, 2025]

# Start of every role: the dots on the trunk of the 3D stack graph. From 2013 on these are the
# months of the Experience section; the earlier ones are the first year of each row of the
# Earlier ledger, which gives no months.
roleStarts: [2003.67, 2008, 2009, 2010, 2011, 2012, 2013.42, 2015.25, 2017, 2019.25, 2020.33, 2021.75]

# Seniority band under the chart; the labels are `levels` in <locale>/stacks.md, in this order.
levelSpans:
  - { from: 2003.67, to: 2007.58, current: false }
  - { from: 2007.58, to: 2012, current: false }
  - { from: 2012, to: 2020.33, current: false }
  - { from: 2020.33, to: 2026.58, current: true }

# Newest first. `years` is the printed span. `labelSide` is the side of the label in the 2D
# chart: before the bar (late starters), after it (2003 starters), or inside it (a bar that
# spans the whole axis leaves no room on either side). `segments` are eras within the span,
# marked inside the bar and as dots on the 3D branch. `gaps` are years inside the span when the
# stack was not used: a break in the bar, and in the 3D graph the branch merges back and forks
# off again. The order also sets the lane of each branch in the 3D graph (LANE_PLAN in
# src/scripts/scene/graph/lane-plan.ts).
stacks:
  - { name: Java Spring, from: 2021.75, to: 2026.58, years: 2021–26, current: true, labelSide: before }
  - { name: Angular, from: 2020.33, to: 2026.58, years: 2020–26, current: true, labelSide: before }
  # Ionic at ROKSH (May 2020 – Oct 2021), Ionic and Flutter again at CareDx from 2025
  - name: Ionic · Flutter
    from: 2020.33
    to: 2026.58
    years: 2020–21 · 2025–26
    current: true
    labelSide: before
    gaps:
      - { from: 2021.75, to: 2025 }
  - { name: React, from: 2018, to: 2020.33, years: 2018–20, current: false, labelSide: before }
  - { name: TypeScript, from: 2017, to: 2026.58, years: 2017–26, current: true, labelSide: before }
  - { name: .NET · C#, from: 2015.25, to: 2021.83, years: 2015–21, current: false, labelSide: before }
  - { name: PHP · Symfony, from: 2003.67, to: 2017, years: 2003–16, current: false, labelSide: after }
  - { name: Flash · ActionScript, from: 2003.67, to: 2010.75, years: 2003–10, current: false, labelSide: after }
  # under every other stack, from MySQL through Oracle PL/SQL and MSSQL to SQLite: drawn last, as the base
  - name: SQL
    from: 2003.67
    to: 2026.58
    years: 2003–26
    current: true
    labelSide: inside
    # MySQL with PHP; Oracle PL/SQL at AsystANT; MSSQL / T-SQL from Outlast to ROKSH; SQLite at CareDx
    segments:
      - { name: MySQL, from: 2003.67, to: 2013.42, years: 2003–13 }
      - { name: Oracle, from: 2013.42, to: 2015.25, years: 2013–15 }
      - { name: MSSQL, from: 2015.25, to: 2021.75, years: 2015–21 }
      - { name: SQLite, from: 2021.75, to: 2026.58, years: 2021–26 }
---
