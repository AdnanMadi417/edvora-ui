import api from "lib/useApi";
import { createOverviewPlan } from "../services/overviewApi";
import { registrationProgress } from "features/partners/registrationProgress";

jest.mock("lib/useApi", () => ({ __esModule: true, default: { get: jest.fn() } }));
it("describes the all-progress endpoint accurately and does not age completed registrations as waiting", async () => {
  (api.get as jest.Mock).mockResolvedValue({ data: { total: 2, items: [
    { email: "done@example.com", full_name: "Registered Advisor", progress: "completed", created_at: "2026-01-01" },
    { email: "waiting@example.com", full_name: "Waiting Advisor", progress: "otp_expired", created_at: "2026-01-01" },
  ] } });
  const plan = createOverviewPlan({ role: "reviewer" }).find((item) => item.id === "registrations")!;
  expect(plan.title).toBe("Registration progress");
  const data = await plan.load();
  expect(data.total).toBe(2);
  expect(data.items.find((item) => item.id === "done@example.com")).toMatchObject({ statusLabel: "Registered", waitingDays: undefined, actionLabel: "View registration" });
  expect(data.items.find((item) => item.id === "waiting@example.com")).toMatchObject({ statusLabel: "Expired", actionLabel: "Follow up" });
  expect(registrationProgress("completed").canResend).toBe(false);
  expect(registrationProgress("new_backend_progress")).toMatchObject({ label: "Unknown", canResend: false });
});
