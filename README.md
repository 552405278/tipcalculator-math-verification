# TipCalculator.tools — Calculation Specification & Accuracy Verification

Public mathematical specification, rounding rules, and independently reproducible benchmark test cases for **[TipCalculator.tools](https://tipcalculator.tools/)**.

- **Maintainer:** Robin (Independent Software Developer, Creator of TipCalculator.tools)
- **Live Calculators:** [https://tipcalculator.tools/](https://tipcalculator.tools/)
- **Methodology Page:** [https://tipcalculator.tools/methodology/](https://tipcalculator.tools/methodology/)
- **Scope Note:** This repository contains only the standalone calculation specification and public benchmark verification suite. The website application codebase remains private.

---

## 1. Core Arithmetic Rules

1. **Integer Minor-Unit Representation:** All monetary values are converted to integer minor units (cents for 2-decimal currencies such as USD/EUR/BRL; whole units for 0-decimal currencies such as JPY/KRW/TWD) before multiplication or division to prevent floating-point drift.
2. **Pre-Tax vs. After-Tax Tip Basis:**
   - Pre-tax tip: `round((subtotalCents + discountCents) * tipRatePercent / 100)`
   - After-tax tip: `round((subtotalCents + discountCents + taxCents) * tipRatePercent / 100)`
3. **Direct Tax Amount vs. Tax Percentage:** Users may enter sales tax either as a percentage (`round(subtotalCents * taxRatePercent / 100)`) or as the exact dollar/currency amount printed on the receipt.
4. **Pre-Discount / Coupon Tip Base:** Optional coupon/discount amounts are added back **only** to the tip base so the tip reflects pre-discount service value without increasing the payable bill total (`total = subtotal + tax + serviceCharge + tip`).
5. **Mandatory Service Charge Separation:** Service charges and automatic gratuities are kept in a dedicated field separate from voluntary tips. Tax is calculated on the subtotal; service charges are added separately (receipts in jurisdictions that tax mandatory service charges should enter the receipt's exact total tax amount using the direct tax amount mode).
6. **Exact Cent Reconciliation (Largest-Remainder Method):** When splitting a total or allocating shared dishes, tax, fees, and tips across participants (1–100 people), fractional remainders are distributed 1 minor unit at a time by largest fractional remainder (ties broken deterministically by participant order) so individual shares **always** sum back to the exact grand total.

---

## 2. Verified Benchmark Test Cases

| Case | Inputs | Expected Output |
| :--- | :--- | :--- |
| **Pre-tax tip** | $100.00 subtotal, 8% tax ($8.00), 20% pre-tax tip | $20.00 tip · $128.00 total |
| **After-tax tip** | $100.00 subtotal, 8% tax ($8.00), 20% after-tax tip | $21.60 tip · $129.60 total |
| **Service charge separation** | $100.00 subtotal, $5.00 mandatory service charge, 20% tip, $0 tax | $20.00 tip · $125.00 total |
| **Three-person equal split** | $100.00 total ÷ 3 people | $33.34, $33.33, $33.33 (sum = $100.00) |
| **Coupon / pre-discount tip** | $80.00 payable subtotal, $20.00 discount, $6.60 direct receipt tax, 20% pre-tax tip | $20.00 tip · $106.60 total |
| **Zero-decimal currency (JPY)** | ¥5,000 bill, 10% tip, split 3 ways | ¥500 tip · ¥5,500 total · ¥1,834, ¥1,833, ¥1,833 |
| **Uneven itemized split ($145.80)** | Personal: $24, $52, $19 · Shared appetizer: $15 (all 3) · 8% tax ($8.80) · 20% pre-tax tip ($22.00) · $5.00 service charge (proportional) | Person 1: $38.44 · Person 2: $75.55 · Person 3: $31.81 (sum = $145.80) |

### Detailed $145.80 Uneven Split Reconciliation

| Participant | Personal | Shared ($15 ÷ 3) | Item Subtotal | Tax ($8.80) | Service ($5.00) | Tip ($22.00) | Exact Share |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Person 1** | $24.00 | $5.00 | $29.00 | $2.32 | $1.32 | $5.80 | **$38.44** |
| **Person 2** | $52.00 | $5.00 | $57.00 | $4.56 | $2.59 | $11.40 | **$75.55** |
| **Person 3** | $19.00 | $5.00 | $24.00 | $1.92 | $1.09 | $4.80 | **$31.81** |
| **Total** | **$95.00** | **$15.00** | **$110.00** | **$8.80** | **$5.00** | **$22.00** | **$145.80** |

---

## 3. Run the Independent Verification Suite

Requires Node.js 18+ (zero external dependencies):

```bash
node verify-cases.mjs
```

---

## 4. Supported Locales & Currency Precision

| Locale | Language | Currency | Decimal Places | Default Tip |
| :--- | :--- | :--- | :---: | :---: |
| `en` | English (en-US) | USD ($) | 2 | 20% |
| `ja` | Japanese (ja-JP) | JPY (¥) | 0 | 0% |
| `es` | Spanish (es-ES) | EUR (€) | 2 | 10% |
| `fr` | French (fr-FR) | EUR (€) | 2 | 5% |
| `de` | German (de-DE) | EUR (€) | 2 | 10% |
| `pt-br` | Portuguese (pt-BR) | BRL (R$) | 2 | 10% |
| `ko` | Korean (ko-KR) | KRW (₩) | 0 | 0% |
| `zh-tw` | Traditional Chinese (zh-TW) | TWD (NT$) | 0 | 0% |
