#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

function getRealHome() {
  if (process.env.REAL_HOME) return process.env.REAL_HOME;
  try {
    return os.userInfo().homedir;
  } catch {
    return os.homedir();
  }
}

function getStoreDir() {
  return process.env.SUPER_CEO_CONFIG_DIR || path.join(getRealHome(), ".config", "super-ceo");
}

function getProfilesDir(storeDir) {
  return path.join(storeDir, "profiles");
}

function getActivePath(storeDir) {
  return path.join(storeDir, "active.json");
}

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

function sanitizeSlug(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function readActiveSlug(storeDir) {
  const p = getActivePath(storeDir);
  if (!fs.existsSync(p)) return "";
  try {
    return JSON.parse(fs.readFileSync(p, "utf8")).active || "";
  } catch {
    return "";
  }
}

function writeActiveSlug(storeDir, slug) {
  fs.mkdirSync(storeDir, { recursive: true });
  fs.writeFileSync(getActivePath(storeDir), JSON.stringify({ active: slug }, null, 2) + "\n", "utf8");
}

function loadProfile(storeDir, slug) {
  const s = slug || readActiveSlug(storeDir);
  if (!s) throw new Error("No active company context set. Run: super-ceo-context init <slug> --name \"...\"");
  const p = path.join(getProfilesDir(storeDir), `${s}.json`);
  if (!fs.existsSync(p)) throw new Error(`Company context "${s}" not found.`);
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function saveProfile(storeDir, profile) {
  const dir = getProfilesDir(storeDir);
  fs.mkdirSync(dir, { recursive: true });
  profile.updatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(dir, `${profile.slug}.json`), JSON.stringify(profile, null, 2) + "\n", "utf8");
}

export function initContext(storeDir, rawSlug, opts = {}) {
  const slug = sanitizeSlug(rawSlug);
  if (!slug) throw new Error("Missing valid company slug");
  const now = new Date().toISOString();
  const profile = {
    slug,
    name: opts.name || slug,
    model: opts.model || "saas",
    market: opts.market || "vn",
    currency: opts.currency || (opts.market === "global" ? "USD" : "VND"),
    icp: opts.icp || "",
    offer: opts.offer || "",
    pricing: opts.price || opts.pricing || "",
    channels: opts.channels ? String(opts.channels).split(",").map((s) => s.trim()).filter(Boolean) : [],
    competitors: opts.competitors ? String(opts.competitors).split(",").map((s) => s.trim()).filter(Boolean) : [],
    monthlyRevenueTarget: opts["target-rev"] ? Number(opts["target-rev"]) : null,
    currentOkrs: [],
    brandVoice: opts["brand-voice"] || "Direct, practical, outcome-focused",
    createdAt: now,
    updatedAt: now,
  };
  saveProfile(storeDir, profile);
  writeActiveSlug(storeDir, slug);
  return profile;
}

export function setContextFields(storeDir, maybeSlug, pairs) {
  const active = readActiveSlug(storeDir);
  let slug = active;
  const kvPairs = [];

  for (let i = 0; i < pairs.length; i++) {
    if (i === 0 && !pairs[i].includes("=")) {
      slug = sanitizeSlug(pairs[i]);
    } else if (pairs[i].includes("=")) {
      kvPairs.push(pairs[i]);
    }
  }
  if (!slug && maybeSlug && !maybeSlug.includes("=")) slug = sanitizeSlug(maybeSlug);
  const profile = loadProfile(storeDir, slug);

  for (const pair of kvPairs) {
    const idx = pair.indexOf("=");
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key === "channels" || key === "competitors" || key === "currentOkrs") {
      profile[key] = val.split(",").map((s) => s.trim()).filter(Boolean);
    } else if (key === "monthlyRevenueTarget") {
      profile[key] = Number(val);
    } else {
      profile[key] = val;
    }
  }

  saveProfile(storeDir, profile);
  return profile;
}

export function formatContextCard(profile) {
  return [
    `# Company Context: ${profile.name} (\`${profile.slug}\`)`,
    "",
    `- **Model / Market:** ${profile.model} · ${profile.market.toUpperCase()} (${profile.currency})`,
    `- **ICP:** ${profile.icp || "_unset_"}`,
    `- **Core Offer:** ${profile.offer || "_unset_"}`,
    `- **Pricing:** ${profile.pricing || "_unset_"}`,
    `- **Target Channels:** ${(profile.channels || []).join(", ") || "_unset_"}`,
    `- **Key Competitors:** ${(profile.competitors || []).join(", ") || "_unset_"}`,
    `- **Monthly Revenue Target:** ${profile.monthlyRevenueTarget ? `${profile.monthlyRevenueTarget.toLocaleString("en-US")} ${profile.currency}` : "_unset_"}`,
    `- **Brand Voice:** ${profile.brandVoice}`,
    ...(profile.currentOkrs?.length ? [`- **Active OKRs:** ${profile.currentOkrs.join(" | ")}`] : []),
    "",
    `_Updated: ${profile.updatedAt}_`,
  ].join("\n");
}

function runSelfTest() {
  const tmpStore = fs.mkdtempSync(path.join(os.tmpdir(), "super-ceo-ctx-test-"));
  try {
    const p = initContext(tmpStore, "t-suite-demo", {
      name: "T-Suite Demo",
      model: "saas",
      market: "vn",
      currency: "VND",
      icp: "Founder & SME team tại Việt Nam",
      offer: "Bộ công cụ AI vận hành doanh nghiệp",
      pricing: "299k / 799k / 1.99M VND",
    });
    if (p.slug !== "t-suite-demo" || readActiveSlug(tmpStore) !== "t-suite-demo") {
      throw new Error("Context init or active pointer failed");
    }
    const updated = setContextFields(tmpStore, null, [
      "channels=TikTok,Threads,Zalo OA",
      "monthlyRevenueTarget=300000000",
    ]);
    if (updated.channels.length !== 3 || updated.monthlyRevenueTarget !== 300000000) {
      throw new Error("Context set fields failed");
    }
    const card = formatContextCard(loadProfile(tmpStore));
    if (!card.includes("T-Suite Demo") || !card.includes("TikTok, Threads, Zalo OA")) {
      throw new Error("Context export-md formatting failed");
    }
    console.log("context self-test passed: init, active switch, set, load, and export-md verified cleanly.");
  } finally {
    fs.rmSync(tmpStore, { recursive: true, force: true });
  }
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isEntry) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts["self-test"]) {
    runSelfTest();
    process.exit(0);
  }
  const cmd = opts._[0];
  if (opts.help || !cmd) {
    console.log(
      [
        "Usage: super-ceo-context <command> [args]",
        "Commands:",
        "  init <slug> --name \"...\" [--model saas|ecom|agency|creator|b2b] [--market vn|global] [--currency VND|USD] [--icp \"...\"] [--offer \"...\"] [--price \"...\"]",
        "  list",
        "  show [slug] [--json]",
        "  use <slug>",
        "  set [slug] key=value [key2=value2 ...]",
        "  export-md [slug]",
        "  --self-test",
      ].join("\n")
    );
    process.exit(opts.help ? 0 : 1);
  }

  const storeDir = getStoreDir();
  if (cmd === "init") {
    const profile = initContext(storeDir, opts._[1], opts);
    console.log(`Initialized & activated company context: ${profile.slug}`);
  } else if (cmd === "list") {
    const dir = getProfilesDir(storeDir);
    const active = readActiveSlug(storeDir);
    const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort() : [];
    if (files.length === 0) {
      console.log("No saved company contexts yet.");
    } else {
      for (const f of files) {
        const s = f.replace(/\.json$/, "");
        console.log(`${s === active ? "*" : " "} ${s}`);
      }
    }
  } else if (cmd === "use") {
    const slug = sanitizeSlug(opts._[1]);
    loadProfile(storeDir, slug);
    writeActiveSlug(storeDir, slug);
    console.log(`Active company context switched to: ${slug}`);
  } else if (cmd === "set") {
    const updated = setContextFields(storeDir, opts._[1], opts._.slice(1));
    console.log(`Updated context: ${updated.slug}`);
  } else if (cmd === "show") {
    const profile = loadProfile(storeDir, opts._[1]);
    if (opts.json) console.log(JSON.stringify(profile, null, 2));
    else console.log(formatContextCard(profile));
  } else if (cmd === "export-md") {
    const profile = loadProfile(storeDir, opts._[1]);
    console.log(formatContextCard(profile));
  } else {
    console.error(`Unknown context command: ${cmd}`);
    process.exit(1);
  }
}
