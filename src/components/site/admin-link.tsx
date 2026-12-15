"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LayoutDashboard, LockKeyhole, LogOut } from "lucide-react";
import { logout } from "@/app/admin/actions/auth";

const pill =
  "inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-white/60 transition-colors hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Whether the visitor is signed in to the admin area (public pages are static, so this is checked in the browser). */
function useAdminSession() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { signedIn: false }))
      .then((data: { signedIn?: boolean }) => {
        if (active) setSignedIn(Boolean(data.signedIn));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return signedIn;
}

/** Icon-only admin button for the header: a lock for visitors, the dashboard icon when signed in. */
export function AdminIconButton() {
  const signedIn = useAdminSession();
  const label = signedIn ? "Administracija" : "Prijava za administraciju";
  const Icon = signedIn ? LayoutDashboard : LockKeyhole;
  return (
    <Link
      href={signedIn ? "/admin" : "/admin/prijava"}
      prefetch={false}
      rel="nofollow"
      aria-label={label}
      title={label}
      className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-line text-pit-muted transition-colors hover:border-cherry hover:text-cherry"
    >
      <Icon aria-hidden className="size-5" />
    </Link>
  );
}

/** Small admin entry in the footer: "Prijava" for visitors, "Administracija" + "Odjava" when signed in. */
export function AdminLink() {
  const signedIn = useAdminSession();

  if (!signedIn) {
    return (
      <Link href="/admin/prijava" prefetch={false} rel="nofollow" className={pill}>
        <LockKeyhole aria-hidden className="size-3.5" /> Prijava
      </Link>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Link href="/admin" prefetch={false} rel="nofollow" className={pill}>
        <LayoutDashboard aria-hidden className="size-3.5" /> Administracija
      </Link>
      <form action={logout}>
        <button type="submit" className={`${pill} cursor-pointer`}>
          <LogOut aria-hidden className="size-3.5" /> Odjava
        </button>
      </form>
    </span>
  );
}
