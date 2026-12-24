import { AmDuong } from "./AmDuong";
import { LoaiAmLich } from "./LoaiAmLich";
export declare const NAM_DAU = 1900;
export declare const NAM_CUOI = 2100;
export interface KetQuaNhap {
    giaTri?: string;
    loi?: string;
    chuaXong?: boolean;
}
/**
 * Đọc ngày giờ sinh viết tự do, ví dụ: 8/5/1990 10:30, 8-5-90 10h30, 080519901030,
 * 8/5/1990 3h chiều, 8/5/1990 giờ Tị, 1990-05-08 10:30.
 */
export declare function docNgayGio(text: string, lich?: AmDuong, loaiAmLich?: LoaiAmLich, namHienTai?: number): KetQuaNhap;
/**
 * Tự thêm dấu khi gõ bằng bàn phím số của điện thoại: 080519901030 thành 08/05/1990 10:30.
 * Giữ nguyên nếu người dùng tự gõ dấu theo cách khác.
 */
export declare function themDauNgayGio(text: string): string;
