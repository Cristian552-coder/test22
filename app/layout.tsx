import "./globals.css";
import React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

export const metadata: Metadata = { title: "Lead-Tennders", description: "Demo simple" };

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${inter.className} min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 text-slate-800 antialiased`}>
        <div className="min-h-screen">
          <header className="sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-white/70 bg-white/60 border-b border-slate-200">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 shadow-sm" />
                <span className="font-semibold tracking-tight">Lead‑Tennders</span>
              </div>
              <nav className="hidden sm:flex items-center gap-6 text-sm text-slate-600">
                <a className="hover:text-slate-900 transition-colors" href="#">Panel</a>
                <a className="hover:text-slate-900 transition-colors" href="#">Clientes</a>
                <a className="hover:text-slate-900 transition-colors" href="#">Settings</a>
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </main>
          <footer className="border-t border-slate-200 mt-8">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 text-sm text-slate-500">
              © {new Date().getFullYear()} Tennders — Demo UI
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
