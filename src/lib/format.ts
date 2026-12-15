const dateFormat = new Intl.DateTimeFormat("sr-Latn-RS", { day: "numeric", month: "long", year: "numeric" });
const shortDateTime = new Intl.DateTimeFormat("sr-Latn-RS", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return Number.isNaN(d.getTime()) ? "" : dateFormat.format(d);
}

export function formatDateTime(date: Date): string {
  return shortDateTime.format(date);
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("sr-Latn-RS").format(amount);
}

/** Serbian plural: 1 mesto, 2–4 mesta, 5+ mesta/mesta (genitive plural), with 11–14 exceptions. */
export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function freeSpotsLabel(n: number): string {
  if (n <= 0) return "Grupa je popunjena";
  return `${n} ${plural(n, "slobodno mesto", "slobodna mesta", "slobodnih mesta")}`;
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "dj")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
