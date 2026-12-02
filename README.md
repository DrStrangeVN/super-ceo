# super-ceo

**All-in-One Executive Command Center (`C-Suite · Business Strategy · OKR/KPI · Finance & Fundraising · B2B Sales · Growth Marketing · SEO/GEO · Social Media OS`).**

One `/super-ceo` skill gives AI coding & strategy agents instant access to **17 curated upstream skill suites** (600+ executive, product, sales, SEO, marketing, social, and Vietnam business skills), **8 executable playbooks**, **22 deterministic business archetypes**, and seamless orchestration with the rest of your `super-*` stack (`super-crawl`, `super-office`, `super-visual`, `super-ui`, `super-video`, `super-edit`).

## Quick Install

```bash
git clone https://github.com/DrStrangeVN/super-ceo.git ~/Projects/super-ceo
cd ~/Projects/super-ceo
bash scripts/install.sh
```

Then ask the deterministic recommender before executing any strategy, marketing campaign, or executive memo:

```bash
super-ceo-recommend --query "xây chiến lược marketing và lịch đăng social 30 ngày tại Việt Nam"
super-ceo-recommend --query "họp hội đồng quản trị phản biện kế hoạch mở rộng và tính LTV CAC"
super-ceo-recommend --list
```

## CLI Wrappers Installed to `~/.local/bin`

- `super-ceo-recommend` — deterministic Vietnamese/English recommender mapping business/marketing/social asks to 1 of 8 playbooks, exact companion(s), 2–3 upstream engine files, and concrete execution steps.
- `super-ceo-doctor` — checks all agent symlinks (`.agents`, `.gemini`, `.claude`, `.codex`), 7 companions, 8 playbooks, 17 synced engines, self-tests, and sibling `super-*` tools.
- `super-ceo-sync` — sparse-syncs all 17 upstream engines and updates `sources.lock.json` + `UPSTREAM-WATCH.md`.
- `super-ceo-update [--sync]` — pulls latest repo and optionally refreshes upstream engines.

## 8-Lane Coverage (17 Engines · 8 Playbooks · 22 Archetypes)

| Lane | Focus | Key Engines & Companions |
|---|---|---|
| **1: CEO Command & Boardroom** | Hard decisions, pre-mortem, C-suite sparring (CEO/CFO/CMO/CRO/COO), weekly/quarterly review | `c-suite-boardroom`, `alireza-c-suite`, `founder-board`, `ceo-operating-os`, `autodecision` |
| **2: Business Validation, Pricing & Offer** | Validate idea, Grand Slam Offer, pricing tiers, competitive intel, MVP scope | `business-validation-offer.md`, `founder-gtm`, `founder-board`, `product-manager-pro` |
| **3: CFO Finance & VC Fundraising** | Unit economics (LTV:CAC, payback), P&L, cashflow runway, investor narrative & pitch deck | `cfo-unit-economics-fundraising.md`, `kpi-metrics-bible`, `vc-fundraising`, `alireza-c-suite` |
| **4: GTM, Positioning & Product** | Go-to-market launch, ICP, battlecards, PRD/roadmap, activation & churn loops | `gtm-product-launch.md`, `gtm-cofounder`, `product-manager-pro`, `founder-gtm` |
| **5: B2B Sales & Revenue Ops** | Prospecting, cold email/LinkedIn/Zalo outreach, BANT/MEDDIC qualification, objections, proposals | `b2b-sales-revenue-ops.md`, `ai-sales-team`, `alireza-c-suite/commercial`, `ceo-operating-os/sales` |
| **6: Growth Marketing, CRO & Copy** | AARRR funnel audit, Meta/TikTok/Google ads, landing CRO, A/B testing, lifecycle email | `growth-marketing-funnel.md`, `marketingskills`, `ai-marketing-suite` |
| **7: SEO, AI Search (GEO/AEO) & Blog** | Technical SEO audit, schema, GEO citations, topic clusters, answer-first content | `seo-geo-content-machine.md`, `claude-seo`, `claude-blog` |
| **8: Social Media & Vietnam Market OS** | 30-day calendar, hooks, outlier teardown (`super-crawl`), Zalo OA, TikTok Shop, KOC, founder brand | `social-media-engine.md`, `social-hook-calendar-kit`, `vn-market-playbook`, `social-research`, `social-content-ops`, `social-ai-team`, `vn-business-marketing` |

## Cross-Hub Orchestration (`super-*` Suite)

- **Market & Competitor Spy →** `super-crawl` (pull real TikTok/FB/X/LinkedIn/Reddit/Threads outliers & comments)
- **Financial Models, Slides & Legal Contracts →** `super-office` (Excel P&L, NĐ30/B2B contracts, Keynote Pitch Deck)
- **Ad Creatives, Carousels & Brand Visuals →** `super-visual`
- **Landing Pages & KPI Dashboards →** `super-ui`
- **Promo Videos, Reels & Talking-Head Post-Production →** `super-video` / `super-edit`
