"use client";
import { useParams } from "next/navigation";
import { useApplicationDetails } from "features/applications/hooks";
import ApplicationCommission from "features/applications/admin/components/details/ApplicationCommission";
import Breadcrumbs from "components/ub/navigation/links/Breadcrumbs";
import DashboardHeader from "components/ub/dashboard/shared/DashboardHeader";
import WidgetStatus from "components/ub/dashboard/shared/WidgetStatus";
export default function FinanceCommissionPage() {
  const { id } = useParams<{ id: string }>();
  const { applications: application, loading, error, refetch } = useApplicationDetails(id);
  if (loading || !application && !error) return <WidgetStatus state="loading" skeleton="lines" />;
  if (error) return <WidgetStatus state="error" errorMessage={error} onRetry={refetch} />;
  return <div className="flex min-w-0 flex-col gap-5 pb-8">
    <Breadcrumbs items={[{ label: "Commission queue", href: "/finance/commissions" }, { label: "Commission details" }]} />
    <DashboardHeader title="Commission details" subtitle={[application?.student?.name, id].filter(Boolean).join(" · ")} />
    <ApplicationCommission application={application} onRefetch={refetch} />
  </div>;
}
