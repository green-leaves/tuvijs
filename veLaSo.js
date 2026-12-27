/**
 * Vẽ lá số thẳng lên canvas từ dữ liệu, không chụp lại trang web.
 *
 * Tiện ích nền tối (như Dark Reader) đổi màu mọi thứ trên trang, kể cả bản sao mà các thư viện
 * chụp màn hình tạo ra, nên ảnh chụp bị chữ nhạt trên nền trắng. Vẽ trực tiếp thì không bị ảnh hưởng,
 * và ảnh lưu từ điện thoại cũng giống hệt trên máy tính.
 */
function veLaSo(laso, {tuHoa = false, lopCuaSao}) {
    const TI_LE = 2;
    const LE = 16;          // Lề trắng quanh lá số
    const DEM = 9;          // Khoảng cách từ viền cung đến chữ
    const DONG = 24;
    const DONG_TU_HOA = 20;
    const CHAN_CUNG = 34;   // Tiểu vận, can chi, đại vận
    const RONG_TOI_THIEU = 210;
    const PHONG_CHU = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    const MAU = {
        'text-green-600': '#059669',
        'text-red-600': '#dc2626',
        'text-yellow-800': '#92400e',
        'text-pink-600': '#db2777',
    };
    const TU_HOA = [['Lộc', '#047857'], ['Quyền', '#b91c1c'], ['Khoa', '#1d4ed8'], ['Kỵ', '#000000']];
    const NEN_HOA = {'hoa-loc': '#047857', 'hoa-quyen': '#b91c1c', 'hoa-khoa': '#1d4ed8', 'hoa-ky': '#000000'};

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const chu = (dam, co = 16) => `${dam ? 'bold ' : ''}${co}px ${PHONG_CHU}`;
    const doRong = (text, font) => {
        ctx.font = font;
        return ctx.measureText(text).width;
    };
    const viet = (text, x, y, {font = chu(false), mau = '#000000', canh = 'left'} = {}) => {
        ctx.font = font;
        ctx.fillStyle = mau;
        ctx.textAlign = canh;
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y);
    };

    const docSao = (sao, dam = false) => {
        const lop = (lopCuaSao(sao) || '').split(' ');
        const nenHoa = NEN_HOA[lop.find(l => NEN_HOA[l])];
        const vienHoa = lop.includes('hoa-phu-tinh') && '#059669';
        const font = chu(dam || Boolean(nenHoa) || lop.includes('font-bold'));
        return {
            ten: sao.name,
            font,
            mau: vienHoa ? '#6ee7b7' : nenHoa ? '#ffffff' : MAU[lop.find(l => MAU[l])] || '#000000',
            nenHoa,
            vienHoa,
            nen: lop.includes('bg-gray-200'),
            rong: doRong(sao.name, font),
        };
    };
    // Viết tên sao từ mép trái x, sao được Tứ Hóa có nền màu nhô ra hai bên chữ
    const vietSao = (sao, x, y) => {
        if (sao.nenHoa) {
            ctx.fillStyle = sao.nenHoa;
            ctx.fillRect(x - 4, y - 11, sao.rong + 8, 21);
        }
        if (sao.vienHoa) {
            ctx.save();
            ctx.strokeStyle = sao.vienHoa;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x - 3.25, y - 10.25, sao.rong + 6.5, 19.5);
            ctx.restore();
        }
        viet(sao.ten, x, y, sao);
    };
    const CACH_CHINH_TINH = 12;
    const rongHang = ds => ds.reduce((tong, sao) => tong + sao.rong, CACH_CHINH_TINH * Math.max(0, ds.length - 1));
    const rongNhat = ds => Math.max(0, ...ds.map(sao => sao.rong));

    // Vị trí 12 cung trên bảng 4x4
    const {Tị, Ngọ, Mùi, Thân, Thìn, Dậu, Mão, Tuất, Dần, Sửu, Tý, Hợi} = tuvi.Chi;
    const bang = [[Tị, Ngọ, Mùi, Thân], [Thìn, null, null, Dậu], [Mão, null, null, Tuất], [Dần, Sửu, Tý, Hợi]];
    const cacCung = [];
    bang.forEach((hang, h) => hang.forEach((chi, c) => {
        if (chi) {
            const cung = laso.getCungVi(chi);
            const catTinh = cung.phuTinhTot.map(sao => docSao(sao));
            const tot = catTinh.filter(sao => !sao.nen);
            const tuanTriet = catTinh.filter(sao => sao.nen);
            const xau = cung.phuTinhXau.map(sao => docSao(sao));
            const ten = cung.cungChuc.name + (cung.cungThan ? ' (Thân)' : '');
            const chinhTinh = cung.chinhTinh.map(sao => docSao(sao, true));
            cacCung.push({
                h, c, cung, tot, xau, tuanTriet, ten, chinhTinh,
                rong: DEM * 2 + Math.max(doRong(ten, chu(true)), rongHang(chinhTinh),
                    rongNhat(tot) + (xau.length ? 12 + rongNhat(xau) : 0)),
                cao: 8 + DONG * (2 + Math.max(tot.length, xau.length) + (tuanTriet.length ? 1 : 0))
                    + (tuHoa ? 12 + DONG_TU_HOA * 4 : 0) + 8 + CHAN_CUNG,
            });
        }
    }));

    const {ngay, thang, nam, gio} = laso.amLich;
    const canChi = val => `${val.can.name} ${val.chi.name}`;
    const thienBan = [
        ['Cục:', laso.cuc.cucName],
        ['Mệnh:', laso.menh.name],
        ['Dương Lịch:', laso.duongLich.format('YYYY-MM-DD HH:mm')],
        ['Ngày:', `${String(ngay.val).padStart(2, '0')} ${canChi(ngay)}`],
        ['Tháng:', `${String(thang.val).padStart(2, '0')} ${canChi(thang)}`],
        ['Năm:', canChi(nam)],
        ['Giờ:', canChi(gio)],
        ['Giới Tính:', `${nam.can.amDuong.name} ${laso.gioiTinh.gioiTinh}`],
    ];
    const DONG_THIEN_BAN = 40;

    const rongCung = Math.ceil(Math.max(RONG_TOI_THIEU, ...cacCung.map(o => o.rong)));
    const caoHang = [0, 1, 2, 3].map(h => Math.max(...cacCung.filter(o => o.h === h).map(o => o.cao)));
    const thieu = thienBan.length * DONG_THIEN_BAN + 20 - caoHang[1] - caoHang[2];
    if (thieu > 0) {
        caoHang[1] += thieu / 2;
        caoHang[2] += thieu / 2;
    }
    const dauHang = caoHang.map((_, h) => LE + caoHang.slice(0, h).reduce((a, b) => a + b, 0));
    const rong = LE * 2 + rongCung * 4;
    const cao = LE + dauHang[3] + caoHang[3];

    // Đổi kích thước canvas sẽ xóa các thiết lập trước đó, nên chỉ vẽ từ đây trở đi
    canvas.width = rong * TI_LE;
    canvas.height = Math.ceil(cao) * TI_LE;
    ctx.scale(TI_LE, TI_LE);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rong, Math.ceil(cao));
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;

    const vePhuTinh = (ds, x, y) => ds.forEach((sao, i) => {
        vietSao(sao, x, y + DONG * i + DONG / 2);
    });

    // Tuần, Triệt nằm giữa, sát trên hàng can chi, cạnh nhau nếu cùng cung
    const veTuanTriet = (ds, giua, y) => {
        const CACH = 8;
        let x = giua - ds.reduce((tong, sao) => tong + sao.rong + 8, CACH * (ds.length - 1)) / 2;
        ds.forEach(sao => {
            ctx.fillStyle = '#e5e7eb';
            ctx.fillRect(x, y + DONG / 2 - 11, sao.rong + 8, 22);
            viet(sao.ten, x + 4, y + DONG / 2, sao);
            x += sao.rong + 8 + CACH;
        });
    };

    cacCung.forEach(({h, c, cung, tot, xau, tuanTriet, ten, chinhTinh}) => {
        const x = LE + rongCung * c;
        const y = dauHang[h];
        const giua = x + rongCung / 2;
        ctx.strokeRect(x, y, rongCung, caoHang[h]);

        viet(ten, giua, y + 8 + DONG / 2, {font: chu(true), canh: 'center'});
        let xSao = giua - rongHang(chinhTinh) / 2;
        chinhTinh.forEach(sao => {
            vietSao(sao, xSao, y + 8 + DONG * 1.5);
            xSao += sao.rong + CACH_CHINH_TINH;
        });

        const yPhuTinh = y + 8 + DONG * 2;
        vePhuTinh(tot, x + DEM, yPhuTinh);
        vePhuTinh(xau, x + rongCung - DEM - rongNhat(xau), yPhuTinh);

        const yChan = y + caoHang[h] - CHAN_CUNG / 2;
        const yTuanTriet = y + caoHang[h] - CHAN_CUNG - DONG;
        veTuanTriet(tuanTriet, giua, yTuanTriet);
        if (tuHoa) {
            const yTuHoa = (tuanTriet.length ? yTuanTriet : yTuanTriet + DONG) - 4 - DONG_TU_HOA * 4;
            TU_HOA.forEach(([hoa, mau], i) => viet(`${hoa} - ${cung.tuHoaPhiTinh[i].name}`,
                x + DEM, yTuHoa + DONG_TU_HOA * (i + 0.5), {font: chu(false, 14), mau}));
        }
        viet(cung.tieuVan.name, x + DEM, yChan);
        viet(canChi(cung), giua, yChan, {canh: 'center'});
        viet(String(cung.daiVan), x + rongCung - DEM, yChan, {canh: 'right'});
    });

    const xThienBan = LE + rongCung + 12;
    const rongNhan = Math.max(...thienBan.map(([nhan]) => doRong(nhan, chu(true))));
    thienBan.forEach(([nhan, giaTri], i) => {
        const y = dauHang[1] + 10 + DONG_THIEN_BAN * (i + 0.5);
        viet(nhan, xThienBan, y, {font: chu(true)});
        viet(giaTri, xThienBan + rongNhan + 20, y, {font: chu(true)});
    });

    return canvas;
}
