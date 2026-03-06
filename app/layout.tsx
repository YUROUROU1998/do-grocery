import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Do Grocery",
  description: "Grocery tracking and recipe generation app"
};

const navItems = [
  ["Dashboard", "/dashboard"],
  ["買菜清單", "/grocery-list"],
  ["庫存", "/inventory"],
  ["食譜", "/recipes"],
  ["設定", "/settings"]
] as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body>
        <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
          <aside className="border-r border-slate-200 bg-white p-4">
            <h1 className="mb-6 text-xl font-bold text-brand-primary">Do Grocery</h1>
            <nav className="flex flex-wrap gap-2 md:flex-col">
              {navItems.map(([label, href]) => (
                <Link key={href} href={href} className="rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
                  {label}
                </Link>
              ))}
            </nav>
          </aside>
          <main className="p-4 md:p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
