import { Suspense } from "react";
import AssessmentClient from "@/components/AssessmentClient";

export const metadata = {
  title: "Penilaian OT Maturity",
};

export default function AssessmentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] text-sm text-[#71717A]">
          Memuat...
        </div>
      }
    >
      <AssessmentClient />
    </Suspense>
  );
}
