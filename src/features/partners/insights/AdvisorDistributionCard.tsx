"use client";

import { useEffect, useId, useRef, useState } from "react";
import CompositionCard from "components/ub/dashboard/cards/CompositionCard";
import Tabs, { tabPanelProps } from "components/ub/navigation/controls/Tabs";
import type { WidgetState } from "components/ub/dashboard/types";
import { countBy, regionOf, TYPE_LABEL, type InsightAdvisor } from "./insightsModel";

type View = "nationality" | "country" | "region" | "type" | "pending";
const VIEWS: { key: View; label: string }[] = [
  { key: "nationality", label: "Nationality" },
  { key: "country", label: "Country" },
  { key: "region", label: "Region" },
  { key: "type", label: "Type" },
  { key: "pending", label: "Pending review" },
];

/** Shared across home pages and Advisor insights; callers supply authorized profiles. */
export default function AdvisorDistributionCard({ advisors, base, state, error, onRetry }: {
  advisors: InsightAdvisor[]; base: string; state: WidgetState; error?: string; onRetry: () => void;
}) {
  const id = useId();
  const [view, setView] = useState<View>("nationality");
  const switched = useRef(false);
  useEffect(() => { if (switched.current) document.getElementById(`${id}-tab-${view}`)?.focus(); }, [id, view]);
  const choose = (next: View) => { switched.current = true; setView(next); };
  const controls = <Tabs<View> idPrefix={id} aria-label="Advisor distribution" variant="underline" inset={false} tabs={VIEWS} active={view} onChange={choose} />;
  const common = { title: "Where Advisors are", as: "h2" as const, controls, contentKey: view, state, errorMessage: error, onRetry };
  if (view === "pending") {
    const pending = advisors.filter((a) => !a.is_verified).length;
    return <div {...tabPanelProps(id, view)}><CompositionCard
      {...common}
      items={[
        { key: "pending", label: "Pending review", value: pending, href: base === "/account-manager/advisors" ? undefined : `${base}?status=unverified` },
        { key: "verified", label: "Verified", value: advisors.length - pending, href: base === "/account-manager/advisors" ? undefined : `${base}?status=verified` },
      ]}
      unit="Advisors"
      layout="donut"
      keepOrder
      bodyClassName="ub-insights-enter"
      centerLabel="All Advisors"
      emptyMessage="No Advisors yet."
    /></div>;
  }
  const items = countBy(advisors, (a) => view === "nationality" ? a.nationality : view === "country" ? a.country : view === "region" ? regionOf(a.country) : TYPE_LABEL[a.type] ?? a.type)
    .map((s) => view === "type" && base !== "/account-manager/advisors" && ["Company", "Individual"].includes(s.label) ? { ...s, href: `${base}?type=${s.label === "Company" ? "company" : "individual"}` } : s);
  return <div {...tabPanelProps(id, view)}><CompositionCard {...common} items={items} unit="Advisors" layout="donut" bodyClassName="ub-insights-enter" centerLabel={view === "country" ? "By country of residence" : `By ${view}`} top={view === "nationality" || view === "country" ? 5 : undefined} restLabel={(n) => `Others (${n} ${view === "nationality" ? "nationalities" : "countries"})`} emptyMessage="No Advisors yet." /></div>;
}
