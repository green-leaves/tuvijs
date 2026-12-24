export interface NgayAm {
    ngay: number;
    thang: number;
    nam: number;
}
export declare function duongSangAmViet(julius: number, namDuong: number): NgayAm;
export declare function amVietSangDuong({ ngay, thang, nam }: NgayAm): number;
