// The numbers the chart pages draw: an invoicing product's last 30 days. Fixed values, so a finding is repeatable.

const days = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 10, 1 + i));
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
});

const paid = [412, 398, 455, 470, 388, 210, 196, 431, 462, 489, 501, 476, 230, 214, 498, 520, 547, 538, 561, 251, 238, 559, 584, 1310, 602, 590, 268, 249, 611, 634];
const before = [380, 371, 402, 418, 366, 190, 188, 405, 410, 433, 452, 440, 205, 199, 446, 470, 482, 479, 493, 228, 220, 497, 512, 520, 531, 528, 241, 232, 540, 552];

export const paidPerDay = days.map((x, i) => ({ x, y: paid[i] ?? null }));
export const paidBefore = before;
export const withGaps = days.map((x, i) => ({ x, y: i >= 11 && i <= 13 ? null : (paid[i] ?? null) }));
export const emptyDays = days.map((x) => ({ x, y: 0 }));
export const shortHistory = days.slice(0, 4).map((x, i) => ({ x, y: [0, 0, 3, 0][i] ?? 0 }));

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
export const revenue = months.map((x, i) => ({ x, y: [48200, 51900, 55400, 58100, 61800, 64900, 67500, 70300][i] ?? null }));

export const weeks = ["Week 41", "Week 42", "Week 43", "Week 44", "Week 45", "Week 46", "Week 47", "Week 48"];
export const sentPerWeek = [184, 201, 176, 223, 240, 198, 0, 262];
export const byStatus = [
  { name: "Paid", values: [142, 160, 133, 171, 190, 151, 0, 204] },
  { name: "Overdue", values: [12, 9, 18, 14, 11, 16, 0, 13] },
  { name: "Open", values: [30, 32, 25, 38, 39, 31, 0, 45] },
];

export const topCustomers = ["Northwind Freight", "Harbour & Pike Studio", "Kestrel Labs", "Orchard Dental Group", "Bluefin Logistics", "Maple Row Bakery"];
export const topRevenue = [18240, 14910, 12030, 9880, 7420, 5160];

export const methods = [
  { name: "Card", value: 61240 },
  { name: "Bank transfer", value: 28410 },
  { name: "Direct debit", value: 9620 },
  { name: "Wallet", value: 4180 },
];

export const sixMethods = [...methods, { name: "Cheque", value: 820 }, { name: "Cash", value: 310 }];

export const money = (n: number) => `€${new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 }).format(n)}`;
export const moneyShort = (n: number) => `€${new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 }).format(n)}`;
export const trend = [12, 14, 13, 17, 16, 19, 22, 21, 24, 27, 26, 31];
export const falling = [31, 29, 30, 26, 24, 25, 21, 19, 18, 16, 15, 12];
