import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdvisorDistributionCard from "./AdvisorDistributionCard";
import type { InsightAdvisor } from "./insightsModel";

const profiles: InsightAdvisor[] = [
  { id: "one", name: "Pending Advisor", country: "Malaysia", nationality: null, type: "individual", is_verified: false, is_active: true, created_at: "2026-01-01", last_login: null },
  { id: "two", name: "Verified Advisor", country: "Nigeria", nationality: "Nigerian", type: "agency", is_verified: true, is_active: true, created_at: null, last_login: null },
];
it("charts pending and verified Advisors with role-specific drill-down links", async () => {
  const user = userEvent.setup();
  render(<AdvisorDistributionCard advisors={profiles} base="/reviewer/advisors" state="ready" onRetry={jest.fn()} />);
  await user.click(screen.getByRole("tab", { name: "Pending review" }));
  expect(screen.getByRole("tab", { name: "Pending review" })).toHaveFocus();
  expect(screen.getByRole("img", { name: /Pending review 1.*Verified 1/ })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Pending review: 1 Advisors, 50/ })).toHaveAttribute("href", "/reviewer/advisors?status=unverified");
  expect(screen.getByRole("link", { name: /Verified: 1 Advisors, 50/ })).toHaveAttribute("href", "/reviewer/advisors?status=verified");
});
it("shows the verified chart when no Advisors await review", async () => {
  const user = userEvent.setup();
  render(<AdvisorDistributionCard advisors={profiles.slice(1)} base="/reviewer/advisors" state="ready" onRetry={jest.fn()} />);
  await user.click(screen.getByRole("tab", { name: "Pending review" }));
  expect(screen.getByRole("img", { name: /Verified 1.*100%/ })).toBeInTheDocument();
});
it("has an empty state when there are no Advisors", async () => {
  const user = userEvent.setup();
  render(<AdvisorDistributionCard advisors={[]} base="/reviewer/advisors" state="ready" onRetry={jest.fn()} />);
  await user.click(screen.getByRole("tab", { name: "Pending review" }));
  expect(screen.getByText("No Advisors yet.")).toBeInTheDocument();
});
it("does not link Account managers to unsupported directory filters", async () => {
  const user = userEvent.setup();
  render(<AdvisorDistributionCard advisors={profiles} base="/account-manager/advisors" state="ready" onRetry={jest.fn()} />);
  await user.click(screen.getByRole("tab", { name: "Type" }));
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
  await user.click(screen.getByRole("tab", { name: "Pending review" }));
  expect(screen.getByRole("img", { name: /Pending review 1.*Verified 1/ })).toBeInTheDocument();
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
});
