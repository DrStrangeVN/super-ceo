# Playbook: `b2b-sales-revenue-ops`

**Use when:** Building predictable B2B outbound pipeline, defining Ideal Customer Profile (ICP) & buying committee, running discovery calls (BANT/MEDDIC), overcoming price objections, or writing closing proposals.

## Operating Sequence
1. **ICP & Buying Trigger Selection (`ai-sales-team/sales-icp`, `sales-prospect`):**
   - Segment by firmographic fit + live trigger (recent funding, hiring role, tech stack switch, seasonal peak, regulatory deadline).
2. **Multi-Channel 5-Touch Outbound Cadence (`sales-outreach`, `sales-followup`):**
   - Day 1: Hyper-personalized insight/audit email + LinkedIn/Zalo connection note.
   - Day 3: 60-second Loom/screen teardown showing 1 concrete fix (`super-edit`).
   - Day 6: Relevant local case study / social proof bump.
   - Day 10: Value breakup / direct calendar CTA.
   - *Rule:* Never send fake "just checking in" follow-ups; every touch must carry fresh value.
3. **Discovery & Qualification (`sales-qualify`, `sales-prep`):**
   - Gate deals strictly via **MEDDIC / BANT**: Metrics (quantified cost of problem), Economic Buyer, Decision Criteria & Process, Identified Pain, Champion.
4. **Objection Matrix & Deal Closing (`sales-objections`, `sales-proposal`, `alireza-c-suite/commercial/deal-desk`):**
   - Handle `"too expensive"`, `"no time now"`, `"use internal team"`, `"need boss approval"` by anchoring ROI payback (`< 90 days`), never knee-jerk 30% discounts (trade concessions for annual prepay / case study rights / faster close date).

## Deliverable Structure
- **ICP Scorecard & Account Trigger Signals**
- **3 Cold Email + 2 LinkedIn/Zalo DM Scripts (Ready to Personalize)**
- **Discovery Call Question Script + Top 5 Objection Responses**
- **CRM Stage Gate Definitions (Lead → SQL → Proposal → Closed Won)**

## Complementary Engines
- `engines/ai-sales-team/INDEX.md` (`sales-icp`, `sales-outreach`, `sales-qualify`, `sales-objections`, `sales-proposal`)
- `engines/alireza-c-suite/INDEX.md` (`commercial/deal-desk`, `business-growth/revenue-operations`)
- `engines/ceo-operating-os/INDEX.md` (`sales/*`)
