export declare class LoaiAmLich {
    static readonly Việt_Nam: LoaiAmLich;
    static readonly Trung_Quốc: LoaiAmLich;
    private _name;
    private constructor();
    static from(val: string): LoaiAmLich;
    get name(): string;
}
