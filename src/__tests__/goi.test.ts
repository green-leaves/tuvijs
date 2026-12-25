import {execFileSync} from "child_process";
import {readFileSync} from "fs";
import {resolve} from "path";
import {runInNewContext} from "vm";
import * as moment from "moment";
import {AmDuong, GioiTinh, LaSo} from "../index";

const goc = resolve(__dirname, '../..');
const ngayGio = '1988-08-21 14:00';

const tomTat = (tuvi: any) => {
    const laso = tuvi.LaSo.new(ngayGio, tuvi.GioiTinh.Nam, tuvi.AmDuong.Dương);
    return [laso.cuc.cucName, laso.menh.name, laso.amLich.ngay.val, laso.amLich.thang.val, laso.amLich.nam.can.name];
};
const mongDoi = tomTat({LaSo, GioiTinh, AmDuong});

// Chạy trong một tiến trình Node riêng, vì jest đã tạo sẵn window nên sẽ che mất lỗi
test('Nạp được gói bằng require trong Node', () => {
    const lenh = `
        if (typeof window !== 'undefined') throw new Error('Phải chạy khi không có window');
        const tuvi = require('./');
        console.log(JSON.stringify((${tomTat.toString().replace(/ngayGio/g, JSON.stringify(ngayGio))})(tuvi)));
    `;
    const ketQua = execFileSync(process.execPath, ['-e', lenh], {cwd: goc, encoding: 'utf8', stdio: 'pipe'});
    expect(JSON.parse(ketQua)).toEqual(mongDoi);
});

test('Nạp bằng thẻ script trên trình duyệt thì có biến tuvi', () => {
    const trang: any = {moment};
    trang.self = trang.window = trang;
    runInNewContext(readFileSync(resolve(goc, 'dist/tuvijs.js'), 'utf8'), trang);
    expect(tomTat(trang.tuvi)).toEqual(mongDoi);
});
