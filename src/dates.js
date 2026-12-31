const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toDate = (date, time) => new Date(...date.split('-').map((v, i) => Number(v) - (i === 1)), ...(time ? time.split(':').map(Number) : []));
