import { Suspense } from "react";
import ResultClient from "@/components/ResultClient";

export const metadata = {
  title: "Hasil Penilaian OT Maturity",
};

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] text-sm text-[#71717A]">
          Memuat hasil...
        </div>
      }
    >
      <ResultClient />
    </Suspense>
  );
}
