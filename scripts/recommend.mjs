#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SKILL_ROOT = path.join(ROOT, "skills/super-ceo");
const CATALOG_PATH = path.join(SKILL_ROOT, "companions/recommender/catalog.json");

function normalize(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9:\s/-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseArgs(argv) {
  const opts = {
    query: "",
    role: "auto",
    market: "auto",
    playbook: "",
    json: false,
    list: false,
    selfTest: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--query" || a === "-q") opts.query = argv[++i] || "";
    else if (a === "--role" || a === "-r") opts.role = (argv[++i] || "auto").toLowerCase();
    else if (a === "--market" || a === "-m") opts.market = (argv[++i] || "auto").toLowerCase();
    else if (a === "--playbook" || a === "-p") opts.playbook = argv[++i] || "";
    else if (a === "--json") opts.json = true;
    else if (a === "--list") opts.list = true;
    else if (a === "--self-test") opts.selfTest = true;
    else if (a === "--help" || a === "-h") opts.help = true;
    else if (!a.startsWith("-") && !opts.query) opts.query = a;
  }
  return opts;
}

function inferMarket(rawQuery, queryNorm, explicitMarket) {
  if (explicitMarket && explicitMarket !== "auto") return explicitMarket;
  if (/\b(viet nam|vn|zalo|shopee|tiktok shop|vnd|tmdt|koc)\b/.test(queryNorm)) return "vn";
  if (/[\u00C0-\u1EF9]/.test(String(rawQuery || ""))) return "vn";
  return "global";
}

function inferRole(queryNorm, explicitRole) {
  if (explicitRole && explicitRole !== "auto") return explicitRole;
  if (/\b(cfo|tai chinh|ltv|cac|runway|cashflow|p&l|goi von|fundraising|pitch deck)\b/.test(queryNorm)) return "cfo";
  if (/\b(seo|geo|aeo|schema|blog|topic cluster|backlink)\b/.test(queryNorm)) return "seo";
  if (/\b(social|tiktok|threads|reels|hook|caption|carousel|outlier|lich dang bai)\b/.test(queryNorm)) return "social";
  if (/\b(sales|b2b|cold email|outreach|meddic|bant|chot sale|objection|crm)\b/.test(queryNorm)) return "cro";
  if (/\b(marketing|ads|quang cao|cro|funnel|copywriting|gtm)\b/.test(queryNorm)) return "cmo";
  if (/\b(okr|kpi|hiring|tuyen dung|sop|uy quyen|hoi dong quan tri|boardroom)\b/.test(queryNorm)) return "ceo";
  return "auto";
}

function scoreArchetype(arch, queryNorm, role) {
  let score = 0;
  const matchedKeywords = [];

  for (const kw of arch.keywords || []) {
    const kwNorm = normalize(kw);
    if (!kwNorm) continue;
    const escaped = kwNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const wholeWordRe = new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`);
    if (wholeWordRe.test(queryNorm)) {
      const weight = kwNorm.includes(" ") ? 7 : 4;
      score += weight;
      matchedKeywords.push(kw);
    } else if (kwNorm.length >= 4 && queryNorm.includes(kwNorm)) {
      score += 2;
      matchedKeywords.push(kw);
    }
  }

  if (role !== "auto" && (arch.roles || []).includes(role)) {
    score += 3;
  }

  return { score, matchedKeywords };
}

export function recommend(catalog, opts = {}) {
  const queryNorm = normalize(opts.query);
  const market = inferMarket(opts.query, queryNorm, opts.market);
  const role = inferRole(queryNorm, opts.role);

  let chosen = null;
  let scoreInfo = { score: 0, matchedKeywords: [] };

  if (opts.playbook) {
    if (!catalog.playbooks[opts.playbook]) {
      throw new Error(`Unknown playbook "${opts.playbook}". Run with --list to see valid IDs.`);
    }
    const matching = catalog.archetypes.filter((a) => a.primaryPlaybook === opts.playbook);
    if (matching.length > 0) {
      const ranked = matching
        .map((arch) => ({ arch, ...scoreArchetype(arch, queryNorm, role) }))
        .sort((a, b) => b.score - a.score);
      chosen = ranked[0].arch;
      scoreInfo = { score: Math.max(ranked[0].score, 50), matchedKeywords: ranked[0].matchedKeywords };
    }
  }

  if (!chosen) {
    const ranked = catalog.archetypes
      .map((arch) => ({ arch, ...scoreArchetype(arch, queryNorm, role) }))
      .sort((a, b) => b.score - a.score);

    chosen = ranked[0].arch;
    scoreInfo = { score: ranked[0].score, matchedKeywords: ranked[0].matchedKeywords };

    if (scoreInfo.score <= 2 && !queryNorm) {
      chosen = catalog.archetypes.find((a) => a.id === "ceo-boardroom-decision") || chosen;
    }
  }

  const playbookId = opts.playbook || chosen.primaryPlaybook;
  const playbook = catalog.playbooks[playbookId];

  const extraCompanions = [];
  if (market === "vn") {
    extraCompanions.push("companions/vn-market-playbook/SKILL.md");
  }
  if ((chosen.sibHubs || []).length > 0) {
    extraCompanions.push("companions/super-suite-orchestration/SKILL.md");
  }

  const readFirst = [...new Set(["overrides/preferences.md", playbook.file, ...(chosen.templateRefs || []), ...extraCompanions])];

  return {
    query: opts.query || "",
    market,
    role,
    archetype: {
      id: chosen.id,
      title: chosen.title,
      confidenceScore: scoreInfo.score,
      matchedKeywords: scoreInfo.matchedKeywords,
    },
    primaryPlaybook: {
      id: playbookId,
      ...playbook,
    },
    readFirst,
    engineRefs: chosen.engineRefs,
    sibHubs: chosen.sibHubs || [],
    executionSteps: chosen.executionSteps || [],
    rules: chosen.rules || [],
  };
}

function printHuman(res) {
  console.log("=== super-ceo Executive Recommendation ===");
  if (res.query) console.log(`Query:       ${res.query}`);
  console.log(`Market/Role: market=${res.market} · role=${res.role}`);
  console.log(`Archetype:   ${res.archetype.title} (${res.archetype.id})`);
  if (res.archetype.matchedKeywords.length > 0) {
    console.log(`Matched:     ${res.archetype.matchedKeywords.join(", ")}`);
  }
  console.log(`Playbook:    ${res.primaryPlaybook.name} -> ${res.primaryPlaybook.file}`);
  console.log(`Focus:       ${res.primaryPlaybook.summary}`);
  if (res.sibHubs.length > 0) {
    console.log(`Chain Hubs:  ${res.sibHubs.join(", ")}`);
  }
  console.log("");
  console.log("Read Only These Files (Progressive Disclosure):");
  for (const f of res.readFirst) console.log(`  - ${f}`);
  for (const f of res.engineRefs) console.log(`  - ${f}`);
  if (res.executionSteps.length > 0) {
    console.log("");
    console.log("Execution Blueprint:");
    for (const s of res.executionSteps) console.log(`  1. ${s}`);
  }
  console.log("");
  console.log("Executive Rules:");
  for (const r of res.rules) console.log(`  * ${r}`);
}

function runSelfTest(catalog) {
  const errors = [];
  for (const [id, p] of Object.entries(catalog.playbooks)) {
    const fp = path.join(SKILL_ROOT, p.file);
    if (!fs.existsSync(fp)) errors.push(`Missing playbook file for "${id}": ${p.file}`);
  }
  for (const a of catalog.archetypes) {
    for (const ref of [...(a.templateRefs || []), ...(a.engineRefs || [])]) {
      if (!fs.existsSync(path.join(SKILL_ROOT, ref))) {
        errors.push(`Archetype "${a.id}" references missing file: ${ref}`);
      }
    }
  }

  const probes = [
    { query: "họp hội đồng quản trị phản biện kế hoạch mở rộng quyết định khó", expect: "ceo-boardroom-decision" },
    { query: "thiết lập OKR quý và KPI phòng ban giao ban hàng tuần", expect: "okr-kpi-management-os" },
    { query: "quy trình tuyển dụng scorecard ủy quyền nhân sự và SOP", expect: "hr-hiring-org-sop" },
    { query: "kiểm chứng ý tưởng khởi nghiệp mới và thiết kế Grand Slam Offer", expect: "business-idea-validation" },
    { query: "định giá gói dịch vụ và tính biên lợi nhuận các tier pricing", expect: "pricing-packaging-strategy" },
    { query: "tính LTV CAC dòng tiền 18 tháng runway cho CFO", expect: "cfo-finance-unit-economics" },
    { query: "chuẩn bị pitch deck gọi vốn Seed từ nhà đầu tư VC", expect: "vc-fundraising-pitch" },
    { query: "nghiên cứu đối thủ cạnh tranh và làm battlecard sales", expect: "competitor-market-intel" },
    { query: "lập kế hoạch go to market ra mắt sản phẩm kéo 50 khách hàng đầu tiên", expect: "gtm-product-launch" },
    { query: "tối ưu onboarding giữ chân người dùng giảm churn sản phẩm", expect: "product-strategy-roadmap" },
    { query: "xây quy trình B2B cold email outbound tìm khách hàng CRM", expect: "b2b-sales-outbound-crm" },
    { query: "kịch bản discovery call MEDDIC xử lý từ chối đắt và viết proposal", expect: "sales-discovery-closing" },
    { query: "audit phễu chuyển đổi CRO và làm A/B test landing page", expect: "growth-funnel-cro-audit" },
    { query: "chạy quảng cáo facebook ads và tiktok ads tối ưu ROAS", expect: "paid-ads-performance" },
    { query: "audit technical SEO và tối ưu AI search GEO schema cho website", expect: "seo-technical-geo-aeo" },
    { query: "xây lịch đăng bài social 30 ngày các kênh mạng xã hội", expect: "social-media-strategy-calendar" },
    { query: "viết hook viral carousel caption cho Threads và TikTok", expect: "viral-hooks-captions-threads" },
    { query: "soi bài outlier và comment mining đối thủ trên tiktok", expect: "social-intelligence-outliers" },
    { query: "triển khai bán hàng tiktok shop shopee và zalo oa seeding KOC", expect: "vn-sme-ecommerce-social" },
    { query: "xây thương hiệu cá nhân founder và phát triển kênh youtube", expect: "founder-personal-brand-youtube" },
    { query: "tối ưu ASO App Store cho app macOS và tăng tỷ lệ trả phí paywall", expect: "aso-app-store-growth" },
    { query: "xây dựng chương trình affiliate tiếp thị liên kết hoa hồng cho CTV", expect: "affiliate-partner-growth" },
    { query: "tối ưu trang chi tiết sản phẩm ecommerce visual copy ảnh mô tả", expect: "ecom-detail-page-visual-copy" },
    { query: "phát triển kênh youtube tăng CTR thumbnail và giữ chân người xem", expect: "youtube-channel-growth" },
    { query: "xây tập khách hàng TAM và waterfall enrichment signal gtm engineering", expect: "gtm-engineering-enrichment" },
    { query: "chiến thuật growth du kích chi phí thấp và vận hành agency retainer", expect: "guerrilla-growth-agency-ops" },
  ];

  for (const p of probes) {
    const out = recommend(catalog, p);
    if (out.archetype.id !== p.expect) {
      errors.push(`Probe "${p.query}" expected "${p.expect}", got "${out.archetype.id}"`);
    }
  }

  if (errors.length > 0) {
    console.error("Recommender self-test failed:");
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(
    `Recommender self-test passed: ${Object.keys(catalog.playbooks).length} playbooks, ${catalog.archetypes.length} archetypes, and ${probes.length} probe queries verified.`
  );
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isEntry) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(
      "Usage: super-ceo-recommend [--query \"...\"] [--role ceo|cfo|cmo|cro|coo|cpo|social|seo|founder|auto] [--market vn|global|auto] [--playbook <id>] [--json] [--list] [--self-test]"
    );
    process.exit(0);
  }

  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, "utf8"));

  if (opts.selfTest) {
    runSelfTest(catalog);
  } else if (opts.list) {
    console.log(`=== Executive & Growth Playbooks (${Object.keys(catalog.playbooks).length}) ===`);
    for (const [id, p] of Object.entries(catalog.playbooks)) {
      console.log(`  - ${id.padEnd(32)} ${p.name} [${p.ownerRole}]`);
    }
    console.log(`\n=== Business, Marketing & Social Archetypes (${catalog.archetypes.length}) ===`);
    for (const a of catalog.archetypes) {
      console.log(`  - ${a.id.padEnd(32)} -> ${a.primaryPlaybook} [${a.roles.join(", ")}]`);
    }
  } else {
    const res = recommend(catalog, opts);
    if (opts.json) console.log(JSON.stringify(res, null, 2));
    else printHuman(res);
  }
}
