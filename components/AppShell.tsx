import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  crumb: string;
  sidebar: ReactNode;
  topRight?: ReactNode;
  children: ReactNode;
};

export default function AppShell({ crumb, sidebar, topRight, children }: Props) {
  return (
    <div className="flex min-h-screen bg-[#F7F7F5] text-[#14181F]">
      <aside className="hidden w-[252px] shrink-0 flex-col border-r border-[#E7E5E4] bg-white lg:flex">
        <Link href="/" className="flex h-16 items-center gap-2.5 border-b border-[#F1F0EE] px-5">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-[#0F5257] text-[11px] font-bold text-white">
            OT
          </span>
          <span className="text-sm font-semibold tracking-tight">OT Maturity</span>
        </Link>
        <div className="flex-1 overflow-y-auto px-3 py-4">{sidebar}</div>
        <div className="border-t border-[#F1F0EE] px-5 py-4 text-[11px] leading-relaxed text-[#71717A]">
          Basis: DOE C2M2 v2.0, IEC 62443, NIST SP 800-82 R3
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-[#E7E5E4] bg-white px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-[#0F5257] text-[11px] font-bold text-white">
                OT
              </span>
            </Link>
            <span className="truncate text-xs text-[#71717A]">
              Assessment <span className="mx-1.5 text-[#D6D3D1]">/</span>
              <span className="text-[#14181F]">{crumb}</span>
            </span>
          </div>
          <div className="flex items-center gap-4">{topRight}</div>
        </header>

        <main className="mx-auto w-full max-w-4xl px-6 py-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
