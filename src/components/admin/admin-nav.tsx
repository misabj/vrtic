"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  CalendarClock,
  ExternalLink,
  FileText,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Settings,
  Sprout,
  Tags,
  UserCog,
  Users,
  X,
  ImagePlus,
} from "lucide-react";
import { Logo } from "@/components/site/cherry";
import { logout } from "@/app/admin/actions/auth";

type Props = { userName: string; isAdmin: boolean; unread: number };

export function AdminNav({ userName, isAdmin, unread }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const items = [
    { href: "/admin", label: "Pregled", icon: LayoutDashboard, exact: true },
    { href: "/admin/poruke", label: "Poruke", icon: Mail, badge: unread },
    { href: "/admin/vesti", label: "Vesti", icon: Newspaper },
    { href: "/admin/galerija", label: "Galerija", icon: Images },
    { href: "/admin/grupe", label: "Grupe i upis", icon: Sprout },
    { href: "/admin/stranice", label: "Stranice", icon: FileText },
    { href: "/admin/tim", label: "Tim", icon: Users },
    { href: "/admin/cene", label: "Cene", icon: Tags },
    { href: "/admin/raspored", label: "Dnevni raspored", icon: CalendarClock },
    { href: "/admin/mediji", label: "Slike", icon: ImagePlus },
    { href: "/admin/podesavanja", label: "Podešavanja", icon: Settings },
    ...(isAdmin ? [{ href: "/admin/korisnici", label: "Korisnici", icon: UserCog }] : []),
  ];

  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));

  const nav = (
    <nav aria-label="Administracija" className="flex h-full flex-col">
      <ul className="space-y-0.5">
        {items.map(({ href, label, icon: Icon, exact, badge }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={isActive(href, exact) ? "page" : undefined}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-pit/80 transition-colors hover:bg-blossom aria-[current=page]:bg-cherry aria-[current=page]:text-white"
            >
              <Icon aria-hidden className="size-5 shrink-0" />
              <span className="flex-1">{label}</span>
              {badge ? (
                <span className="rounded-full bg-leaf px-2 py-0.5 text-xs font-bold text-white" aria-label={`${badge} nepročitanih`}>
                  {badge}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-auto space-y-0.5 border-t border-line pt-4">
        <a
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-pit/80 hover:bg-blossom"
        >
          <ExternalLink aria-hidden className="size-5" /> Pogledaj sajt
        </a>
        <Link
          href="/admin/nalog"
          aria-current={isActive("/admin/nalog") ? "page" : undefined}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-pit/80 hover:bg-blossom aria-[current=page]:bg-blossom"
        >
          <span className="flex size-5 items-center justify-center rounded-full bg-leaf text-[0.65rem] font-bold text-white">
            {userName.slice(0, 1).toUpperCase()}
          </span>
          <span className="truncate">{userName}</span>
        </Link>
        <form action={logout}>
          <button type="submit" className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-pit/80 hover:bg-blossom">
            <LogOut aria-hidden className="size-5" /> Odjava
          </button>
        </form>
      </div>
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
        <Link href="/admin">
          <Logo className="h-12 w-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={open ? "Zatvori meni" : "Otvori meni"}
          className="inline-flex size-11 items-center justify-center rounded-full border-2 border-line"
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      {open && <div className="fixed inset-x-0 top-[4.5rem] bottom-0 z-30 overflow-y-auto bg-white p-4 lg:hidden">{nav}</div>}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-white p-4 lg:flex">
        <Link href="/admin" className="mb-6 px-2">
          <Logo />
        </Link>
        {nav}
      </aside>
    </>
  );
}
