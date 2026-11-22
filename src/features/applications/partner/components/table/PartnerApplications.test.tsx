import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import PartnerApplications from "./PartnerApplications";
import { usePartnerApplications } from "features/applications/partner/hooks/usePartnerApplications";

jest.mock("hooks/useMe", () => ({ useMe: () => ({ user: { id: "user-1", partner_id: "partner-1" } }) }));
jest.mock("features/universities/hooks", () => ({ useUniversities: () => ({ universities: [] }) }));
jest.mock("features/applications/hooks", () => ({
  useAllStages: () => ({ stages: [], stagesLoading: false, refetch: jest.fn() }),
  useAllStageStatuses: () => ({ stageStatuses: [], stageStatusesLoading: false }),
}));
jest.mock("features/applications/partner/hooks/usePartnerApplications", () => ({ usePartnerApplications: jest.fn() }));
jest.mock("features/applications/partner/components/PipelineCard", () => ({ __esModule: true, default: () => null }));
jest.mock("features/applications/components/ApplicationsTable", () => ({ __esModule: true, default: ({ footer }: any) => <div>{footer}</div> }));

it("uses the filtered total when a search fills exactly one page", async () => {
  (usePartnerApplications as jest.Mock).mockImplementation(({ limit, search }) => ({
    items: Array.from({ length: limit === 1 ? 1 : 10 }, (_, i) => ({ id: String(i) })),
    total: limit === 1 || !search ? 100 : 10,
    loading: false,
    error: null,
    refetch: jest.fn(),
  }));
  render(<PartnerApplications />);
  expect(screen.getByRole("button", { name: "Next page" })).toBeInTheDocument();
  fireEvent.change(screen.getByRole("textbox", { name: "Search applications" }), { target: { value: "Amina" } });
  await waitFor(() => expect(screen.queryByRole("button", { name: "Next page" })).not.toBeInTheDocument());
  expect(screen.getByRole("status")).toHaveTextContent("10 results");
});
