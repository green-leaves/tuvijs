/**
 * Thứ tự 6 cung dùng để an sao Tử Vi theo cục và ngày sinh.
 * Hai cách chỉ khác nhau ở vị trí của Mã (Ngọ) và Trư (Hợi).
 */
export class CachAnTuVi {
    // Cách truyền thống
    public static readonly Kê_Mã_Trư = new CachAnTuVi("Kê Mã Trư Long Ngưu Hổ");
    public static readonly Kê_Trư_Mã = new CachAnTuVi("Kê Trư Mã Long Ngưu Hổ");

    private _name: string;

    private constructor(name: string) {
        this._name = name;
    }

    public static from(val: string): CachAnTuVi {
        return [CachAnTuVi.Kê_Mã_Trư, CachAnTuVi.Kê_Trư_Mã].find(cach => cach.name === val);
    }

    get name(): string {
        return this._name;
    }
}
