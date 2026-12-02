import type { Metadata } from "next";
import { Manrope, Noto_Sans_Georgian } from "next/font/google";
import "../globals.css";
import { t } from "./strings";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const georgian = Noto_Sans_Georgian({ subsets: ["georgian"], variable: "--font-georgian" });

// Every admin page depends on who is signed in, so none of it can load from a prebuilt shell.
export const instant = false;

export const metadata: Metadata = {
  title: `${t.panel} · Gudauri Stays`,
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="ka" className={`${manrope.variable} ${georgian.variable}`}>
      <body className="min-h-dvh bg-subtle text-ink">{children}</body>
    </html>
  );
}
