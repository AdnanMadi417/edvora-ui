import FinanceInsights from "features/applications/payouts/insights/FinanceInsights";
import DashboardHeader from "components/ub/dashboard/shared/DashboardHeader";
import LinkBtn from "components/ub/core/buttons/LinkBtn";

export default function FinanceHome() {
  return (
    <div className="flex min-w-0 flex-col gap-5 py-5">
      <DashboardHeader
        title="Finance overview"
        subtitle="Track university payments, Advisor payouts and commission activity."
        primaryAction={<LinkBtn href="/finance/commissions" label="Open commission queue" icon={null} variant="primary" />}
      />
      <FinanceInsights basePath="/finance" />
    </div>
  );
}
