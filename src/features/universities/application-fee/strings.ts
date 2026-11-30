"use client";

import { useSyncExternalStore } from "react";

/** Every application-fee string, EN and AR. */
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
