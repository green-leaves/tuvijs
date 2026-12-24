/**
 * Âm lịch Việt Nam (UTC+7), theo thuật toán của Hồ Ngọc Đức:
 * https://www.informatik.uni-leipzig.de/~duc/amlich/calrules.html
 *
 * Cùng quy tắc với lịch Trung Quốc (UTC+8), nhưng ngày sóc và Đông chí tính theo giờ Hà Nội
 * nên có lúc lệch nhau một ngày hoặc một tháng.
 *
 * Ngày được tính bằng số ngày Julius, tháng bắt đầu từ 1.
 */
import {findJuliusDay} from "./JuliusDay";

const MUI_GIO = 7;
const THANG_SOC = 29.530588853;
const SOC_GOC = 2415021.076998695; // Ngày sóc 1/1/1900
const RAD = Math.PI / 180;

export interface NgayAm {
    ngay: number;
    thang: number;
    nam: number;
}

// Ngày (giờ Việt Nam) chứa điểm sóc thứ k kể từ 1/1/1900
function ngaySoc(k: number): number {
    const T = k / 1236.85;
    const T2 = T * T;
    const T3 = T2 * T;
    const trungBinh = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3
        + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * RAD);
    const M = (359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3) * RAD;
    const Mpr = (306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3) * RAD;
    const F = (21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3) * RAD;
    const hieuChinh = (0.1734 - 0.000393 * T) * Math.sin(M) + 0.0021 * Math.sin(2 * M)
        - 0.4068 * Math.sin(Mpr) + 0.0161 * Math.sin(2 * Mpr)
        - 0.0004 * Math.sin(3 * Mpr)
        + 0.0104 * Math.sin(2 * F) - 0.0051 * Math.sin(M + Mpr)
        - 0.0074 * Math.sin(M - Mpr) + 0.0004 * Math.sin(2 * F + M)
        - 0.0004 * Math.sin(2 * F - M) - 0.0006 * Math.sin(2 * F + Mpr)
        + 0.0010 * Math.sin(2 * F - Mpr) + 0.0005 * Math.sin(2 * Mpr + M);
    const deltaT = -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Math.floor(trungBinh + hieuChinh - deltaT + 0.5 + MUI_GIO / 24);
}

// Cung hoàng đạo (0-11) của mặt trời lúc 0 giờ Việt Nam; cung 9 bắt đầu từ Đông chí
function cungMatTroi(julius: number): number {
    const T = (julius - 2451545.5 - MUI_GIO / 24) / 36525;
    const T2 = T * T;
    const M = (357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2) * RAD;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    const DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(M)
        + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000290 * Math.sin(3 * M);
    const kinhDo = (L0 + DL) % 360;
    return Math.floor((kinhDo + 360) % 360 / 30);
}

// Số thứ tự của điểm sóc bắt đầu tháng âm chứa ngày này
function socCuaNgay(julius: number): number {
    let k = Math.floor((julius - SOC_GOC) / THANG_SOC);
    while (ngaySoc(k) > julius) {
        k--;
    }
    while (ngaySoc(k + 1) <= julius) {
        k++;
    }
    return k;
}

// Điểm sóc bắt đầu tháng 11 âm của năm, là tháng chứa Đông chí
function socThang11(nam: number): number {
    const k = socCuaNgay(findJuliusDay(nam, 12, 31));
    return cungMatTroi(ngaySoc(k)) >= 9 ? k - 1 : k;
}

// Khoảng cách từ tháng 11 đến tháng nhuận, là tháng đầu tiên không chứa trung khí.
// Trả về Infinity nếu không có tháng nhuận trước tháng 11 kế tiếp.
function viTriNhuan(k11: number, k11Sau: number): number {
    // So sánh !== để ngày không hợp lệ (NaN) không gây lặp vô hạn
    if (k11Sau - k11 !== 13) {
        return Infinity;
    }
    let i = 1;
    while (cungMatTroi(ngaySoc(k11 + i)) !== cungMatTroi(ngaySoc(k11 + i + 1))) {
        i++;
    }
    return i;
}

export function duongSangAmViet(julius: number, namDuong: number): NgayAm {
    const k = socCuaNgay(julius);
    let namSau = namDuong;
    if (k >= socThang11(namDuong)) {
        namSau++;
    }
    const k11 = socThang11(namSau - 1);
    const nhuan = viTriNhuan(k11, socThang11(namSau));

    // Tháng nhuận mang cùng số với tháng ngay trước nó
    let tuThang11 = k - k11;
    if (tuThang11 >= nhuan) {
        tuThang11--;
    }
    return {
        ngay: julius - ngaySoc(k) + 1,
        thang: (tuThang11 + 10) % 12 + 1,
        nam: tuThang11 < 2 ? namSau - 1 : namSau
    };
}

// Nếu là tháng có nhuận thì hiểu là tháng thường. Trả về số ngày Julius.
export function amVietSangDuong({ngay, thang, nam}: NgayAm): number {
    const namSau = thang >= 11 ? nam + 1 : nam;
    const k11 = socThang11(namSau - 1);
    const nhuan = viTriNhuan(k11, socThang11(namSau));

    let tuThang11 = (thang + 1) % 12;
    if (tuThang11 >= nhuan) {
        tuThang11++;
    }
    return ngaySoc(k11 + tuThang11) + ngay - 1;
}
