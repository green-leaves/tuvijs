export class LoaiAmLich {
    // Theo múi giờ UTC+7 từ năm 1968, trước đó dùng chung với lịch Trung Quốc
    public static readonly Việt_Nam = new LoaiAmLich("Việt Nam");
    public static readonly Trung_Quốc = new LoaiAmLich("Trung Quốc");

    private _name: string;

    private constructor(name: string) {
        this._name = name;
    }

    public static from(val: string): LoaiAmLich {
        return [LoaiAmLich.Việt_Nam, LoaiAmLich.Trung_Quốc].find(loai => loai.name === val);
    }

    get name(): string {
        return this._name;
    }
}
