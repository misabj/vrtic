import type { Metadata, Viewport } from "next";
import { Baloo_2, Onest, Shantell_Sans } from "next/font/google";
import { allowIndexing, siteUrl } from "@/server/env";
import "./globals.css";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const shantell = Shantell_Sans({
  variable: "--font-shantell",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700", "800"],
  display: "swap",
});

// Only the logo lettering uses this face (close to the original "Mala Višnja" logo).
const baloo = Baloo_2({
  variable: "--font-logo",
  subsets: ["latin", "latin-ext"],
  weight: "800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  ...(allowIndexing() ? {} : { robots: { index: false, follow: false } }),
  title: {
    default: "Mala višnja – vrtić i jasle u Višnjičkoj Banji",
    template: "%s – Mala višnja",
  },
  description:
    "Privatni vrtić i jaslice Mala višnja u Višnjičkoj Banji, Beograd. Deca od 6 meseci do škole, male grupe, NTC sistem učenja, kuvani obroci i veliko dvorište.",
  applicationName: "Mala višnja",
  openGraph: { type: "website", locale: "sr_RS", siteName: "Mala višnja" },
  formatDetection: { telephone: true },
};

export const viewport: Viewport = {
  themeColor: "#c41e3a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sr-Latn" data-scroll-behavior="smooth" className={`${onest.variable} ${shantell.variable} ${baloo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
