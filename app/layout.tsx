import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "OT Maturity Assessment",
  description:
    "Penilaian maturity keamanan OT berbasis DOE C2M2 v2.0, IEC 62443, dan NIST SP 800-82 R3, dengan laporan PDF dan radar diagram.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className="h-full">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
