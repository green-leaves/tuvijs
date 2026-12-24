import * as moment from "moment";
import {LaSo} from "../LaSo";
import {CachAnTuVi} from "../CachAnTuVi";
import {ChinhTinh} from "../TinhDau";
import {Chi} from "../../core/Chi";
import {AmDuong, GioiTinh} from "../../core/AmDuong";
import {LoaiAmLich} from "../../core/LoaiAmLich";

const lapLaSo = (ngayGio: string, cach?: CachAnTuVi) =>
    LaSo.new(ngayGio, GioiTinh.Nam, AmDuong.Dương, LoaiAmLich.Việt_Nam, cach);

// Tất cả các giờ trong hai tháng, đủ 5 cục và 30 ngày âm
const tatCaNgayGio: string[] = [];
for (let i = 0; i < 60; i++) {
    for (let gio = 0; gio < 24; gio += 2) {
        tatCaNgayGio.push(moment.utc([1990, 0, 1, gio]).add(i, 'days').format('YYYY-MM-DD HH:mm'));
    }
}

// Cách an độc lập với bảng 6 cung: thêm số bù để ngày sinh chia hết cho cục, lấy thương đếm từ Dần,
// rồi số bù chẵn thì tiến, lẻ thì lùi.
const cungTuViTheoSoBu = (cuc: number, ngay: number): Chi => {
    const bu = (cuc - ngay % cuc) % cuc;
    const cung = Chi.Dần.tien((ngay + bu) / cuc - 1);
    return bu % 2 === 0 ? cung.tien(bu) : cung.lui(bu);
};

test('Mặc định an Tử Vi theo cách truyền thống Kê Mã Trư Long Ngưu Hổ', () => {
    const daGap = new Set<string>();
    tatCaNgayGio.forEach(ngayGio => {
        const laso = lapLaSo(ngayGio);
        const cuc = laso.cuc.cuc;
        const ngay = laso.amLich.ngay.val;
        daGap.add(`${cuc}`);
        expect([ngayGio, cuc, ngay, laso.timSao(ChinhTinh.Tử_Vi).chi.name])
            .toEqual([ngayGio, cuc, ngay, cungTuViTheoSoBu(cuc, ngay).name]);
    });
    expect(Array.from(daGap).sort()).toEqual(['2', '3', '4', '5', '6']);
});

// Ngày sinh nhỏ hơn hoặc bằng cục thì Tử Vi nằm đúng tại 6 cung khởi
const cungKhoi = (cach: CachAnTuVi) => {
    const ketQua: { [cucNgay: string]: string } = {};
    tatCaNgayGio.forEach(ngayGio => {
        const laso = lapLaSo(ngayGio, cach);
        if (laso.amLich.ngay.val <= laso.cuc.cuc) {
            ketQua[`${laso.cuc.cuc}-${laso.amLich.ngay.val}`] = laso.timSao(ChinhTinh.Tử_Vi).chi.name;
        }
    });
    return [6, 5, 4, 3, 2].map(cuc =>
        Array.from({length: cuc}, (_, i) => ketQua[`${cuc}-${i + 1}`]).join(' '));
};

test('Cung khởi theo Kê Mã Trư Long Ngưu Hổ', () => {
    expect(cungKhoi(CachAnTuVi.Kê_Mã_Trư)).toEqual([
        'Dậu Ngọ Hợi Thìn Sửu Dần',
        'Ngọ Hợi Thìn Sửu Dần',
        'Hợi Thìn Sửu Dần',
        'Thìn Sửu Dần',
        'Sửu Dần',
    ]);
});

test('Cung khởi theo Kê Trư Mã Long Ngưu Hổ', () => {
    expect(cungKhoi(CachAnTuVi.Kê_Trư_Mã)).toEqual([
        'Dậu Hợi Ngọ Thìn Sửu Dần',
        'Hợi Ngọ Thìn Sửu Dần',
        'Ngọ Thìn Sửu Dần',
        'Thìn Sửu Dần',
        'Sửu Dần',
    ]);
});

test('Lá số ghi lại cách an Tử Vi đã dùng', () => {
    expect(lapLaSo('1990-01-01 12:00').cachAnTuVi).toBe(CachAnTuVi.Kê_Mã_Trư);
    expect(lapLaSo('1990-01-01 12:00', CachAnTuVi.Kê_Trư_Mã).cachAnTuVi).toBe(CachAnTuVi.Kê_Trư_Mã);
});

test('CachAnTuVi.from', () => {
    expect(CachAnTuVi.from('Kê Mã Trư Long Ngưu Hổ')).toBe(CachAnTuVi.Kê_Mã_Trư);
    expect(CachAnTuVi.from('Kê Trư Mã Long Ngưu Hổ')).toBe(CachAnTuVi.Kê_Trư_Mã);
    expect(CachAnTuVi.from(null)).toBeUndefined();
});
