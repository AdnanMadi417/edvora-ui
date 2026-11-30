import { useState } from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProgramCard from "components/ub/data/cards/ProgramCard";
import ApplicationFeeSection from "./ApplicationFeeSection";
import { toApplicationFeeForm, type ApplicationFee } from "./applicationFee";

function Form({ fee, errors = {} }: { fee?: Partial<ApplicationFee>; errors?: Record<string, string> }) {
  const [value, setValue] = useState(toApplicationFeeForm(fee));
  return <ApplicationFeeSection value={value} onChange={setValue} errors={errors} />;
}
const toggle = () => screen.getByRole("switch", { name: "Charges an application fee" });

it("is off by default and shows only the switch and the fixed rules", () => {
  render(<Form />);
  expect(toggle()).toHaveAttribute("aria-checked", "false");
  expect(screen.queryByRole("textbox", { name: "Amount" })).not.toBeInTheDocument();
  expect(screen.getByText("Paid by the student to the Institution directly. Applies to international students.")).toBeInTheDocument();
});

it("shows the fields when on, and keeps their values when switched off and on", async () => {
  const user = userEvent.setup();
  render(<Form />);
  await user.click(toggle());
  await user.type(screen.getByRole("textbox", { name: "Amount" }), "1250.50");
  expect(screen.getByRole("combobox", { name: "Currency" })).toHaveTextContent("MYR");
  expect(screen.getByText(/can't be submitted to the Institution/)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "After offer" }));
  expect(screen.queryByText(/can't be submitted to the Institution/)).not.toBeInTheDocument();
  await user.click(screen.getByRole("switch", { name: "Refundable" }));
  await user.click(toggle());
  expect(screen.queryByRole("textbox", { name: "Amount" })).not.toBeInTheDocument();
  await user.click(toggle());
  expect(screen.getByRole("textbox", { name: "Amount" })).toHaveValue("1250.50");
  expect(screen.getByRole("button", { name: "After offer" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("switch", { name: "Refundable" })).toHaveAttribute("aria-checked", "true");
});

it("lists MYR first, then USD, GBP, AUD and EUR", async () => {
  const user = userEvent.setup();
  render(<Form fee={{ enabled: true }} />);
  await user.click(screen.getByRole("combobox", { name: "Currency" }));
  expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["MYR", "USD", "GBP", "AUD", "EUR"]);
});

it("links the error to the amount", () => {
  render(<Form fee={{ enabled: true }} errors={{ "application_fee.amount": "Enter the fee amount" }} />);
  const amount = screen.getByRole("textbox", { name: "Amount" });
  expect(amount).toBeInvalid();
  expect(amount).toHaveAccessibleDescription("Enter the fee amount");
  expect(screen.getByRole("group", { name: "Due" })).toBeInTheDocument();
});

it("follows the page language", async () => {
  render(<Form />);
  await act(async () => {
    document.documentElement.lang = "ar";
  });
  expect(await screen.findByRole("switch", { name: "تفرض رسوم تقديم" })).toBeInTheDocument();
  await act(async () => {
    document.documentElement.lang = "en";
  });
});

const program = { name: "MBA", qualification_level: "Master", course_type: null, duration: 2, first_year_tuition: 100, yearly_fee_currency: "MYR" as const, intake_months: [1], has_scholarship: false, commission_amount: null, commission_currency: "MYR" };
it.each([
  [{ enabled: true, amount: 200, currency: "MYR", due: "before_submission", refundable: false } as ApplicationFee, "RM200"],
  [undefined, "No application fee"],
])("the program card shows the Institution fee: %#", (application_fee, text) => {
  render(<ProgramCard program={{ ...program, university: { name: "Sunway University", application_fee } }} href="/x" />);
  expect(screen.getByText("Application fee")).toBeInTheDocument();
  expect(screen.getByText(text)).toBeInTheDocument();
});
