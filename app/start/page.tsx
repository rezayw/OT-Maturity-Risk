import { Suspense } from "react";
import StartClient from "@/components/StartClient";

export const metadata = {
  title: "Mulai Penilaian OT Maturity",
};

export default function StartPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] text-sm text-[#71717A]">
          Memuat...
        </div>
      }
    >
      <StartClient />
    </Suspense>
  );
}
