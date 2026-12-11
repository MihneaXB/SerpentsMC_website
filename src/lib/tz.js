export const TZ = "Europe/Bucharest";

const parts = (ms) =>
    Object.fromEntries(
        new Intl.DateTimeFormat("en-US", {
            timeZone: TZ,
            hourCycle: "h23",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        })
            .formatToParts(new Date(ms))
            .map((x) => [x.type, x.value])
    );

const offsetAt = (ms) => {
    const p = parts(ms);
    const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
    return asUtc - Math.floor(ms / 1000) * 1000;
};

export function bucharestToIso(local) {
    if (!local) return null;
    const [d, t] = local.split("T");
    const [y, m, day] = d.split("-").map(Number);
    const [h, min] = t.split(":").map(Number);
    const guess = Date.UTC(y, m - 1, day, h, min);
    const first = guess - offsetAt(guess);
    return new Date(guess - offsetAt(first)).toISOString();
}

export function isoToBucharest(iso) {
    if (!iso) return "";
    const p = parts(new Date(iso).getTime());
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}