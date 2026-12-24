/**
 * Tạo tailwind.css chỉ gồm các class có trong index.html, thay cho bản đầy đủ gần 3 MB trên CDN.
 * Chạy lại `npm run css` mỗi khi thêm class Tailwind mới vào trang. Cần Node 18 trở lên.
 */
const fs = require('fs');
const path = require('path');

const NGUON = 'https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css';
const goc = path.join(__dirname, '..');

/** Tách CSS thành các khối ở cấp ngoài cùng: [phần đầu, nội dung trong ngoặc] */
function tachKhoi(css) {
    const khoi = [];
    let dau = 0, mo = -1, sau = 0;
    for (let i = 0; i < css.length; i++) {
        if (css[i] === '{' && sau++ === 0) mo = i;
        if (css[i] === '}' && --sau === 0) {
            khoi.push([css.slice(dau, mo).trim(), css.slice(mo + 1, i)]);
            dau = i + 1;
        }
    }
    return khoi;
}

function loc(css, coDung) {
    return tachKhoi(css).map(([dau, than]) => {
        if (dau.startsWith('@media')) {
            const con = loc(than, coDung);
            return con && `${dau}{${con}}`;
        }
        if (dau.startsWith('@keyframes')) return '';
        const giu = dau.split(/,(?![^(]*\))/).filter(boChon =>
            (boChon.match(/\.(?:\\.|[\w-])+/g) || []).every(lop => coDung.has(lop.slice(1).replace(/\\/g, ''))));
        return giu.length ? `${giu.join(',')}{${than}}` : '';
    }).filter(Boolean).join('\n');
}

(async () => {
    const res = await fetch(NGUON);
    if (!res.ok) throw new Error(`${res.status} ${NGUON}`);
    const css = (await res.text()).replace(/\/\*[\s\S]*?\*\//g, '');
    const coDung = new Set(fs.readFileSync(path.join(goc, 'index.html'), 'utf8').match(/[\w:/.-]+/g));
    const ketQua = `/* Tạo bởi scripts/tao-css.js từ Tailwind CSS 2.2.19 (MIT, https://tailwindcss.com), không sửa trực tiếp */\n${loc(css, coDung)}\n`;
    fs.writeFileSync(path.join(goc, 'tailwind.css'), ketQua);
    console.log(`tailwind.css: ${ketQua.length} ký tự`);
})().catch(e => {
    console.error(e);
    process.exit(1);
});
