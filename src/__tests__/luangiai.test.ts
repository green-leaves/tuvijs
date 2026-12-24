// @ts-ignore
import fs = require("fs");

// index.html chỉ thay thế [input_json] đầu tiên bằng JSON của lá số.
test('luangiai.md có đúng một [input_json], nằm ở dòng Lá số', () => {
    const lines: string[] = fs.readFileSync('luangiai.md', 'utf8').split(/\r?\n/);
    expect(lines.filter(line => line.includes('[input_json]'))).toEqual(['Lá số (json): [input_json]']);
});
