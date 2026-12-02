# Playbook: `aso-app-mobile-growth`

**Use when:** Launching or optimizing iOS, macOS, or Android apps on Apple App Store & Google Play (keyword ranking, screenshots, app preview video, paywall conversion, rating loops).

## Operating Sequence
1. **Keyword & Metadata Wedge (`aso-app-growth/skills/aso-audit`):**
   - Put top non-brand intent keywords into **App Name (30 chars)** & **Subtitle (30 chars)** + **Keyword Field (100 chars, no spaces after commas)**.
   - Localize EN + VI metadata cleanly when targeting Vietnam + Global simultaneously.
2. **Store Listing Visual Hierarchy (`app-icon-optimization`, `super-visual`):**
   - First 3 screenshots must sell the outcome in `<2s` (headline `<= 6 words`, real crisp UI, zero clutter).
   - Add concise 15–25s App Preview Video (`super-edit` `screen-demo-studio`).
3. **Onboarding & Paywall Optimization (`ab-test-store-listing`):**
   - Place paywall immediately after the user finishes interactive setup / personalization ("aha moment"), never as an unexplained cold wall on second 1 unless utility is self-evident.
   - Test annual + weekly/monthly + lifetime anchor tiers.
4. **Prompt Timing for 5-Star Ratings:**
   - Trigger `SKStoreReviewController` strictly right after a verified user success action (completed export, saved milestone), never on cold launch.

## Complementary Engines
- `engines/aso-app-growth/INDEX.md` (`aso-audit`, `aso-router`, `apple-search-ads`, `app-launch`, `ab-test-store-listing`)
- Cross-hubs: `super-ui` (app UI & web paywall) · `super-visual` (store screenshots/icons) · `super-edit` (app preview video)
