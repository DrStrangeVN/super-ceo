---
name: kpi-metrics-bible
description: Canonical formulas and healthy benchmark guardrails across SaaS, Ecommerce/D2C, B2B Agency/Services, and Content/Social funnels for CFO, CMO, and CEO reviews.
---

# KPI & Unit Economics Bible (`kpi-metrics-bible`)

## 1. Universal Core Formulas

| Metric | Exact Formula | Healthy Guardrail `[LIKELY]` |
|---|---|---|
| **Gross Margin %** | `(Revenue - COGS - Payment/Infra Variable Costs) / Revenue` | SaaS `>= 75%` · Agency `>= 50%` · Ecom `>= 55%` (post-discount) |
| **Blended CAC** | `Total Sales & Marketing Spend (incl. agency/creative) / New Paid Customers` | Compare both Blended CAC & Paid-only CAC |
| **Contribution LTV** | `(ARPU × Gross Margin %) / Monthly Logo Churn` (or `Avg Order Profit × Repeat Orders in 12m`) | Always compute on **Gross Profit**, never raw revenue |
| **LTV : CAC** | `Contribution LTV / CAC` | `< 2x` Broken · `3x+` Healthy · `5x+` Under-investing in growth |
| **CAC Payback (Months)** | `CAC / (ARPU × Gross Margin %)` | SMB/Ecom `<= 3–6 mo` · B2B Mid-Market `<= 12 mo` |
| **MER (Marketing Efficiency Ratio)** | `Total Revenue / Total Ad Spend` | Ecom scale floor `>= 3.0x` (depends on gross margin) |
| **Rule of 40 (SaaS)** | `YoY Revenue Growth % + Free Cash Flow Margin %` | `>= 40%` strong |

## 2. Funnel Stage Diagnostics (Find Where Growth Leaks)

| Stage | Symptom | Primary Fix Hub |
|---|---|---|
| **Hook / Thumbstop (< 25% 3s view, CTR < 1.2%)** | Weak angle, boring first 1.5s, fuzzy offer | `social-hook-calendar-kit`, `super-visual`, `super-edit` |
| **Click → Lead / Trial (< 2.5% SaaS, < 10% Lead Magnet)** | Confusing headline, slow page, weak trust | `marketingskills/page-cro`, `super-ui` |
| **Lead → Qualified SQL (< 20%)** | Wrong audience / vague ICP / poor qualification | `ai-sales-team/sales-icp`, `sales-qualify` |
| **Proposal → Close (< 20% B2B)** | Weak ROI anchor, slow follow-up, missing champion | `ai-sales-team/sales-objections`, `deal-desk` |
| **D30 Churn > 8% Monthly (SaaS) / Low Repeat (Ecom)** | Slow Time-to-First-Value, broken onboarding | `gtm-cofounder`, `marketingskills/churn-prevention` |
