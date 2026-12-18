import { Suspense } from "react";
import { StudioHeader } from "@/components/studio/StudioHeader";
import { PricingPlans } from "@/components/billing/PricingPlans";

export const dynamic = "force-dynamic";

export default function PricingPage() {
  return (
    <div className="page-enter mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      <StudioHeader
        icon="credit-card"
        eyebrow="Plans"
        title="Pick your power level"
        body="Transparent pricing, real limits, no surprise metering. Upgrade or step down whenever you like."
      />
      <Suspense fallback={<div className="text-[0.8rem] text-[rgb(var(--soft))]">Loading plans…</div>}>
        <PricingPlans />
      </Suspense>
    </div>
  );
}
