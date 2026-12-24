import {Chi} from "../Chi";
import {Can} from "../Can";
import * as moment from "moment";
import {AmLich, HoaGiap} from "../Lich";

test('Lấy Can Chi Âm Lịch', () => {
    let amLich = new AmLich(moment('1989-10-13 11:45:00'));
    expect(amLich.nam.hoaGiap).toStrictEqual(new HoaGiap(Can.Kỷ, Chi.Tị));
    expect(amLich.thang.hoaGiap).toStrictEqual(new HoaGiap(Can.Giáp, Chi.Tuất));
    expect(amLich.ngay.hoaGiap).toStrictEqual(new HoaGiap(Can.Bính, Chi.Ngọ));
    expect(amLich.gio.hoaGiap).toStrictEqual(new HoaGiap(Can.Giáp, Chi.Ngọ));

    amLich = new AmLich(moment('1891-07-11 05:30:00'));
    expect(amLich.nam.hoaGiap).toStrictEqual(new HoaGiap(Can.Tân, Chi.Mão));
    expect(amLich.thang.hoaGiap).toStrictEqual(new HoaGiap(Can.Ất, Chi.Mùi));
    expect(amLich.ngay.hoaGiap).toStrictEqual(new HoaGiap(Can.Mậu, Chi.Tuất));
    expect(amLich.gio.hoaGiap).toStrictEqual(new HoaGiap(Can.Ất, Chi.Mão));

    amLich = new AmLich(moment('1988-08-21 14:30:00'));
    expect(amLich.nam.hoaGiap).toStrictEqual(new HoaGiap(Can.Mậu, Chi.Thìn));
    expect(amLich.thang.hoaGiap).toStrictEqual(new HoaGiap(Can.Canh, Chi.Thân));
    expect(amLich.ngay.hoaGiap).toStrictEqual(new HoaGiap(Can.Mậu, Chi.Thân));
    expect(amLich.gio.hoaGiap).toStrictEqual(new HoaGiap(Can.Kỷ, Chi.Mùi));
});

test('Lấy Can Chi Âm Lịch 23 giờ => +1 ngày', () => {
    let amLich = new AmLich(moment('1995-11-11 23:45:00'));
    expect(amLich.nam.hoaGiap).toStrictEqual(new HoaGiap(Can.Ất, Chi.Hợi));
    expect(amLich.thang.hoaGiap).toStrictEqual(new HoaGiap(Can.Bính, Chi.Tuất));
    expect(amLich.ngay.hoaGiap).toStrictEqual(new HoaGiap(Can.Đinh, Chi.Mùi));
    expect(amLich.gio.hoaGiap).toStrictEqual(new HoaGiap(Can.Canh, Chi.Tý));

    expect(amLich.ngay.val).toBe(20);
});

test('So sánh Hoa Giáp', () => {
   HoaGiap.Kỷ_Tị.equals(new HoaGiap(Can.Kỷ, Chi.Tị));
});

test('23 giờ ngày cuối tháng âm => mùng 1 tháng sau', () => {
    const amLich = new AmLich(moment.utc('1980-03-16 23:30'));
    expect([amLich.ngay.val, amLich.thang.val, amLich.nam.val]).toEqual([1, 2, 1980]);
    expect(amLich.ngay.hoaGiap).toStrictEqual(HoaGiap.Kỷ_Sửu);
});

test('23 giờ ngày cuối năm âm => mùng 1 tháng Giêng năm sau', () => {
    const amLich = new AmLich(moment.utc('1980-02-15 23:30'));
    expect([amLich.ngay.val, amLich.thang.val, amLich.nam.val]).toEqual([1, 1, 1980]);
    expect(amLich.nam.hoaGiap).toStrictEqual(HoaGiap.Canh_Thân);
});

test('23 giờ là giờ Tý của ngày hôm sau', () => {
    const amLich = new AmLich(moment.utc('1980-03-16 23:30'));
    const homSau = new AmLich(moment.utc('1980-03-17 00:30'));
    expect(amLich.gio.hoaGiap).toStrictEqual(homSau.gio.hoaGiap);
    expect(amLich.gio.val).toBe(1);
});

test('Ngày 30 tháng 2 âm lịch', () => {
    const amLich = new AmLich(moment.utc('2023-03-21 12:00'));
    expect([amLich.ngay.val, amLich.thang.val, amLich.nam.val]).toEqual([30, 2, 2023]);
    expect(amLich.ngay.hoaGiap).toStrictEqual(HoaGiap.Mậu_Dần);
});

test('Không làm thay đổi moment truyền vào', () => {
    const input = moment.utc('2023-03-21 12:00');
    new AmLich(input);
    expect(input.format('YYYY-MM-DD HH:mm')).toBe('2023-03-21 12:00');
});
