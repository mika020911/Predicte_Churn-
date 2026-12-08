import { Suspense } from "react";
import { SimulatorWorkspace } from "@/features/simulator/components/simulator-workspace";

export default function SimulatorPage() {
  return (
    <Suspense fallback={null}>
      <SimulatorWorkspace />
    </Suspense>
  );
}
