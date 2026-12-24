export function findJuliusDay(year: number, month: number, day: number): number {
    let a = Math.floor((14 - month) / 12);
    let y = year + 4800 - a;
    let m = month + 12 * a - 3;
    let juliusDay = day
        + Math.floor((153 * m + 2) / 5)
        + 365 * y + Math.floor(y / 4) - Math.floor(y / 100)
        + Math.floor(y / 400) - 32045;
    if (juliusDay < 2299161) {
        juliusDay = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
    }

    return juliusDay;
}
