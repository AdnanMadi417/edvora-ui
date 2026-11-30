import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProgramDetailsView from "./ProgramDetailsView";
import {
  sampleProgram,
  sampleProgramDocuments,
} from "components/showcase/fixtures/program";

jest.mock(
  "components/ub/data/display/RichTextDisplay",
  () =>
    function RichText({ html }: { html: string }) {
      return <div>{html}</div>;
    }
);

function renderDetails() {
  return render(
    <ProgramDetailsView
      program={sampleProgram}
      commission={sampleProgram.commission}
      requiredDocuments={sampleProgramDocuments}
      exchangeRates={[{ to_currency: "USD", rate: 0.25 }]}
      actions={<button>Apply now</button>}
    />
  );
}

it("converts tuition and commission together and copies the displayed fee summary", async () => {
  const user = userEvent.setup();
  renderDetails();
  await user.click(screen.getByRole("button", { name: /Display currency/ }));
  await user.click(screen.getByRole("menuitemradio", { name: /USD/ }));
  const summary = screen.getByRole("complementary", {
    name: "Program summary",
  });
  // Tuition shows once, in Tuition & fees; the summary keeps the commission.
  expect(within(summary).queryByText("USD 8,125")).not.toBeInTheDocument();
  expect(screen.getAllByText("USD 8,125").length).toBeGreaterThan(0);
  expect(within(summary).getByText("USD 1,050")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Copy fee summary" }));
  expect(screen.getByRole("status")).toHaveTextContent("Fee summary copied");
  const text = await navigator.clipboard.readText();
  expect(text).toContain("Year 1: USD 8,125");
  expect(text).toContain("Registration: USD 300");
});

it("shows all sections and lets optional documents expand", async () => {
  const user = userEvent.setup();
  renderDetails();
  const links = within(
    screen.getByRole("navigation", { name: "Program sections" })
  ).getAllByRole("link");
  for (const link of links)
    expect(
      document.getElementById(link.getAttribute("href")!.slice(1))
    ).toBeInTheDocument();
  await waitFor(() => {
    expect(
      screen.getByRole("heading", { name: "Program overview" })
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Tuition & fees" })
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Application documents" })
    ).toBeVisible();
  });
  const optional = screen.getByText("Optional documents (1)");
  expect(optional.parentElement).not.toHaveAttribute("open");
  await user.click(optional);
  expect(optional.parentElement).toHaveAttribute("open");
  await waitFor(() =>
    expect(screen.getByText("Reference letter")).toBeVisible()
  );
});

it.each([
  [{ enabled: true, amount: 200, currency: "MYR", due: "before_submission" as const, refundable: false }, ["RM200", "Before submission", "Non-refundable", "Paid by the student to the Institution directly. Applies to international students."]],
  [{ enabled: true, amount: 50, currency: "USD", due: "after_offer" as const, refundable: true }, ["USD 50", "After offer", "Paid once the Institution makes an offer.", "Refundable"]],
  [undefined, ["This Institution doesn't charge an application fee."]],
])("explains the Institution's application fee and how it's paid: %#", async (application_fee, texts) => {
  const user = userEvent.setup();
  render(
    <ProgramDetailsView
      program={{ ...sampleProgram, university: { ...sampleProgram.university, application_fee } }}
      commission={sampleProgram.commission}
      requiredDocuments={sampleProgramDocuments}
      exchangeRates={[]}
      actions={<button>Apply now</button>}
    />
  );
  const block = screen.getByRole("region", { name: "Application fee" });
  for (const text of texts) expect(within(block).getByText(text)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Copy fee summary" }));
  expect(await navigator.clipboard.readText()).toContain(application_fee ? `Application fee: ${texts[0]} · ` : "Application fee: No application fee");
});
