import { fireEvent, render, screen } from "@testing-library/react";
import InputField from "./InputField";
import TextareaField from "./TextareaField";

it("preserves nested field paths, numeric zero, and email normalization", () => {
  const update = jest.fn();
  const { rerender } = render(<InputField label="Amount" field="rows[0].amount" formData={{ rows: [{ amount: 0 }] }} updateFormData={update} />);
  expect(screen.getByRole("textbox", { name: "Amount" })).toHaveValue("0");
  rerender(<InputField label="Email" type="email" field="email" formData={{ email: "" }} updateFormData={update} />);
  fireEvent.change(screen.getByRole("textbox", { name: "Email" }), { target: { value: "Student@EXAMPLE.COM" } });
  expect(update).toHaveBeenLastCalledWith("email", "student@example.com");
});

it("preserves reference casing, date bounds and disabled-only helper behavior", () => {
  const update = jest.fn();
  const { rerender } = render(<InputField label="Passport" field="passport" formData={{ passport: "a123" }} helperText="Contact support" hint="As printed" updateFormData={update} />);
  const input = screen.getByRole("textbox", { name: "Passport" });
  expect(input).toHaveValue("a123");
  expect(input).toHaveAccessibleDescription("As printed");
  rerender(<InputField label="Passport" field="passport" formData={{ passport: "a123" }} helperText="Contact support" disabled updateFormData={update} />);
  expect(input).toHaveAccessibleDescription("Contact support");
  rerender(<InputField label="Date" field="date" type="date" formData={{ date: "" }} updateFormData={update} />);
  expect(screen.getByLabelText("Date")).toHaveAttribute("min", "1900-01-01");
  expect(screen.getByLabelText("Date")).toHaveAttribute("max", "2099-12-31");
});

it("associates textarea errors and preserves its formData callback", () => {
  const update = jest.fn();
  render(<TextareaField label="Reason" field="notes.reason" formData={{ notes: { reason: "" } }} errors={{ "notes.reason": "Explain the change" }} hint="Optional guidance" updateFormData={update} />);
  const input = screen.getByRole("textbox", { name: "Reason" });
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(input).toHaveAccessibleDescription("Explain the change");
  expect(screen.queryByText("Optional guidance")).not.toBeInTheDocument();
  fireEvent.change(input, { target: { value: "Updated details" } });
  expect(update).toHaveBeenCalledWith("notes.reason", "Updated details");
});
