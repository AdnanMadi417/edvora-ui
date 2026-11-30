/** Currencies an Institution can charge its application fee in, in display order. */
export const FEE_CURRENCIES = ["MYR", "USD", "GBP", "AUD", "EUR"] as const;

export type FeeCurrency = (typeof FEE_CURRENCIES)[number];

export const DEFAULT_FEE_CURRENCY: FeeCurrency = "MYR";
