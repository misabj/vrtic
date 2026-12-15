import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Administracija", template: "%s – Administracija" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-dvh bg-[#faf6f7]">{children}</div>;
}
