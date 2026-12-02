# super-ceo

**All-in-One AI Executive Operating System (`25 Engines · 10 Playbooks · 28 Archetypes · 6 Executive Templates · Persistent Context · Financial/Funnel Calculator · 1-Click Sprint Generator`).**

`super-ceo` unifies **CEO Governance**, **Validation & Pricing**, **CFO Finance & Fundraising**, **GTM & ASO App Growth**, **B2B Sales & GTM Engineering**, **Growth Ads, CRO & Ecom Visual Copy**, **SEO / AI Search (GEO/AEO) / Blog**, **Social Media & YouTube**, and **Agency / Affiliate / Vietnam Market Execution**, while chaining directly into sibling `super-*` hubs (`super-crawl`, `super-office`, `super-visual`, `super-ui`, `super-video`, `super-edit`).

## Quick Install

```bash
git clone https://github.com/DrStrangeVN/super-ceo.git ~/Projects/super-ceo
cd ~/Projects/super-ceo
bash scripts/install.sh
```

## 7 Executive CLI Commands (`~/.local/bin`)

- **`super-ceo-context`** — save & recall persistent company memory (`slug`, `icp`, `offer`, `pricing`, `channels`, `competitors`, `targetRev`, `OKRs`).
- **`super-ceo-calc`** — exact math for `unit-econ` (LTV:CAC & Payback), `funnel-reverse` (Target Rev → Deals → SQLs → Leads → Clicks → Ad Budget), `runway` (18m Base/Downside/Upside), and `pricing-sim`.
- **`super-ceo-sprint`** — generates a complete 5-file execution packet (`00-EXEC-BRIEF.md`, runnable `01-RESEARCH-COMMANDS.sh` via `super-crawl`, `02-KPI-MODEL.json`, `03-30DAY-EXECUTION-BOARD.md`, `04-BOARDROOM-PREMORTEM.md`).
- **`super-ceo-recommend`** — matches Vietnamese/English asks to 1 of **10 Playbooks**, **28 Archetypes**, and exact upstream engine skills.
- **`super-ceo-doctor`** · **`super-ceo-sync`** · **`super-ceo-update`**

## Quick Examples

```bash
# Save company profile once
super-ceo-context init my-brand --name "My Brand" --model saas --market vn --currency VND --icp "SME Owners VN" --price "499k/month"

# Calculate reverse funnel from revenue goal
super-ceo-calc funnel-reverse --target-rev 300000000 --aov 1500000 --close-rate 0.25 --sql-rate 0.4 --cvr 0.05 --ctr 0.02 --cpm 80000 --currency VND

# Generate a ready-to-run 30-day sprint workspace
super-ceo-sprint --template vn-ecom --name "Launch Campaign Q1" --niche "skincare nam" --target-rev 500000000 --aov 450000

# Route any question deterministically
super-ceo-recommend --query "tối ưu ASO App Store cho app macOS và tăng tỷ lệ trả phí"
```
