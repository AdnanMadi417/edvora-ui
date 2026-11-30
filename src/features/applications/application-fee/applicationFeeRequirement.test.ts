import { FEE_STRINGS } from "features/universities/application-fee/strings";
import { FEE_NOT_PAID, leavesStage, stageMoveBlock } from "features/applications/requirements";
import {
  activateFee,
  amountMismatch,
  canReviewReceipt,
  canUploadReceipt,
  feeDisplayStatus,
  feeForNewApplication,
  FeeTransitionError,
  isLocalStudent,
  NO_APPLICATION_FEE,
  receiptFormErrors,
  reviewReceipt,
  uploadReceipt,
  type ApplicationFeeRequirement,
} from "./applicationFeeRequirement";
import { feeDaysDue, feeStatusTag } from "./feeStatusTag";
import { feeAlert, feeNextStep, feeSummaryLine } from "./feeGuidance";

const NOW = "2026-06-01T09:00:00.000Z";
const SUNWAY = { enabled: true, amount: 200, currency: "MYR", due: "before_submission" as const, refundable: false };
const TAYLORS = { enabled: true, amount: 50, currency: "USD", due: "after_offer" as const, refundable: true };
const international = { nationality: "Indonesia", institutionCountry: "Malaysia" };
const s = FEE_STRINGS.en;

const receipt = { file_name: "r.pdf", file_key: "k", amount_paid: 200, paid_at: "2026-06-02", payment_reference: " SU-1 " };

describe("initial status", () => {
  it("a before-submission fee is a stage 1 requirement, due at once", () => {
    const fee = feeForNewApplication(SUNWAY, international, NOW);
    expect(fee).toMatchObject({ required: true, amount: 200, currency: "MYR", stage: 1, status: "to_pay", activated_at: NOW });
    expect(feeDisplayStatus(fee)).toBe("to_pay");
  });

  it("an after-offer fee is a stage 2 requirement that waits for the offer", () => {
    const fee = feeForNewApplication(TAYLORS, international, NOW);
    expect(fee).toMatchObject({ stage: 2, status: "to_pay", activated_at: null });
    expect(feeDisplayStatus(fee)).toBe("upcoming");
    expect(canUploadReceipt(fee)).toBe(false);
    expect(feeDisplayStatus(activateFee(fee, NOW))).toBe("to_pay");
  });

  it("no fee, a fee that is off and a local student all read as not required", () => {
    expect(feeForNewApplication(null, international, NOW)).toEqual(NO_APPLICATION_FEE);
    expect(feeForNewApplication({ ...SUNWAY, enabled: false }, international, NOW)).toEqual(NO_APPLICATION_FEE);
    expect(feeForNewApplication(SUNWAY, { nationality: "Malaysia", institutionCountry: "Malaysia" }, NOW)).toEqual(NO_APPLICATION_FEE);
    expect(feeDisplayStatus(undefined)).toBe("not_required");
  });

  it("matches nationality to the Institution's country; unknown nationality is international", () => {
    expect(isLocalStudent("malaysian", "Malaysia")).toBe(true);
    expect(isLocalStudent("Egypt", "Malaysia")).toBe(false);
    expect(isLocalStudent(null, "Malaysia")).toBe(false);
  });
});

describe("stage-move guard", () => {
  const stage1 = feeForNewApplication(SUNWAY, international, NOW);
  const stage2 = activateFee(feeForNewApplication(TAYLORS, international, NOW), NOW);
  const paid = (fee: ApplicationFeeRequirement): ApplicationFeeRequirement => ({ ...fee, status: "paid" });

  it("a stage 1 fee blocks Approved (stage 2) and anything later, not moves inside stage 1", () => {
    expect(stageMoveBlock({ application_fee: stage1 }, "APPROVED")).toBe(FEE_NOT_PAID);
    expect(stageMoveBlock({ application_fee: stage1 }, "Approved")).toBe(FEE_NOT_PAID);
    expect(stageMoveBlock({ application_fee: stage1 }, "SENT_TO_UNIVERSITY")).toBe(FEE_NOT_PAID);
    expect(stageMoveBlock({ application_fee: stage1 }, "CORRECTION_REQUESTED")).toBeNull();
    expect(stageMoveBlock({ application_fee: paid(stage1) }, "APPROVED")).toBeNull();
  });

  it("a stage 2 fee blocks Offer Letter Forms Approved, not the offer itself", () => {
    expect(stageMoveBlock({ application_fee: stage2 }, "OFFER_LETTER_FORMS_APPROVED")).toBe(FEE_NOT_PAID);
    expect(stageMoveBlock({ application_fee: stage2 }, "APPROVED")).toBeNull();
    expect(stageMoveBlock({ application_fee: stage2 }, "UNIVERSITY_APPROVED")).toBeNull();
    expect(stageMoveBlock({ application_fee: paid(stage2) }, "OFFER_LETTER_FORMS_APPROVED")).toBeNull();
  });

  it("no fee never blocks, and unknown statuses never leave a stage", () => {
    expect(stageMoveBlock({}, "APPROVED")).toBeNull();
    expect(leavesStage("NOT_A_STATUS", 1)).toBe(false);
  });
});

describe("transitions", () => {
  const due = feeForNewApplication(SUNWAY, international, NOW);

  it("upload → under review → approved is paid", () => {
    const uploaded = uploadReceipt(due, receipt, "Global Pathways", NOW);
    expect(uploaded.status).toBe("receipt_under_review");
    expect(uploaded.receipt).toMatchObject({ amount_paid: 200, payment_reference: "SU-1", uploaded_by: "Global Pathways" });
    expect(canUploadReceipt(uploaded)).toBe(false);
    expect(canReviewReceipt(uploaded)).toBe(true);
    const approved = reviewReceipt(uploaded, { decision: "approved" }, "Aisha", NOW);
    expect(approved).toMatchObject({ status: "paid", review: { decision: "approved", rejection_reason: null } });
  });

  it("reject needs a reason, then the Advisor re-uploads", () => {
    const uploaded = uploadReceipt(due, receipt, "Global Pathways", NOW);
    expect(() => reviewReceipt(uploaded, { decision: "rejected", rejection_reason: "  " }, "Aisha", NOW)).toThrow(FeeTransitionError);
    const rejected = reviewReceipt(uploaded, { decision: "rejected", rejection_reason: "Receipt is blurry, upload a clearer copy" }, "Aisha", NOW);
    expect(rejected.status).toBe("receipt_rejected");
    expect(canUploadReceipt(rejected)).toBe(true);
    const again = uploadReceipt(rejected, { ...receipt, payment_reference: "SU-2" }, "Global Pathways", NOW);
    expect(again).toMatchObject({ status: "receipt_under_review", review: null, receipt: { payment_reference: "SU-2" } });
  });

  it("refuses an upload before the fee is due and a review with nothing to review", () => {
    expect(() => uploadReceipt(feeForNewApplication(TAYLORS, international, NOW), receipt, "x", NOW)).toThrow(FeeTransitionError);
    expect(() => reviewReceipt(due, { decision: "approved" }, "x", NOW)).toThrow(FeeTransitionError);
  });

  it("warns when the amount paid differs from the fee", () => {
    const short = uploadReceipt(due, { ...receipt, amount_paid: 180 }, "x", NOW);
    expect(amountMismatch(short)).toEqual({ paid: "RM180", expected: "RM200" });
    expect(s.flow.drawer.mismatch("RM180", "RM200")).toBe("Amount paid RM180 doesn't match the fee RM200.");
    expect(amountMismatch(uploadReceipt(due, receipt, "x", NOW))).toBeNull();
  });
});

describe("tags and guidance", () => {
  const due = feeForNewApplication(SUNWAY, international, NOW);

  it("Advisors see their task, staff see whose turn it is", () => {
    expect(feeStatusTag(due, "advisor", s)).toMatchObject({ label: "Application fee to pay", tone: "warning" });
    expect(feeStatusTag(due, "staff", s)).toMatchObject({ label: "Waiting on Advisor", tone: "neutral" });
    const review = uploadReceipt(due, receipt, "x", NOW);
    expect(feeStatusTag(review, "advisor", s)).toMatchObject({ label: "Receipt under review", tone: "info" });
    expect(feeStatusTag(review, "staff", s)).toMatchObject({ label: "Fee receipt to review", tone: "warning" });
    expect(feeStatusTag(NO_APPLICATION_FEE, "advisor", s)).toBeNull();
  });

  it("the next step and the overdue alert follow the viewer and the days due", () => {
    expect(feeNextStep(due, "advisor", s)).toBe("Upload the application fee receipt.");
    expect(feeNextStep(due, "staff", s)).toBeNull();
    expect(feeDaysDue(due, new Date("2026-06-11T09:00:00Z"))).toBe(10);
    expect(feeAlert(due, "advisor", s, new Date("2026-06-04T09:00:00Z"))).toBeNull();
    expect(feeAlert(due, "advisor", s, new Date("2026-06-11T09:00:00Z"))).toMatchObject({ title: "Application fee not paid" });
  });

  it("the Summary card line", () => {
    expect(feeSummaryLine(due, "advisor", s)).toBe("RM200 · Before submission · Non-refundable · Application fee to pay");
    expect(feeSummaryLine(null, "advisor", s)).toBe("No application fee");
  });

  it("validates the upload form", () => {
    const strings = { file: "file", amount: s.amountErrors, paidAt: "date", paidAtFuture: "future", reference: "ref" };
    expect(receiptFormErrors({ file: null, amount: "", paidAt: "", reference: " " }, "2026-06-10", strings)).toEqual({ file: "file", amount: "Enter the fee amount", paidAt: "date", reference: "ref" });
    expect(receiptFormErrors({ file: { name: "r", key: null }, amount: "200", paidAt: "2026-06-11", reference: "A" }, "2026-06-10", strings)).toEqual({ paidAt: "future" });
  });
});
