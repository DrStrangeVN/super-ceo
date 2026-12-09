---
name: super-ceo
description: Unified Executive, Business Strategy, OKR/KPI Management, Finance/CFO, Fundraising, B2B Sales, Growth Marketing, CRO, SEO/GEO, ASO App Growth, Affiliate/Agency, and Multi-Channel Social Media OS Hub (with persistent Company Context, Financial Calc, Sprint Generator, Vietnam Market Playbook, and cross-hub orchestration).
---

# super-ceo

One executive & growth command center covering **CEO Governance**, **Validation & Pricing**, **CFO Unit Economics & Fundraising**, **GTM, ASO & Product**, **B2B Sales & GTM Engineering**, **Growth Ads, CRO & Visual Copy**, **SEO / GEO / Blog**, **Social Media & YouTube**, and **Agency / Affiliate / Vietnam Market Execution**. Never load all 25 engines at once, never edit `engines/`, and always enforce `overrides/preferences.md`.

`<super-ceo-dir>` is the directory containing this `SKILL.md`. Resolve all relative paths from `<super-ceo-dir>`.

## Rule 0 — Context First, Deterministic Routing & Real Math

1. Read `overrides/preferences.md` first (decision-first, numbers-first, `[VERIFIED]` / `[LIKELY]` / `[ASSUMPTION]` tagging, ready-to-ship deliverables).
2. Load active company memory if configured (`super-ceo-context show`), then run deterministic routing:
   ```bash
   super-ceo-recommend --query "<ask>" --role <ceo|cfo|cmo|cro|coo|cpo|social|seo|founder|auto> --market <vn|global|auto>
   ```
3. Compute real funnel/unit-econ/runway numbers (`super-ceo-calc`) or scaffold an instant execution sprint (`super-ceo-sprint`), and pull live competitor/social proof via **`super-crawl`** before writing strategy.
4. Read **only** the selected playbook (`companions/ceo-os-playbooks/*.md`), needed template (`companions/executive-templates/*.md`), and 2–3 exact engine files returned.

## Quick Executive & Growth Matrix

| Domain / Goal | Playbook / Companion | Key Engines | Primary Output |
|---|---|---|---|
| **Boardroom, Hard Calls & Pre-Mortem** | `c-suite-boardroom/SKILL.md` | `autodecision` · `founder-board` · `alireza-c-suite` | 5-seat C-suite debate + GO/PIVOT verdict |
| **OKRs, KPIs, Hiring & Weekly L10** | `ceo-management-okr-sop.md` · `executive-templates/` | `alireza-c-suite` · `ceo-operating-os` | OKR cascade, L10 scorecard, role scorecards |
| **Validate Idea, ICP, Offer & Pricing** | `business-validation-offer.md` | `founder-board` · `founder-gtm` · `alireza/commercial` | Grand Slam Offer, 3-tier margin-safe pricing |
| **CFO Unit Econ, Runway & VC Pitch** | `cfo-unit-economics-fundraising.md` · `kpi-metrics-bible` | `alireza/cfo-advisor` · `vc-fundraising` · `super-ceo-calc` | LTV:CAC, 18m runway gates, 10–12 slide narrative |
| **GTM, Positioning & Product** | `gtm-product-launch.md` | `gtm-cofounder` · `founder-gtm` · `product-manager-pro` | 90-day GTM, battlecards, activation/retention |
| **ASO App Store & Paywall Growth** | `aso-app-mobile-growth.md` | `aso-app-growth` · `marketingskills/paywalls` | iOS/macOS keyword rank, screenshot & paywall lift |
| **B2B Sales, Outbound & GTM Eng** | `b2b-sales-revenue-ops.md` | `ai-sales-team` · `gtm-engineering` · `alireza/deal-desk` | TAM signal enrichment, outbound, BANT/MEDDIC |
| **Growth Ads, CRO & Ecom Visual Copy** | `growth-marketing-funnel.md` | `marketingskills` · `ai-marketing-suite` · `ecom-visual-copy` | Funnel fixes, 4 ad angles, PDP layout, email drips |
| **SEO, AI Search (GEO/AEO) & Blog** | `seo-geo-content-machine.md` | `claude-seo` · `claude-blog` · `marketingskills/ai-seo` | Technical fixes, clusters, answer-first schema |
| **Social 30d OS, YouTube & VN Market** | `social-media-engine.md` · `vn-market-playbook` | `social-research` · `social-content-ops` · `youtube-growth` · `vn-business-marketing` | Hooks, 30d calendar, YT CTR, TikTok Shop / Zalo / KOC |
| **Agency Ops, Affiliate & Guerrilla** | `agency-affiliate-community.md` | `agency-ops-hub` · `affiliate-growth` · `guerrilla-growth` · `alpha-biz-research` | Agency pipeline, partner commission, arbitrage loops |

## 8-Lane Routing (`engines/` & `companions/`)

| Lane | Scope & Intent | Primary Entry Files to Read | Notes |
|---|---|---|---|
| **1: CEO Governance & Templates** | Boardroom, OKRs, hiring, SOPs, L10, investor updates | `companions/c-suite-boardroom/SKILL.md` · `companions/executive-templates/INDEX.md` · `engines/alireza-c-suite/INDEX.md` | Force dissenting CFO/CMO/CRO views |
| **2: Validation, Offer & Pricing** | Idea check, ICP, Grand Slam Offer, tier margin simulation | `companions/ceo-os-playbooks/business-validation-offer.md` · `engines/founder-board/INDEX.md` · `engines/alpha-biz-research/SKILL.md` | Smoke-test willingness to pay first |
| **3: CFO Finance & Fundraising** | Unit economics, burn scenarios, cashflow, VC narrative | `companions/ceo-os-playbooks/cfo-unit-economics-fundraising.md` · `companions/kpi-metrics-bible/SKILL.md` · `engines/vc-fundraising/INDEX.md` | Pair with `super-ceo-calc` & `super-office` |
| **4: GTM, Product & ASO App Growth** | Launches, battlecards, retention, App Store/Play ASO & paywalls | `companions/ceo-os-playbooks/gtm-product-launch.md` · `companions/ceo-os-playbooks/aso-app-mobile-growth.md` · `engines/aso-app-growth/INDEX.md` | Max 2 acquisition wedges at launch |
| **5: B2B Sales, Outbound & RevOps** | TAM building, waterfall enrichment, cold outbound, MEDDIC, proposals | `companions/ceo-os-playbooks/b2b-sales-revenue-ops.md` · `engines/ai-sales-team/INDEX.md` · `engines/gtm-engineering/INDEX.md` | Signal-triggered outreach beats spam |
| **6: Growth, Paid Ads & Visual Copy** | Funnel CRO, Meta/TikTok/Google ads, PDP gallery copy, email | `companions/ceo-os-playbooks/growth-marketing-funnel.md` · `engines/marketingskills/INDEX.md` · `engines/ecom-visual-copy/SKILL.md` | Fix CVR/retention before scaling spend |
| **7: SEO, GEO & Editorial Blog** | Technical SEO, ChatGPT/Perplexity GEO, clusters, blogs | `companions/ceo-os-playbooks/seo-geo-content-machine.md` · `engines/claude-seo/INDEX.md` · `engines/claude-blog/INDEX.md` | Prioritize BOFU comparisons + JSON-LD |
| **8: Social, YouTube, Affiliate & VN** | 30d social, outlier spy, YouTube CTR, KOC/Affiliate, Zalo OA/Shopee | `companions/ceo-os-playbooks/social-media-engine.md` · `companions/vn-market-playbook/SKILL.md` · `engines/social-research/INDEX.md` · `engines/youtube-growth/INDEX.md` · `engines/affiliate-growth/INDEX.md` | Pull live competitors via `super-crawl` first |

## Cross-Hub Execution Chains (`super-*`)

Read `companions/super-suite-orchestration/SKILL.md`:
- `super-research` → deep niche discovery, idea stress-testing (Kill Switch), VoC mining, 30-day trend radar & citation-verified proposal dossiers
- `super-crawl` → live outlier posts, comments, competitor sitemaps & ad research
- `super-office` → formula-driven Excel P&L, VN B2B/KOC contracts & Keynote Pitch Decks
- `super-visual` → static ad heroes, PDP banners, App Store screenshots & carousels
- `super-ui` → high-CRO landing pages, lead micro-tools & internal KPI dashboards
- `super-video` / `super-edit` → launch reels, talking-head jumpcuts, Vietnamese `.ass` captions & UGC ads

## Executive CLI Suite (`~/.local/bin`)

- Route playbook & skills: `super-ceo-recommend --query "..."` (`--list` for 10 playbooks & 28 archetypes)
- Persistent brand/company memory: `super-ceo-context init <slug> --name "..."` / `show` / `export-md`
- Deterministic financial & funnel calculator: `super-ceo-calc unit-econ|funnel-reverse|runway|pricing-sim`
- Generate 5-file execution sprint packet: `super-ceo-sprint --template <id> --name "..."`
- Health check / update: `super-ceo-doctor` · `super-ceo-update --sync` · `super-ceo-sync --validate`
