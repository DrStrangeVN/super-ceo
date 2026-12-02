#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { calcFunnelReverse, calcUnitEcon } from "./calc.mjs";
import { recommend } from "./recommend.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CATALOG_PATH = path.join(ROOT, "skills/super-ceo/companions/recommender/catalog.json");

const TEMPLATES = {
  launch: {
    query: "go to market launch first 50 users positioning pricing",
    title: "90-Day Product Launch & GTM Sprint",
  },
  "social-30d": {
    query: "xay lich dang bai social 30 ngay tiktok threads facebook",
    title: "30-Day Multi-Platform Social Media Sprint",
  },
  "b2b-outbound": {
    query: "b2b cold email outreach prospecting crm meddic closing",
    title: "B2B Outbound Pipeline & Sales Closing Sprint",
  },
  "ads-scale": {
    query: "chay quang cao facebook ads tiktok ads cro landing page roas",
    title: "Paid Ads & Funnel CRO Scale Sprint",
  },
  fundraise: {
    query: "goi von seed pitch deck investor narrative unit economics ltv cac",
    title: "Investor Narrative, Unit Economics & Fundraising Sprint",
  },
  "board-decision": {
    query: "hoi dong quan tri phan bien ke hoach mo rong hard call pre-mortem",
    title: "C-Suite Boardroom & Pre-Mortem Decision Sprint",
  },
  "vn-ecom": {
    query: "ban hang shopee tiktok shop zalo oa seeding koc viet nam",
    title: "Vietnam Ecommerce, TikTok Shop & KOC Growth Sprint",
  },
  "aso-app": {
    query: "aso app store macos ios keyword conversion paywall optimization",
    title: "App Store Optimization & Paywall Conversion Sprint",
  },
};

function parseArgs(argv) {
  const opts = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        opts[key] = next;
        i += 1;
      } else {
        opts[key] = true;
      }
    } else if (a === "-h") {
      opts.help = true;
    } else {
      opts._.push(a);
    }
  }
  return opts;
}

function slugify(s) {
  return String(s || "project")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "project";
}

export function generateSprint(opts = {}) {
  const templateId = opts.template || "launch";
  const tpl = TEMPLATES[templateId];
  if (!tpl) {
    throw new Error(`Unknown template "${templateId}". Valid: ${Object.keys(TEMPLATES).join(", ")}`);
  }

  const projectName = opts.name || "Target Initiative";
  const niche = opts.niche || projectName;
  const market = opts.market || "vn";
  const currency = opts.currency || (market === "vn" ? "VND" : "USD");
  const targetRev = Number(opts["target-rev"] || (currency === "VND" ? 300000000 : 25000));
  const aov = Number(opts.aov || (currency === "VND" ? 1500000 : 199));

  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, "utf8"));
  const rec = recommend(catalog, { query: `${tpl.query} ${niche}`, market });
  const funnel = calcFunnelReverse({
    targetRev,
    aov,
    closeRate: templateId === "b2b-outbound" ? 0.2 : 0.35,
    sqlRate: 0.45,
    cvr: 0.045,
    ctr: 0.02,
    cpm: currency === "VND" ? 75000 : 12,
    currency,
  });
  const unitEcon = calcUnitEcon({
    arpu: aov,
    margin: 0.72,
    churn: templateId === "vn-ecom" ? 0.25 : 0.06,
    cac: Math.max(1, funnel.cac || Math.round(aov * 0.3)),
    currency,
  });

  const outDir = path.resolve(opts.out || path.join(process.cwd(), `super-ceo-sprint-${slugify(projectName)}`));
  fs.mkdirSync(outDir, { recursive: true });

  const brief = [
    `# ${tpl.title} — ${projectName}`,
    "",
    `- **Generated:** ${new Date().toISOString()}`,
    `- **Template / Market:** \`${templateId}\` · \`${market}\` (${currency})`,
    `- **Niche / Focus:** ${niche}`,
    `- **Matched Playbook:** \`${rec.primaryPlaybook.id}\` -> \`${rec.primaryPlaybook.file}\``,
    `- **Matched Archetype:** ${rec.archetype.title} (\`${rec.archetype.id}\`)`,
    `- **Cross-Hub Chain:** ${(rec.sibHubs || []).join(", ") || "super-office"}`,
    "",
    "## Files to Read Before Execution (Progressive Disclosure)",
    ...rec.readFirst.map((f) => `- \`skills/super-ceo/${f}\``),
    ...rec.engineRefs.map((f) => `- \`skills/super-ceo/${f}\``),
    "",
    "## Execution Steps",
    ...rec.executionSteps.map((s, idx) => `${idx + 1}. ${s}`),
    "",
    "## Non-Negotiable Rules",
    ...rec.rules.map((r) => `- ${r}`),
    "",
  ].join("\n");

  const safeNiche = niche.replace(/"/g, "'");
  const researchSh = `#!/usr/bin/env bash
set -euo pipefail

# Live market, competitor & social outlier mining via super-crawl
mkdir -p research

super-crawl search "${safeNiche}" --sources tiktok,x,reddit,hn --limit 10 --format markdown --out research/social-outliers.md || true
super-crawl search "${safeNiche} review OR pricing" --sources web,news --limit 8 --format markdown --out research/competitor-positioning.md || true

echo "Saved research artifacts into ./research/"
`;

  const kpiModel = {
    projectName,
    template: templateId,
    currency,
    funnelReverse: funnel,
    unitEconomicsBaseline: unitEcon,
  };

  const board30 = [
    `# 30-Day Execution Board — ${projectName}`,
    "",
    `- **Target Revenue:** ${targetRev.toLocaleString("en-US")} ${currency} (**${funnel.deals} deals** @ AOV ${aov.toLocaleString("en-US")} ${currency})`,
    `- **Required Leads / Traffic:** ${funnel.leads} leads from ${funnel.clicks.toLocaleString("en-US")} clicks (~${funnel.adBudget.toLocaleString("en-US")} ${currency} paid ceiling, or organic offset)`,
    "",
    "## Week 1 — Intel, Positioning & Offer Lock",
    "- [ ] Run `./01-RESEARCH-COMMANDS.sh` (`super-crawl`) and summarize top 5 buyer pains & competitor gaps.",
    "- [ ] Lock ICP + 3-tier Offer & Pricing (`companions/ceo-os-playbooks/business-validation-offer.md`).",
    "- [ ] Produce landing page / funnel wireframe (`super-ui`) + core static assets (`super-visual`).",
    "",
    "## Week 2 — Funnel Live & First Signal",
    "- [ ] Launch lead magnet / offer page + Zalo OA / email nurture flow.",
    "- [ ] Ship first batch of content / ads (min 4 distinct creative angles) + cut video clips (`super-edit`).",
    "- [ ] Conduct 5 real prospect/customer calls or review first 100 ad clicks.",
    "",
    "## Week 3 — Conversion & Bottleneck Kill",
    "- [ ] Compare real CTR / CVR / CPL vs `02-KPI-MODEL.json` benchmarks.",
    "- [ ] Pause bottom 50% losers; double budget & output on top 1-2 winning hooks/channels.",
    "- [ ] Collect first social proof / testimonials / case metrics.",
    "",
    "## Week 4 — Scale or Pivot Decision",
    "- [ ] Run Weekly L10 / CEO Scorecard (`companions/executive-templates/weekly-l10-ceo-review.md`).",
    "- [ ] Validate Contribution Margin & CAC Payback via `super-ceo-calc unit-econ`.",
    "- [ ] Lock next 30-day OKRs and scale only what passes the Gate.",
    "",
  ].join("\n");

  const boardroom = [
    `# Virtual Boardroom & Pre-Mortem — ${projectName}`,
    "",
    "Complete this 6-lens stress test before committing full budget:",
    "",
    "| Seat | Sharp Question to Answer | Red Flag? |",
    "|---|---|---|",
    `| **CEO** | Does \`${niche}\` build a durable moat over 12 months or create operational distraction? | [ ] |`,
    `| **CFO** | If conversion is 50% worse than \`02-KPI-MODEL.json\`, does cashflow survive 6 months? | [ ] |`,
    "| **CMO** | Which exact 1-2 channels give the lowest blended CAC this quarter? | [ ] |",
    "| **CRO** | What is the #1 objection that stalls checkout / contract signature, and how do we neutralize it upfront? | [ ] |",
    "| **COO** | Where does fulfillment or support crack if volume hits 3x target? | [ ] |",
    "| **Pre-Mortem** | Assume 6 months later this sprint failed completely — name the 3 root causes and test each cheaply in Week 1. | [ ] |",
    "",
  ].join("\n");

  fs.writeFileSync(path.join(outDir, "00-EXEC-BRIEF.md"), brief, "utf8");
  fs.writeFileSync(path.join(outDir, "01-RESEARCH-COMMANDS.sh"), researchSh, "utf8");
  fs.chmodSync(path.join(outDir, "01-RESEARCH-COMMANDS.sh"), 0o755);
  fs.writeFileSync(path.join(outDir, "02-KPI-MODEL.json"), JSON.stringify(kpiModel, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.join(outDir, "03-30DAY-EXECUTION-BOARD.md"), board30, "utf8");
  fs.writeFileSync(path.join(outDir, "04-BOARDROOM-PREMORTEM.md"), boardroom, "utf8");

  return { outDir, templateId, archetype: rec.archetype.id, playbook: rec.primaryPlaybook.id, funnel };
}

function runSelfTest() {
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "super-ceo-sprint-test-"));
  try {
    for (const tpl of ["vn-ecom", "aso-app"]) {
      const dir = path.join(tmpBase, tpl);
      const res = generateSprint({
        template: tpl,
        name: `Test ${tpl}`,
        niche: tpl === "vn-ecom" ? "mỹ phẩm nam TikTok Shop" : "macOS menu bar productivity app",
        market: "vn",
        out: dir,
      });
      for (const f of [
        "00-EXEC-BRIEF.md",
        "01-RESEARCH-COMMANDS.sh",
        "02-KPI-MODEL.json",
        "03-30DAY-EXECUTION-BOARD.md",
        "04-BOARDROOM-PREMORTEM.md",
      ]) {
        if (!fs.existsSync(path.join(res.outDir, f))) {
          throw new Error(`Missing sprint file ${f} for template ${tpl}`);
        }
      }
      execFileSync("bash", ["-n", path.join(res.outDir, "01-RESEARCH-COMMANDS.sh")]);
      const model = JSON.parse(fs.readFileSync(path.join(res.outDir, "02-KPI-MODEL.json"), "utf8"));
      if (!(model.funnelReverse.deals > 0 && model.funnelReverse.adBudget > 0)) {
        throw new Error(`Invalid KPI model for ${tpl}`);
      }
    }
    console.log("sprint self-test passed: generated 5-file execution packets for vn-ecom & aso-app cleanly.");
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isEntry) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts["self-test"]) {
    runSelfTest();
    process.exit(0);
  }
  if (opts.list) {
    console.log("=== Sprint Templates (8) ===");
    for (const [id, info] of Object.entries(TEMPLATES)) {
      console.log(`  - ${id.padEnd(16)} ${info.title}`);
    }
    process.exit(0);
  }
  if (opts.help || (!opts.template && !opts.name)) {
    console.log(
      "Usage: super-ceo-sprint --template <launch|social-30d|b2b-outbound|ads-scale|fundraise|board-decision|vn-ecom|aso-app> --name \"...\" [--niche \"...\"] [--market vn|global] [--currency VND|USD] [--target-rev N] [--aov N] [--out dir] [--list] [--self-test]"
    );
    process.exit(opts.help ? 0 : 1);
  }
  const out = generateSprint(opts);
  console.log(`Created super-ceo sprint workspace at: ${out.outDir}`);
  console.log(`  Archetype: ${out.archetype} | Playbook: ${out.playbook}`);
  console.log(`  Deals needed: ${out.funnel.deals} | Leads needed: ${out.funnel.leads}`);
}
