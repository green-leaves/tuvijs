import * as moment from "moment";
import {AmLich} from "../Lich";
import {LoaiAmLich} from "../LoaiAmLich";
import {AmDuong, GioiTinh} from "../AmDuong";
import {LaSo} from "../../tuvi/LaSo";

const amLich = (ngay: string, loai?: LoaiAmLich) => {
    const lich = new AmLich(moment.utc(`${ngay} 12:00`), AmDuong.Dương, loai);
    return `${lich.ngay.val}/${lich.thang.val}/${lich.nam.val}`;
};

const duongLich = (ngayAm: string, loai?: LoaiAmLich) =>
    LaSo.new(`${ngayAm} 12:00`, GioiTinh.Nam, AmDuong.Âm, loai).duongLich.format('YYYY-MM-DD');

// [năm, Tết Việt Nam, Tết Trung Quốc]
const tet = [
    [1968, '1968-01-29', '1968-01-30'],
    [1969, '1969-02-16', '1969-02-17'],
    [1985, '1985-01-21', '1985-02-20'],
    [2007, '2007-02-17', '2007-02-18'],
    [2024, '2024-02-10', '2024-02-10'],
    [2030, '2030-02-02', '2030-02-03'],
] as [number, string, string][];

test.each(tet)('Tết %i: dương sang âm', (nam, viet, trung) => {
    expect(amLich(viet)).toBe(`1/1/${nam}`);
    expect(amLich(viet, LoaiAmLich.Việt_Nam)).toBe(`1/1/${nam}`);
    expect(amLich(trung, LoaiAmLich.Trung_Quốc)).toBe(`1/1/${nam}`);
});

test.each(tet)('Tết %i: âm sang dương', (nam, viet, trung) => {
    expect(duongLich(`${nam}-01-01`)).toBe(viet);
    expect(duongLich(`${nam}-01-01`, LoaiAmLich.Trung_Quốc)).toBe(trung);
});

test('Trước 1968 lịch Việt Nam giống lịch Trung Quốc', () => {
    // Tính theo UTC+7 thì hai ngày này lệch với lịch Trung Quốc
    ['1965-02-10', '1967-12-15'].forEach(ngay => {
        expect(amLich(ngay)).toBe(amLich(ngay, LoaiAmLich.Trung_Quốc));
    });
});

test('Tháng nhuận Việt Nam 1985 là nhuận tháng 2', () => {
    expect(amLich('1985-03-20')).toBe('29/2/1985');
    expect(amLich('1985-03-21')).toBe('1/2/1985');
    expect(amLich('1985-04-20')).toBe('1/3/1985');
    expect(duongLich('1985-03-01')).toBe('1985-04-20');
});

test('23 giờ đêm giao thừa theo lịch Việt Nam', () => {
    const lich = new AmLich(moment.utc('2007-02-16 23:30'));
    expect([lich.ngay.val, lich.thang.val, lich.nam.val]).toEqual([1, 1, 2007]);
});

test('Lá số ghi lại loại âm lịch đã dùng', () => {
    expect(LaSo.new('2007-02-17 12:00').amLich.loaiAmLich).toBe(LoaiAmLich.Việt_Nam);
    expect(LaSo.new('2007-02-17 12:00', GioiTinh.Nam, AmDuong.Dương, LoaiAmLich.Trung_Quốc).amLich.loaiAmLich)
        .toBe(LoaiAmLich.Trung_Quốc);
});

test('LoaiAmLich.from', () => {
    expect(LoaiAmLich.from('Việt Nam')).toBe(LoaiAmLich.Việt_Nam);
    expect(LoaiAmLich.from('Trung Quốc')).toBe(LoaiAmLich.Trung_Quốc);
    expect(LoaiAmLich.from(null)).toBeUndefined();
});

test('Ngày âm không hợp lệ thì báo lỗi, không bị treo', () => {
    expect(() => LaSo.new('abc', GioiTinh.Nam, AmDuong.Âm)).toThrow();
});
