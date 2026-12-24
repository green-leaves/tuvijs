import {AmDuong} from "./AmDuong";
import {Chi} from "./Chi";
import {NgayThangNam} from "./Lich";
import {LoaiAmLich} from "./LoaiAmLich";

export const NAM_DAU = 1900;
export const NAM_CUOI = 2100;

export interface KetQuaNhap {
    giaTri?: string;    // YYYY-MM-DD HH:mm, dùng được cho LaSo.new
    loi?: string;
    chuaXong?: boolean; // Đang gõ dở, chưa nên coi là lỗi
}

interface Ngay {
    ngay: number;
    thang: number;
    nam: number;
    conLai: string;
}

const CHI_KHONG_DAU: { [ten: string]: Chi } = {
    suu: Chi.Sửu, dan: Chi.Dần, mao: Chi.Mão, meo: Chi.Mão, thin: Chi.Thìn, ngo: Chi.Ngọ,
    mui: Chi.Mùi, than: Chi.Thân, dau: Chi.Dậu, tuat: Chi.Tuất, hoi: Chi.Hợi
};

const BUOI = 'sang|trua|chieu|toi|dem|am|pm';

// Với chuỗi NFC, kết quả có cùng độ dài nên vị trí ký tự không đổi
function boDau(text: string): string {
    return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
}

function trongKhoang(value: number, min: number, max: number): boolean {
    return value >= min && value <= max;
}

function pad(value: number, length = 2): string {
    return String(value).padStart(length, '0');
}

function namDayDu(nam: string, namHienTai: number): number {
    if (nam.length === 4) {
        return +nam;
    }
    const nam2000 = 2000 + +nam;
    return nam2000 <= namHienTai ? nam2000 : nam2000 - 100;
}

function tachNgay(text: string, namHienTai: number): Ngay {
    const khongDau = boDau(text);
    const taoNgay = (ngay: string, thang: string, nam: string, doDai: number): Ngay =>
        ({ngay: +ngay, thang: +thang, nam: namDayDu(nam, namHienTai), conLai: text.slice(doDai)});

    // 1990-05-08
    let m = /^(\d{4})\s*[-\/.\s]\s*(\d{1,2})\s*[-\/.\s]\s*(\d{1,2})(?!\d)/.exec(khongDau);
    if (m) {
        return taoNgay(m[3], m[2], m[1], m[0].length);
    }

    // 8/5/1990, 8-5-90, ngày 8 tháng 5 năm 1990
    m = /^(?:(?:ngay|mung|mong)\s*)*(\d{1,2})\s*(?:[-\/.\s]|thang)\s*(\d{1,2})\s*(?:[-\/.\s]|nam)\s*(\d{4}|\d{2})(?![\d:h])/
        .exec(khongDau);
    if (m) {
        return taoNgay(m[1], m[2], m[3], m[0].length);
    }

    // 08051990, có thể viết liền với giờ: 080519901030
    m = /^(\d{2})(\d{2})(\d{4})(?=\D|$|\d{1,4}$)/.exec(khongDau);
    if (m) {
        const laNamTruoc = !trongKhoang(+m[2], 1, 12) || !trongKhoang(+m[3], NAM_DAU, NAM_CUOI);
        const n = /^(\d{4})(\d{2})(\d{2})/.exec(khongDau);
        if (laNamTruoc && trongKhoang(+n[1], NAM_DAU, NAM_CUOI) && trongKhoang(+n[2], 1, 12)) {
            return taoNgay(n[3], n[2], n[1], n[0].length);
        }
        return taoNgay(m[1], m[2], m[3], m[0].length);
    }

    // 080590
    m = /^(\d{2})(\d{2})(\d{2})(?!\d)/.exec(khongDau);
    return m ? taoNgay(m[1], m[2], m[3], m[0].length) : null;
}

function kiemTraNgay({ngay, thang, nam}: Ngay, lich: AmDuong, loaiAmLich: LoaiAmLich): string {
    if (!trongKhoang(nam, NAM_DAU, NAM_CUOI)) {
        return `Năm phải từ ${NAM_DAU} đến ${NAM_CUOI}`;
    }
    if (!trongKhoang(thang, 1, 12)) {
        return 'Tháng phải từ 1 đến 12';
    }
    if (!trongKhoang(ngay, 1, 31)) {
        return 'Ngày phải từ 1 đến 31';
    }

    if (lich === AmDuong.Âm) {
        if (ngay > 30) {
            return 'Tháng âm lịch có nhiều nhất 30 ngày';
        }
        // Tháng thiếu thì ngày 30 sẽ thành mùng 1 tháng sau
        const ngayAm = new NgayThangNam(nam, thang - 1, ngay).sangDuongLich(loaiAmLich).sangAmLich(loaiAmLich);
        return ngayAm.date() === ngay ? null : `Tháng ${thang}/${nam} âm lịch chỉ có 29 ngày`;
    }

    const soNgay = new Date(Date.UTC(nam, thang, 0)).getUTCDate();
    return ngay <= soNgay ? null : `Tháng ${thang}/${nam} chỉ có ${soNgay} ngày`;
}

function docGioDiaChi(text: string): KetQuaNhap {
    const ten = text.replace(/^(giờ|gio)\s*/, '');
    const khongDau = boDau(ten);
    let chi = CHI_KHONG_DAU[khongDau];

    if (khongDau === 'ty' || khongDau === 'ti') {
        if (ten === 'tý' || ten === 'tí') {
            chi = Chi.Tý;
        } else if (ten === 'tị' || ten === 'tỵ') {
            chi = Chi.Tị;
        } else {
            return {loi: `"${ten}" chưa rõ: hãy gõ có dấu, Tý (23h-1h) hoặc Tị (9h-11h)`};
        }
    }

    if (chi) {
        // Lấy giữa giờ, riêng giờ Tý là 0 giờ của ngày đã nhập
        const index = [Chi.Tý, Chi.Sửu, Chi.Dần, Chi.Mão, Chi.Thìn, Chi.Tị,
            Chi.Ngọ, Chi.Mùi, Chi.Thân, Chi.Dậu, Chi.Tuất, Chi.Hợi].indexOf(chi);
        return {giaTri: `${pad(index * 2)}:00`};
    }

    const dangGo = ['gio', 'ty', 'ti'].concat(Object.keys(CHI_KHONG_DAU)).some(tu => tu.startsWith(khongDau));
    return dangGo ? {loi: 'Thiếu giờ sinh', chuaXong: true} : {loi: `Chưa đọc được giờ "${text}"`};
}

function docGio(text: string): KetQuaNhap {
    if (text === '') {
        return {loi: 'Thiếu giờ sinh', chuaXong: true};
    }

    const khongDau = boDau(text);
    const m = new RegExp(`^(\\d{2})(\\d{2})()\\s*(${BUOI})?$`).exec(khongDau)
        || new RegExp('^(\\d{1,2})(?:\\s*(?::|\\.|h|gio|g|\\s)\\s*(?:(\\d{1,2})|(ruoi))?)?\\s*(?:phut|p(?!m))?'
            + `(?::\\d{2}(?:\\.\\d+)?z?)?\\s*(${BUOI})?$`).exec(khongDau);
    if (!m) {
        // Đang gõ dở chữ sau số, ví dụ "3h chi" của "3h chiều"
        const chuCuoi = /^\d.*?([a-z]+)$/.exec(khongDau);
        const tuSauSo = BUOI.split('|').concat('gio', 'phut', 'ruoi');
        if (chuCuoi && tuSauSo.some(tu => tu.startsWith(chuCuoi[1].replace(/^(gio|h|g)(?=.)/, '')))) {
            return {loi: 'Thiếu giờ sinh', chuaXong: true};
        }
        return docGioDiaChi(text);
    }

    let gio = +m[1];
    const phut = m[3] ? 30 : +(m[2] || 0);
    const buoi = m[4];
    if (gio === 12) {
        if (buoi === 'dem' || buoi === 'toi') {
            const tenBuoi = buoi === 'dem' ? 'đêm' : 'tối';
            return {loi: `12h ${tenBuoi} chưa rõ ngày: hãy gõ 0h (đầu ngày) hoặc 23h59 (cuối ngày)`};
        }
        if (buoi === 'sang' || buoi === 'am') {
            gio = 0;
        }
    } else if (trongKhoang(gio, 1, 11)) {
        const sauTrua = buoi === 'chieu' || buoi === 'toi' || buoi === 'pm'
            || buoi === 'trua' && gio < 10
            || buoi === 'dem' && gio > 5;
        gio += sauTrua ? 12 : 0;
    }

    if (gio > 23) {
        return {loi: 'Giờ phải từ 0 đến 23'};
    }
    if (phut > 59) {
        return {loi: 'Phút phải từ 0 đến 59'};
    }
    return {giaTri: `${pad(gio)}:${pad(phut)}`};
}

/**
 * Đọc ngày giờ sinh viết tự do, ví dụ: 8/5/1990 10:30, 8-5-90 10h30, 080519901030,
 * 8/5/1990 3h chiều, 8/5/1990 giờ Tị, 1990-05-08 10:30.
 */
export function docNgayGio(text: string, lich = AmDuong.Dương, loaiAmLich = LoaiAmLich.Việt_Nam,
                           namHienTai = new Date().getFullYear()): KetQuaNhap {
    const chuan = text.normalize('NFC').toLowerCase().trim();
    const ngay = tachNgay(chuan, namHienTai);
    if (!ngay) {
        return {loi: 'Nhập ngày, tháng, năm rồi đến giờ sinh', chuaXong: true};
    }

    const loi = kiemTraNgay(ngay, lich, loaiAmLich);
    if (loi) {
        return {loi};
    }

    const gio = docGio(ngay.conLai.replace(/^[\s,;\-]*(?:t(?=\d)|lúc|luc)?\s*/, ''));
    return gio.giaTri
        ? {giaTri: `${pad(ngay.nam, 4)}-${pad(ngay.thang)}-${pad(ngay.ngay)} ${gio.giaTri}`}
        : gio;
}

/**
 * Tự thêm dấu khi gõ bằng bàn phím số của điện thoại: 080519901030 thành 08/05/1990 10:30.
 * Giữ nguyên nếu người dùng tự gõ dấu theo cách khác.
 */
export function themDauNgayGio(text: string): string {
    if (!/^(\d{2}\/){0,2}\d+$|^\d{2}\/\d{2}\/\d{4} (\d{2}:)?\d+$/.test(text)) {
        return text;
    }
    const so = text.replace(/\D/g, '').slice(0, 12);
    return [so.slice(0, 2), so.slice(2, 4), so.slice(4, 8)].filter(phan => phan).join('/')
        + (so.length > 8 ? ' ' + so.slice(8, 10) : '')
        + (so.length > 10 ? ':' + so.slice(10) : '');
}
