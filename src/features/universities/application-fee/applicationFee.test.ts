import { validateUniversity, universityFieldMap } from "../components/admin/form/validateUniversity";
import {
  DEFAULT_APPLICATION_FEE,
  applicationFeeAmount,
  applicationFeeErrors,
  applicationFeeSummary,
  normalizeApplicationFee,
  toApplicationFeeForm,
  toApplicationFeePayload,
} from "./applicationFee";
import { FEE_STRINGS } from "./strings";

const s = FEE_STRINGS.en;
const on = (amount: string) => ({ ...toApplicationFeeForm(), enabled: true, amount });

it.each([
  ["", "Enter the fee amount"],
  ["  ", "Enter the fee amount"],
  ["abc", "Enter the fee amount as a number"],
  ["0", "Enter an amount greater than 0"],
  ["0.00", "Enter an amount greater than 0"],
  ["-5", "Enter an amount greater than 0"],
  ["10.123", "Use up to 2 decimal places"],
])("rejects %p while the fee is on", (amount, message) => {
  expect(applicationFeeErrors(on(amount), s)).toEqual({ "application_fee.amount": message });
});

it.each(["1", "200", "1250.5", "1250.50", "0.01"])("accepts %p", (amount) => {
  expect(applicationFeeErrors(on(amount), s)).toEqual({});
});

it("ignores the amount while the fee is off, and requires a listed currency while on", () => {
  expect(applicationFeeErrors({ ...on("-5"), enabled: false }, s)).toEqual({});
  expect(applicationFeeErrors({ ...on("5"), currency: "XXX" }, s)).toEqual({ "application_fee.currency": "Choose a currency" });
});

it("blocks the Institution form only while the fee is on", () => {
  const base = { name: "Sunway University", university_type_id: "1", branches: [{ name: "Main", location: "Subang", state_id: "1" }] };
  expect(validateUniversity({ ...base, application_fee: toApplicationFeeForm() }).isValid).toBe(true);
  expect(validateUniversity({ ...base, application_fee: on("") }).errors).toEqual({ "application_fee.amount": "Enter the fee amount" });
  expect(universityFieldMap("amount", ["body", "application_fee", "amount"])).toBe("application_fee.amount");
});

it("reads an Institution from before the setting as off", () => {
  expect(normalizeApplicationFee(undefined)).toEqual(DEFAULT_APPLICATION_FEE);
  expect(normalizeApplicationFee(null)).toEqual({ enabled: false, amount: null, currency: "MYR", due: "before_submission", refundable: false });
  expect(applicationFeeSummary(undefined, s)).toBe("No application fee");
});

it.each([
  [200, "MYR", "RM200"],
  [1250.5, "MYR", "RM1,250.50"],
  [50, "USD", "USD 50"],
])("formats %p %s as %s", (amount, currency, text) => {
  expect(applicationFeeAmount({ enabled: true, amount, currency }, s)).toBe(text);
});

it("summarises amount, due and refundability, and ignores stored values while off", () => {
  const fee = { enabled: true, amount: 200, currency: "MYR", due: "before_submission" as const, refundable: false };
  expect(applicationFeeSummary(fee, s)).toBe("RM200 · Before submission · Non-refundable");
  expect(applicationFeeSummary({ ...fee, amount: 50, currency: "USD", due: "after_offer", refundable: true }, s)).toBe("USD 50 · After offer · Refundable");
  expect(applicationFeeSummary({ ...fee, enabled: false }, s)).toBe("No application fee");
  // Off still sends the stored values, so turning it on again restores them.
  expect(toApplicationFeePayload({ ...toApplicationFeeForm(fee), enabled: false })).toEqual({ ...fee, enabled: false });
});

it("has the same strings in English and Arabic", () => {
  const keys = (value: object): string[] => Object.entries(value).flatMap(([k, v]) => (typeof v === "object" ? keys(v).map((x) => `${k}.${x}`) : [k]));
  expect(keys(FEE_STRINGS.ar)).toEqual(keys(FEE_STRINGS.en));
});
