"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import { AdminIconButton } from "./admin-link";
import { Logo } from "./cherry";
import { isGroup, mainNav, telHref, type NavGroup } from "@/lib/nav";

type Props = { phone: string | null };

export function Header({ phone }: Props) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  // Close menus after navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMobileOpen(false);
    setOpenGroup(null);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenGroup(null);
        setMobileOpen(false);
      }
    }
    function onClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenGroup(null);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const groupActive = (g: NavGroup) => g.links.some((l) => pathname.startsWith(l.href));

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
        <Link href="/" className="shrink-0 rounded-lg" aria-label="Mala višnja, početna strana">
          <Logo />
        </Link>

        <nav ref={navRef} aria-label="Glavni meni" className="hidden lg:block">
          <ul className="flex items-center gap-0.5 xl:gap-1">
            {mainNav.map((item) =>
              isGroup(item) ? (
                <li key={item.label} className="relative">
                  <button
                    type="button"
                    aria-expanded={openGroup === item.label}
                    onClick={() => setOpenGroup((g) => (g === item.label ? null : item.label))}
                    className={`flex items-center gap-1 rounded-full px-3 py-2 whitespace-nowrap font-medium transition-colors hover:bg-blossom ${
                      groupActive(item) ? "text-cherry-deep" : ""
                    }`}
                  >
                    {item.label}
                    <ChevronDown
                      aria-hidden
                      className={`size-4 transition-transform ${openGroup === item.label ? "rotate-180" : ""}`}
                    />
                  </button>
                  {openGroup === item.label && (
                    <div className="absolute top-full left-1/2 z-50 mt-2 w-80 -translate-x-1/2 rounded-3xl border border-line bg-white p-2 shadow-[0_18px_40px_-18px_rgba(52,18,28,0.35)]">
                      <ul>
                        {item.links.map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              className="block rounded-2xl px-4 py-3 transition-colors hover:bg-blossom"
                              aria-current={pathname === link.href ? "page" : undefined}
                            >
                              <span className="block font-semibold">{link.label}</span>
                              {link.description && (
                                <span className="block text-sm text-pit-muted">{link.description}</span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={pathname.startsWith(item.href) ? "page" : undefined}
                    className="rounded-full px-3 py-2 font-medium whitespace-nowrap transition-colors hover:bg-blossom aria-[current=page]:text-cherry-deep"
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {phone && (
            <a href={telHref(phone)} className="hidden items-center gap-2 font-semibold whitespace-nowrap text-leaf-deep 2xl:flex">
              <Phone aria-hidden className="size-4" />
              {phone}
            </a>
          )}
          <Link href="/kontakt#poseta" className="btn btn-primary hidden whitespace-nowrap sm:inline-flex">
            Zakažite posetu
          </Link>
          <AdminIconButton />
          <button
            type="button"
            className="inline-flex size-12 items-center justify-center rounded-full border-2 border-line lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobilni-meni"
            aria-label={mobileOpen ? "Zatvori meni" : "Otvori meni"}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobilni-meni" className="fixed inset-x-0 top-[4.5rem] bottom-0 overflow-y-auto bg-paper lg:hidden">
          <nav aria-label="Mobilni meni" className="container-page py-6">
            <ul className="space-y-6">
              {mainNav.map((item) =>
                isGroup(item) ? (
                  <li key={item.label}>
                    <p className="mb-2 font-display text-lg font-bold text-cherry-deep">{item.label}</p>
                    <ul className="space-y-1 border-l-2 border-line pl-4">
                      {item.links.map((link) => (
                        <li key={link.href}>
                          <Link href={link.href} className="block py-2 text-lg font-medium">
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={item.href}>
                    <Link href={item.href} className="block font-display text-lg font-bold">
                      {item.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
            <div className="mt-8 flex flex-col gap-3">
              <Link href="/kontakt#poseta" className="btn btn-primary">
                Zakažite posetu
              </Link>
              {phone && (
                <a href={telHref(phone)} className="btn btn-secondary">
                  <Phone aria-hidden className="size-4" /> Pozovite {phone}
                </a>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
