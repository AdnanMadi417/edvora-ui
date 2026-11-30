import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ApplicationFeeCard from "./ApplicationFeeCard";
import FeeReceiptReviewDrawer from "./FeeReceiptReviewDrawer";
import FeeReceiptUploadDialog from "./FeeReceiptUploadDialog";
import NewApplicationFeeNotice from "./NewApplicationFeeNotice";
import { demoFee } from "components/showcase/sections/ApplicationFeeDemos";
import { NO_APPLICATION_FEE } from "./applicationFeeRequirement";

describe("ApplicationFeeCard", () => {
  it.each([
    ["to_pay", "advisor", "Application fee to pay", "Upload receipt"],
    ["receipt_rejected", "advisor", "Receipt rejected", "Upload new receipt"],
    ["receipt_under_review", "advisor", "Receipt under review", null],
    ["paid", "advisor", "Application fee paid", null],
    ["upcoming", "advisor", "Due after the offer", null],
    ["to_pay", "staff", "Waiting on Advisor", null],
    ["receipt_under_review", "staff", "Fee receipt to review", "Review receipt"],
  ] as const)("%s for %s: %s", (status, viewer, tag, action) => {
    render(<ApplicationFeeCard fee={demoFee(status)} viewer={viewer} onUpload={jest.fn()} onReview={jest.fn()} />);
    expect(screen.getByText(tag)).toBeInTheDocument();
    expect(screen.getAllByText(status === "upcoming" ? "USD 50" : "RM200").length).toBeGreaterThan(0);
    for (const name of ["Upload receipt", "Upload new receipt", "Review receipt"]) {
      if (name === action) expect(screen.getByRole("button", { name })).toBeInTheDocument();
      else expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
    }
  });

  it("shows the rejection reason and the receipt details", () => {
    render(<ApplicationFeeCard fee={demoFee("receipt_rejected")} viewer="advisor" />);
    expect(screen.getByText("Receipt is blurry, upload a clearer copy")).toBeInTheDocument();
    expect(screen.getByText("SU-FEE-20931")).toBeInTheDocument();
    expect(screen.getByText("10 Jun 2026")).toBeInTheDocument();
  });

  it("warns staff about a different amount", () => {
    render(<ApplicationFeeCard fee={demoFee("receipt_under_review", 180)} viewer="staff" />);
    expect(screen.getByText("Amount paid RM180 doesn't match the fee RM200.")).toBeInTheDocument();
  });

  it("renders nothing without a fee", () => {
    const { container } = render(<ApplicationFeeCard fee={NO_APPLICATION_FEE} viewer="advisor" />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("FeeReceiptUploadDialog", () => {
  it("lists what's missing and doesn't submit", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    render(<FeeReceiptUploadDialog open onClose={jest.fn()} fee={demoFee("to_pay")} onSubmit={onSubmit} />);
    expect(screen.getByRole("textbox", { name: /Amount paid/ })).toHaveValue("200");
    await user.click(screen.getByRole("button", { name: "Upload receipt" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getAllByText("Add the receipt").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Enter the date paid").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Enter the payment reference").length).toBeGreaterThan(0);
    expect(screen.getByRole("textbox", { name: /Payment reference/ })).toHaveAttribute("aria-invalid", "true");
  });

  it("submits the file, amount, date and reference", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    const { container } = render(<FeeReceiptUploadDialog open onClose={jest.fn()} fee={demoFee("to_pay")} onSubmit={onSubmit} />);
    const file = new File(["%PDF"], "receipt.pdf", { type: "application/pdf" });
    await user.upload(document.body.querySelector('input[type="file"]') as HTMLInputElement, file);
    const amount = screen.getByRole("textbox", { name: /Amount paid/ });
    await user.clear(amount);
    await user.type(amount, "180");
    const date = (container.ownerDocument.getElementById("fee-receipt-paid-at") as HTMLInputElement);
    await user.type(date, "2026-06-10");
    await user.type(screen.getByRole("textbox", { name: /Payment reference/ }), "SU-FEE-1");
    await user.click(screen.getByRole("button", { name: "Upload receipt" }));
    expect(onSubmit).toHaveBeenCalledWith({ file, amountPaid: 180, paidAt: "2026-06-10", reference: "SU-FEE-1" });
  });
});

describe("FeeReceiptReviewDrawer", () => {
  it("approves", async () => {
    const user = userEvent.setup();
    const onApprove = jest.fn();
    render(<FeeReceiptReviewDrawer open onClose={jest.fn()} fee={demoFee("receipt_under_review", 180)} onApprove={onApprove} onReject={jest.fn()} />);
    expect(screen.getByText("Amount paid RM180 doesn't match the fee RM200.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Approve receipt" }));
    expect(onApprove).toHaveBeenCalled();
  });

  it("rejects only with a reason", async () => {
    const user = userEvent.setup();
    const onReject = jest.fn();
    render(<FeeReceiptReviewDrawer open onClose={jest.fn()} fee={demoFee("receipt_under_review")} onApprove={jest.fn()} onReject={onReject} />);
    await user.click(screen.getByRole("button", { name: "Reject receipt" }));
    await user.click(screen.getByRole("button", { name: "Reject and ask for a new receipt" }));
    expect(onReject).not.toHaveBeenCalled();
    expect(screen.getByText("Enter the reason for rejecting the receipt")).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: /Reason for rejecting/ }), "Receipt is blurry");
    await user.click(screen.getByRole("button", { name: "Reject and ask for a new receipt" }));
    expect(onReject).toHaveBeenCalledWith("Receipt is blurry");
  });
});

describe("NewApplicationFeeNotice", () => {
  const sunway = { name: "Sunway University", country: "Malaysia", application_fee: { enabled: true, amount: 200, currency: "MYR", due: "before_submission" as const, refundable: false } };
  const taylors = { name: "Taylor's University", country: "Malaysia", application_fee: { enabled: true, amount: 50, currency: "USD", due: "after_offer" as const, refundable: true } };

  it("warns before submitting when the fee is due before submission", () => {
    render(<NewApplicationFeeNotice university={sunway} nationality="Indonesian" />);
    expect(screen.getByText("Application fee: RM200, before submission")).toBeInTheDocument();
    expect(screen.getByText(/Unibexs sends it to the Institution only after the fee is paid/)).toBeInTheDocument();
  });

  it("says nothing is due now for an after-offer fee", () => {
    render(<NewApplicationFeeNotice university={taylors} nationality="Egyptian" />);
    expect(screen.getByText("Application fee: USD 50, after the offer")).toBeInTheDocument();
  });

  it("tells the Advisor a local student pays nothing, and asks for the nationality first", () => {
    const { rerender } = render(<NewApplicationFeeNotice university={sunway} nationality="Malaysian" />);
    expect(screen.getByText(/this student is local/)).toBeInTheDocument();
    rerender(<NewApplicationFeeNotice university={sunway} nationality="" />);
    expect(screen.getByText(/Choose the student's nationality to confirm/)).toBeInTheDocument();
  });

  it("shows nothing when the Institution has no fee", () => {
    const { container } = render(<NewApplicationFeeNotice university={{ name: "Universiti Malaya", country: "Malaysia" }} nationality="Sudanese" />);
    expect(container).toBeEmptyDOMElement();
  });
});
