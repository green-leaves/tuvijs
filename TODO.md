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

- **Browser Back button** changes the URL but does not redraw the chart. Opening a shared link also
  adds an extra history entry, so leaving the page takes two presses.
- **`_dateTime` in the copied JSON** is wrong for lunar 30/2, and for 29/2 in most years, because a
  Moment cannot hold those dates. `_ngay`, `_thang` and `_nam` are correct.
- **Far-future dates.** One lunar month in each of 2057, 2072, 2085 and 2089 may be off by a day in
  the Vietnamese calendar, because the new moon falls almost exactly at midnight.

## UI overhaul

Fix first:

1. **Chart can stop matching the form.** Âm lịch and An Tử Vi redraw it, but Giới Tính, Lịch and the
   birth date do not. All of them should.
2. **Back button** (see Bugs).
3. **Analytics.** The birth date and gender are in the page address. Strip them before the address is
   sent to Google Analytics.
4. **Giới Tính** defaults to Nam, which is easy to miss. Use two buttons with neither selected.

Simplify the form:

5. The birth date appears three times. Hide the dropdowns behind "Chọn từ danh sách".
6. "Lịch" and "Âm lịch" are easy to confuse. Use "Ngày nhập theo: Dương / Âm" and "Múi giờ âm lịch:
   Việt Nam / Trung Quốc".
7. Move Tứ Hóa, Âm lịch and An Tử Vi below the main fields, under "Tùy chọn". Show their explanations
   as text, since tooltips do not work on phones.

Chart and buttons:

8. Chart text is 9-10px on phones, and the orange and green are pale on white. Darken them, and tap a
   cung to enlarge it.
9. Shared links opened on a phone should scroll to the chart.
10. Make Lưu Ảnh the main button, rename Copy Prompt to "Chép câu hỏi cho AI", add "Chép link", and
    make Copy JSON less prominent.
11. Keep Tứ Hóa in the link, show dates as DD/MM/YYYY in the chart, and set the page language to `vi`.

Worth adding:

- Tap a cung to highlight its tam hợp and xung chiếu.
- Highlight the current đại vận.
- Optional name, shown in the centre of the chart and on the saved image, but not in the link.

## Packaging

- `dist/tuvijs.js` needs a global `window`, so the package cannot be loaded in plain Node.
- The build scripts use `set`, so they only work on Windows.

## Ideas

- Note next to the birth time field: enter the local clock time at the place of birth, and subtract
  an hour if daylight saving time was in effect.
