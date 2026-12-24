# Open issues

## Needs a decision

- **Leap months (tháng nhuận).** A birth in a leap month is treated as the ordinary month with the
  same number. The chart shows no "nhuận" label, and Âm mode has no way to enter a leap month.
  Decide the rule: same month, next month, or split at day 15.
- **Thiên Giải, Địa Giải** (`anThienGiaiDiaGiai`) are placed by lunar year. The usual rule is by
  lunar month. The existing test (1989, month 9) passes either way, so it does not settle this.
- **Hoa Cái** (`anHoaCai`) is placed at Hợi for Hợi/Mão/Mùi years. The pattern of the other three
  groups points to Mùi.
- **Âm Sát** (`anAmSat`) is placed at Mão for months 6 and 12. The pattern of the other months
  points to Thìn.

## Bugs

- **Invalid dates fail silently.** Entering a date such as solar 31/2 throws an error and leaves the
  previous chart on screen, with no message.
- **Browser Back button** changes the URL but does not redraw the chart.
- **`_dateTime` in the copied JSON** is wrong for lunar 30/2, and for 29/2 in most years, because a
  Moment cannot hold those dates. `_ngay`, `_thang` and `_nam` are correct.
- **Far-future dates.** One lunar month in each of 2057, 2072, 2085 and 2089 may be off by a day in
  the Vietnamese calendar, because the new moon falls almost exactly at midnight.

## Packaging

- `dist/tuvijs.js` needs a global `window`, so the package cannot be loaded in plain Node.
- The build scripts use `set`, so they only work on Windows.

## Ideas

- Note next to the birth time field: enter the local clock time at the place of birth, and subtract
  an hour if daylight saving time was in effect.
