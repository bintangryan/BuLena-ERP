import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Sidebar from "@/components/layout/sidebar"; // <-- Import Sidebar

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ChipFactory ERP",
  description: "Sistem Manajemen Produksi & Penjualan UKM",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={cn(
          "min-h-screen bg-slate-50 font-sans antialiased flex overflow-hidden", // Flex + Overflow Hidden
          inter.className
        )}
      >
        {/* SIDEBAR DI KIRI (Tetap) */}
        <Sidebar />

        {/* KONTEN HALAMAN DI KANAN (Scrollable) */}
        <main className="flex-1 h-screen overflow-y-auto">
          {children}
        </main>
      </body>
    </html>
  );
}