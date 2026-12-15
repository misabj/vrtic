export type NavLink = { href: string; label: string; description?: string };
export type NavGroup = { label: string; links: NavLink[] };
export type NavItem = NavLink | NavGroup;

export const mainNav: NavItem[] = [
  {
    label: "O vrtiću",
    links: [
      { href: "/o-nama", label: "O nama", description: "Ko smo i šta nam je važno" },
      { href: "/vrtic-i-jasle", label: "Prostor i dvorište", description: "Vila od 350 m² sa pogledom na Dunav" },
      { href: "/tim", label: "Tim vrtića", description: "Vaspitači i saradnici" },
    ],
  },
  {
    label: "Program",
    links: [
      { href: "/program", label: "Grupe i program", description: "Šest grupa, od jasli do predškolaca" },
      { href: "/dnevni-ritam", label: "Radno vreme i dan", description: "Od 7 do 18 časova" },
      { href: "/ishrana", label: "Ishrana", description: "Kuvano u našoj kuhinji" },
    ],
  },
  {
    label: "Roditeljima",
    links: [
      { href: "/upis", label: "Upis i slobodna mesta", description: "Upis traje tokom cele godine" },
      { href: "/cene", label: "Cene", description: "Celodnevni boravak" },
      { href: "/subvencija", label: "Subvencija", description: "Nadoknada Grada Beograda" },
      { href: "/polazak-u-vrtic", label: "Polazak u vrtić", description: "Saveti za adaptaciju" },
    ],
  },
  { href: "/galerija", label: "Galerija" },
  { href: "/vesti", label: "Vesti" },
  { href: "/kontakt", label: "Kontakt" },
];

export function isGroup(item: NavItem): item is NavGroup {
  return "links" in item;
}

export function telHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return `tel:${digits.startsWith("0") ? `+381${digits.slice(1)}` : digits}`;
}
