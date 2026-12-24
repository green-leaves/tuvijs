/**
 * Thứ tự 6 cung dùng để an sao Tử Vi theo cục và ngày sinh.
 * Hai cách chỉ khác nhau ở vị trí của Mã (Ngọ) và Trư (Hợi).
 */
export declare class CachAnTuVi {
    static readonly Kê_Mã_Trư: CachAnTuVi;
    static readonly Kê_Trư_Mã: CachAnTuVi;
    private _name;
    private constructor();
    static from(val: string): CachAnTuVi;
    get name(): string;
}
