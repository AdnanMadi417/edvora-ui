"use client";

import { useSyncExternalStore } from "react";

/** Every application-fee string, EN and AR: the Institution setting and the fee in the application flow. */
export const FEE_STRINGS = {
  en: {
    title: "Application fee",
    rules: "Paid by the student to the Institution directly. Applies to international students.",
    charges: "Charges an application fee",
    amount: "Amount",
    currency: "Currency",
    dueLabel: "Due",
    due: { before_submission: "Before submission", after_offer: "After offer" },
    beforeSubmissionHelper: "The application can't be submitted to the Institution until the fee is paid.",
    refundable: "Refundable",
    nonRefundable: "Non-refundable",
    none: "No application fee",
    anyFee: "All application fees",
    amountErrors: {
      required: "Enter the fee amount",
      invalid: "Enter the fee amount as a number",
      positive: "Enter an amount greater than 0",
      decimals: "Use up to 2 decimal places",
    },
    currencyError: "Choose a currency",
    refundLabel: "Refund",
    paymentLabel: "Payment",
    afterOfferHelper: "Paid once the Institution makes an offer.",
    noneDetail: "This Institution doesn't charge an application fee.",
    sectionDescription: "What the student pays the Institution to apply.",
    /** The new application form: what the Advisor needs to know before submitting. */
    apply: {
      title: { before_submission: (amount: string) => `Application fee: ${amount}, before submission`, after_offer: (amount: string) => `Application fee: ${amount}, after the offer` },
      body: {
        before_submission: (university: string) =>
          `${university} charges international students an application fee. Submit the application, then the student pays the Institution and you upload the receipt on the application. Unibexs sends it to the Institution only after the fee is paid.`,
        after_offer: (university: string) =>
          `${university} charges international students an application fee once it makes an offer. Nothing to pay now: you'll upload the receipt after the offer.`,
      },
      local: (university: string) => `No application fee: ${university} charges it to international students only, and this student is local.`,
      nationalityPending: "Applies to international students. Choose the student's nationality to confirm.",
      row: "Application fee",
      submittedWithFee: "Application submitted. Upload the application fee receipt next.",
    },
    /** The fee inside the application flow (features/applications/application-fee). */
    flow: {
      tags: {
        advisor: { to_pay: "Application fee to pay", receipt_under_review: "Receipt under review", receipt_rejected: "Receipt rejected", paid: "Application fee paid", upcoming: "Due after the offer" },
        staff: { to_pay: "Waiting on Advisor", receipt_under_review: "Fee receipt to review", receipt_rejected: "Receipt rejected", paid: "Application fee paid", upcoming: "Due after the offer" },
      },
      stageRequirement: { 1: "Needed before the application moves to University and offer.", 2: "Needed before the application moves to Visa." },
      body: {
        advisor: {
          to_pay: "The student pays the Institution, then you upload the receipt here. Unibexs checks it.",
          receipt_under_review: "Unibexs is checking the receipt.",
          receipt_rejected: "Upload a new receipt so Unibexs can check it again.",
          paid: "Unibexs approved the receipt.",
          upcoming: "Due once the Institution issues the offer.",
        },
        staff: {
          to_pay: "Waiting for the Advisor to upload the receipt.",
          receipt_under_review: "The Advisor uploaded a receipt. Check it against the fee.",
          receipt_rejected: "Waiting for the Advisor to upload a new receipt.",
          paid: "The receipt was approved.",
          upcoming: "Due once the Institution issues the offer.",
        },
      },
      rejectedTitle: "Why the receipt was rejected",
      receipt: "Receipt",
      amountPaid: "Amount paid",
      paidAt: "Date paid",
      reference: "Payment reference",
      uploaded: "Uploaded",
      approvedOn: "Approved",
      upload: "Upload receipt",
      uploadNew: "Upload new receipt",
      review: "Review receipt",
      viewReceipt: "View receipt",
      nextStep: { advisor: "Upload the application fee receipt.", staff: "Review the application fee receipt." },
      alertTitle: "Application fee not paid",
      alertBody: {
        advisor: (days: number) => `Due for ${days} days. Upload the receipt so the application can move on.`,
        staff: (days: number) => `Due for ${days} days. Waiting on the Advisor's receipt.`,
      },
      dialog: {
        title: "Upload the application fee receipt",
        description: (amount: string) => `${amount}, paid by the student to the Institution.`,
        fileLabel: "Receipt",
        fileHelp: "The bank slip or the Institution's receipt.",
        amountHelp: "As shown on the receipt.",
        referenceHelp: "The reference on the receipt or bank slip.",
        submitting: "Uploading…",
        errors: { file: "Add the receipt", paidAt: "Enter the date paid", paidAtFuture: "The date paid can't be in the future", reference: "Enter the payment reference" },
        success: "Receipt uploaded. Unibexs will check it.",
        failed: "The receipt couldn't be uploaded. Try again.",
      },
      drawer: {
        title: "Review the application fee receipt",
        fee: "Fee",
        mismatch: (paid: string, expected: string) => `Amount paid ${paid} doesn't match the fee ${expected}.`,
        approve: "Approve receipt",
        reject: "Reject receipt",
        reasonLabel: "Reason for rejecting",
        reasonHelp: "The Advisor sees this and uploads a new receipt.",
        reasonError: "Enter the reason for rejecting the receipt",
        confirmReject: "Reject and ask for a new receipt",
        cancel: "Cancel",
        approved: "Receipt approved. The application fee is paid.",
        rejected: "Receipt rejected. The Advisor will upload a new one.",
        failed: "The review couldn't be saved. Try again.",
        noPreview: "No preview for this file.",
      },
      filter: { label: "Application fee", all: "All application fees", to_pay: "To pay", receipt_under_review: "Under review", receipt_rejected: "Rejected", paid: "Paid" },
      homeRow: { advisor: "Upload the application fee receipt", advisorRejected: "Upload a new application fee receipt", staff: "Review the application fee receipt" },
    },
  },
  ar: {
    title: "رسوم التقديم",
    rules: "يدفعها الطالب إلى المؤسسة مباشرةً. تُطبَّق على الطلاب الدوليين.",
    charges: "تفرض رسوم تقديم",
    amount: "المبلغ",
    currency: "العملة",
    dueLabel: "موعد الاستحقاق",
    due: { before_submission: "قبل الإرسال", after_offer: "بعد العرض" },
    beforeSubmissionHelper: "لا يمكن إرسال الطلب إلى المؤسسة قبل دفع الرسوم.",
    refundable: "قابلة للاسترداد",
    nonRefundable: "غير قابلة للاسترداد",
    none: "لا توجد رسوم تقديم",
    anyFee: "كل رسوم التقديم",
    amountErrors: {
      required: "أدخل مبلغ الرسوم",
      invalid: "أدخل مبلغ الرسوم كرقم",
      positive: "أدخل مبلغًا أكبر من 0",
      decimals: "استخدم منزلتين عشريتين كحد أقصى",
    },
    currencyError: "اختر العملة",
    refundLabel: "الاسترداد",
    paymentLabel: "الدفع",
    afterOfferHelper: "تُدفع بعد أن تقدّم المؤسسة عرضًا.",
    noneDetail: "لا تفرض هذه المؤسسة رسوم تقديم.",
    sectionDescription: "ما يدفعه الطالب للمؤسسة لتقديم الطلب.",
    apply: {
      title: { before_submission: (amount: string) => `رسوم التقديم: ${amount}، قبل الإرسال`, after_offer: (amount: string) => `رسوم التقديم: ${amount}، بعد العرض` },
      body: {
        before_submission: (university: string) =>
          `تفرض ${university} رسوم تقديم على الطلاب الدوليين. أرسل الطلب، ثم يدفع الطالب للمؤسسة وترفع الإيصال على الطلب. لا ترسل Unibexs الطلب إلى المؤسسة إلا بعد دفع الرسوم.`,
        after_offer: (university: string) =>
          `تفرض ${university} رسوم تقديم على الطلاب الدوليين بعد تقديم العرض. لا شيء للدفع الآن: سترفع الإيصال بعد العرض.`,
      },
      local: (university: string) => `لا توجد رسوم تقديم: تفرضها ${university} على الطلاب الدوليين فقط، وهذا الطالب محلي.`,
      nationalityPending: "تُطبَّق على الطلاب الدوليين. اختر جنسية الطالب للتأكيد.",
      row: "رسوم التقديم",
      submittedWithFee: "تم إرسال الطلب. ارفع إيصال رسوم التقديم بعد ذلك.",
    },
    flow: {
      tags: {
        advisor: { to_pay: "رسوم تقديم مستحقة الدفع", receipt_under_review: "الإيصال قيد المراجعة", receipt_rejected: "تم رفض الإيصال", paid: "تم دفع رسوم التقديم", upcoming: "تُستحق بعد العرض" },
        staff: { to_pay: "بانتظار المستشار", receipt_under_review: "إيصال رسوم للمراجعة", receipt_rejected: "تم رفض الإيصال", paid: "تم دفع رسوم التقديم", upcoming: "تُستحق بعد العرض" },
      },
      stageRequirement: { 1: "مطلوبة قبل انتقال الطلب إلى مرحلة الجامعة والعرض.", 2: "مطلوبة قبل انتقال الطلب إلى مرحلة التأشيرة." },
      body: {
        advisor: {
          to_pay: "يدفع الطالب للمؤسسة، ثم ترفع الإيصال هنا. تتحقق Unibexs منه.",
          receipt_under_review: "تتحقق Unibexs من الإيصال.",
          receipt_rejected: "ارفع إيصالًا جديدًا لتتحقق منه Unibexs مرة أخرى.",
          paid: "وافقت Unibexs على الإيصال.",
          upcoming: "تُستحق عندما تُصدر المؤسسة العرض.",
        },
        staff: {
          to_pay: "بانتظار أن يرفع المستشار الإيصال.",
          receipt_under_review: "رفع المستشار إيصالًا. طابقه مع الرسوم.",
          receipt_rejected: "بانتظار أن يرفع المستشار إيصالًا جديدًا.",
          paid: "تمت الموافقة على الإيصال.",
          upcoming: "تُستحق عندما تُصدر المؤسسة العرض.",
        },
      },
      rejectedTitle: "سبب رفض الإيصال",
      receipt: "الإيصال",
      amountPaid: "المبلغ المدفوع",
      paidAt: "تاريخ الدفع",
      reference: "مرجع الدفع",
      uploaded: "تاريخ الرفع",
      approvedOn: "تاريخ الموافقة",
      upload: "رفع الإيصال",
      uploadNew: "رفع إيصال جديد",
      review: "مراجعة الإيصال",
      viewReceipt: "عرض الإيصال",
      nextStep: { advisor: "ارفع إيصال رسوم التقديم.", staff: "راجع إيصال رسوم التقديم." },
      alertTitle: "لم تُدفع رسوم التقديم",
      alertBody: {
        advisor: (days: number) => `مستحقة منذ ${days} يومًا. ارفع الإيصال لينتقل الطلب.`,
        staff: (days: number) => `مستحقة منذ ${days} يومًا. بانتظار إيصال المستشار.`,
      },
      dialog: {
        title: "رفع إيصال رسوم التقديم",
        description: (amount: string) => `${amount}، يدفعها الطالب إلى المؤسسة.`,
        fileLabel: "الإيصال",
        fileHelp: "إيصال البنك أو إيصال المؤسسة.",
        amountHelp: "كما هو في الإيصال.",
        referenceHelp: "المرجع المذكور في الإيصال أو إيصال البنك.",
        submitting: "جارٍ الرفع…",
        errors: { file: "أضف الإيصال", paidAt: "أدخل تاريخ الدفع", paidAtFuture: "لا يمكن أن يكون تاريخ الدفع في المستقبل", reference: "أدخل مرجع الدفع" },
        success: "تم رفع الإيصال. ستتحقق منه Unibexs.",
        failed: "تعذّر رفع الإيصال. حاول مرة أخرى.",
      },
      drawer: {
        title: "مراجعة إيصال رسوم التقديم",
        fee: "الرسوم",
        mismatch: (paid: string, expected: string) => `المبلغ المدفوع ${paid} لا يطابق الرسوم ${expected}.`,
        approve: "قبول الإيصال",
        reject: "رفض الإيصال",
        reasonLabel: "سبب الرفض",
        reasonHelp: "يرى المستشار هذا السبب ويرفع إيصالًا جديدًا.",
        reasonError: "أدخل سبب رفض الإيصال",
        confirmReject: "الرفض وطلب إيصال جديد",
        cancel: "إلغاء",
        approved: "تم قبول الإيصال. تم دفع رسوم التقديم.",
        rejected: "تم رفض الإيصال. سيرفع المستشار إيصالًا جديدًا.",
        failed: "تعذّر حفظ المراجعة. حاول مرة أخرى.",
        noPreview: "لا تتوفر معاينة لهذا الملف.",
      },
      filter: { label: "رسوم التقديم", all: "كل رسوم التقديم", to_pay: "مستحقة الدفع", receipt_under_review: "قيد المراجعة", receipt_rejected: "مرفوضة", paid: "مدفوعة" },
      homeRow: { advisor: "ارفع إيصال رسوم التقديم", advisorRejected: "ارفع إيصالًا جديدًا لرسوم التقديم", staff: "راجع إيصال رسوم التقديم" },
    },
  },
};

export type FeeStrings = (typeof FEE_STRINGS)["en"];

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  return () => observer.disconnect();
};
const pageLocale = (): keyof typeof FEE_STRINGS => (document.documentElement.lang.startsWith("ar") ? "ar" : "en");

/** The strings in the page's language (<html lang>); English on the server. */
export function useFeeStrings(): FeeStrings {
  return FEE_STRINGS[useSyncExternalStore(subscribe, pageLocale, () => "en" as const)];
}
