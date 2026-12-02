#!/usr/bin/env node
import path from "node:path";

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

function round2(n) {
  return Math.round(n * 100) / 100;
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function normalizeRate(val, fallback) {
  const num = Number(val ?? fallback);
  if (!Number.isFinite(num) || num <= 0) return fallback;
  return num > 1 ? num / 100 : num;
}

export function calcUnitEcon({ arpu, margin = 0.7, churn = 0.05, cac, currency = "VND" }) {
  const rev = Number(arpu);
  const gm = normalizeRate(margin, 0.7);
  const ch = normalizeRate(churn, 0.05);
  const c = Number(cac);
  if (!Number.isFinite(rev) || rev <= 0 || !Number.isFinite(c) || c <= 0) {
    throw new Error("unit-econ requires positive --arpu and --cac");
  }

  const grossProfitPerMonth = round2(rev * gm);
  const avgLifetimeMonths = round1(1 / ch);
  const ltv = round2(grossProfitPerMonth / ch);
  const ltvCacRatio = round2(ltv / c);
  const paybackMonths = round2(c / grossProfitPerMonth);
  const verdict =
    ltvCacRatio >= 3 && paybackMonths <= 12
      ? "HEALTHY"
      : ltvCacRatio >= 2 && paybackMonths <= 18
      ? "WATCH"
      : "BROKEN";

  const levers = [];
  if (ltvCacRatio < 3) levers.push("Raise ARPU/bundling or trim CAC by 20-35% before scaling spend.");
  if (paybackMonths > 6) levers.push("Push annual/quarterly upfront billing to shorten cash payback.");
  if (ch > 0.06) levers.push("Monthly churn > 6% caps LTV — prioritize D7-D30 onboarding retention.");
  if (levers.length === 0) levers.push("Unit economics support aggressive reinvestment while keeping CAC steady.");

  return {
    currency,
    arpu: rev,
    grossMargin: gm,
    monthlyChurn: ch,
    cac: c,
    grossProfitPerMonth,
    avgLifetimeMonths,
    ltv,
    ltvCacRatio,
    paybackMonths,
    verdict,
    levers,
  };
}

export function calcFunnelReverse({
  targetRev,
  aov,
  closeRate = 0.2,
  sqlRate = 0.4,
  cvr = 0.04,
  ctr = 0.02,
  cpm = 80000,
  currency = "VND",
}) {
  const rev = Number(targetRev);
  const ticket = Number(aov);
  if (!Number.isFinite(rev) || rev <= 0 || !Number.isFinite(ticket) || ticket <= 0) {
    throw new Error("funnel-reverse requires positive --target-rev and --aov");
  }
  const cr = normalizeRate(closeRate, 0.2);
  const sr = normalizeRate(sqlRate, 0.4);
  const lcvr = normalizeRate(cvr, 0.04);
  const cRate = normalizeRate(ctr, 0.02);
  const cpmVal = Number(cpm ?? 80000);

  const deals = Math.ceil(rev / ticket);
  const sqls = Math.ceil(deals / cr);
  const leads = Math.ceil(sqls / sr);
  const clicks = Math.ceil(leads / lcvr);
  const impressions = Math.ceil(clicks / cRate);
  const adBudget = round2((impressions / 1000) * cpmVal);
  const cac = round2(adBudget / deals);
  const cpl = round2(adBudget / leads);
  const roas = adBudget > 0 ? round2(rev / adBudget) : 0;

  return {
    currency,
    targetRev: rev,
    aov: ticket,
    assumptions: { closeRate: cr, sqlRate: sr, landingCvr: lcvr, ctr: cRate, cpm: cpmVal },
    deals,
    sqls,
    leads,
    clicks,
    impressions,
    adBudget,
    cpl,
    cac,
    roas,
    mer: roas,
  };
}

function simulateRunwayScenario(cash0, burn0, mrr0, monthlyGrowth, months) {
  let cash = cash0;
  let mrr = mrr0;
  let runwayMonths = months;
  let breakEvenMonth = mrr >= burn0 ? 0 : null;
  let minCash = cash0;

  for (let m = 1; m <= months; m++) {
    mrr = mrr * (1 + monthlyGrowth);
    cash = cash + (mrr - burn0);
    if (cash < minCash) minCash = cash;
    if (breakEvenMonth === null && mrr >= burn0) breakEvenMonth = m;
    if (cash <= 0 && runwayMonths === months) {
      runwayMonths = m;
      cash = 0;
      break;
    }
  }
  return {
    monthlyGrowth: round2(monthlyGrowth),
    runwayMonths,
    breakEvenMonth,
    minCash: round2(minCash),
    endingCash: round2(cash),
    endingMrr: round2(mrr),
  };
}

export function calcRunway({ cash, burn, mrr = 0, growth = 0.08, months = 18, currency = "VND" }) {
  const c0 = Number(cash);
  const b0 = Number(burn);
  const m0 = Number(mrr ?? 0);
  const g = normalizeRate(growth, 0.08);
  const horizon = Math.max(1, Math.min(60, Math.round(Number(months ?? 18))));
  if (!Number.isFinite(c0) || !Number.isFinite(b0) || b0 <= 0) {
    throw new Error("runway requires valid --cash and positive --burn");
  }

  return {
    currency,
    initialCash: c0,
    monthlyBurn: b0,
    initialMrr: m0,
    horizonMonths: horizon,
    scenarios: {
      downside: simulateRunwayScenario(c0, b0, m0, g * 0.5, horizon),
      base: simulateRunwayScenario(c0, b0, m0, g, horizon),
      upside: simulateRunwayScenario(c0, b0, m0, g * 1.5, horizon),
    },
  };
}

export function calcPricingSim({ prices, mix = "50,35,15", cogs = 0, customers = 100, currency = "VND" }) {
  const priceList = String(prices || "")
    .split(",")
    .map((x) => Number(x.trim()))
    .filter((n) => Number.isFinite(n) && n >= 0);
  const mixRaw = String(mix)
    .split(",")
    .map((x) => Number(x.trim()))
    .filter((n) => Number.isFinite(n) && n >= 0);

  if (priceList.length === 0 || priceList.length !== mixRaw.length) {
    throw new Error("pricing-sim requires matching comma-separated --prices and --mix counts");
  }
  const mixSum = mixRaw.reduce((a, b) => a + b, 0);
  if (mixSum <= 0) throw new Error("pricing-sim --mix weights must sum > 0");
  const weights = mixRaw.map((w) => w / mixSum);

  const unitCogs = Number(cogs ?? 0);
  const custCount = Number(customers ?? 100);
  const blendedArpu = round2(priceList.reduce((acc, p, i) => acc + p * weights[i], 0));
  const monthlyRevenue = round2(blendedArpu * custCount);
  const grossProfit = round2((blendedArpu - unitCogs) * custCount);
  const grossMargin = blendedArpu > 0 ? round2((blendedArpu - unitCogs) / blendedArpu) : 0;

  return {
    currency,
    customers: custCount,
    unitCogs,
    tiers: priceList.map((p, i) => ({
      tier: i + 1,
      price: p,
      share: round2(weights[i]),
      estCustomers: Math.round(custCount * weights[i]),
      estRevenue: round2(p * Math.round(custCount * weights[i])),
    })),
    blendedArpu,
    monthlyRevenue,
    grossProfit,
    grossMargin,
  };
}

function fmtMoney(n, cur) {
  return `${Math.round(n).toLocaleString("en-US")} ${cur}`;
}

function runSelfTest() {
  const ue = calcUnitEcon({ arpu: 500000, margin: 0.8, churn: 0.05, cac: 1500000, currency: "VND" });
  if (ue.ltv !== 8000000 || ue.ltvCacRatio !== 5.33 || ue.paybackMonths !== 3.75 || ue.verdict !== "HEALTHY") {
    throw new Error(`unit-econ mismatch: ${JSON.stringify(ue)}`);
  }

  const fr = calcFunnelReverse({
    targetRev: 100000000,
    aov: 1000000,
    closeRate: 0.25,
    sqlRate: 0.5,
    cvr: 0.05,
    ctr: 0.02,
    cpm: 100000,
    currency: "VND",
  });
  if (fr.deals !== 100 || fr.sqls !== 400 || fr.leads !== 800 || fr.clicks !== 16000 || fr.impressions !== 800000 || fr.adBudget !== 80000000) {
    throw new Error(`funnel-reverse mismatch: ${JSON.stringify(fr)}`);
  }

  const rw = calcRunway({ cash: 1000000000, burn: 100000000, mrr: 50000000, growth: 0.1, months: 18, currency: "VND" });
  if (!rw.scenarios.base.breakEvenMonth || rw.scenarios.base.runwayMonths !== 18) {
    throw new Error(`runway mismatch: ${JSON.stringify(rw)}`);
  }

  const ps = calcPricingSim({ prices: "299000,799000,1990000", mix: "50,35,15", cogs: 100000, customers: 100, currency: "VND" });
  if (ps.blendedArpu <= 700000 || ps.grossMargin <= 0.8) {
    throw new Error(`pricing-sim mismatch: ${JSON.stringify(ps)}`);
  }

  console.log(
    `calc self-test passed: unit-econ (LTV:CAC=${ue.ltvCacRatio}x), funnel-reverse (deals=${fr.deals}, budget=${fr.adBudget}), runway (breakeven=M${rw.scenarios.base.breakEvenMonth}), pricing-sim (ARPU=${ps.blendedArpu}).`
  );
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
        "Usage: super-ceo-calc <command> [flags] [--json] [--self-test]",
        "Commands:",
        "  unit-econ       --arpu N --margin 0.7 --churn 0.05 --cac N [--currency VND|USD]",
        "  funnel-reverse  --target-rev N --aov N [--close-rate 0.2 --sql-rate 0.4 --cvr 0.04 --ctr 0.02 --cpm 80000]",
        "  runway          --cash N --burn N [--mrr 0 --growth 0.08 --months 18]",
        "  pricing-sim     --prices p1,p2,p3 --mix w1,w2,w3 [--cogs 0 --customers 100]",
      ].join("\n")
    );
    process.exit(opts.help ? 0 : 1);
  }

  let res;
  if (cmd === "unit-econ") {
    res = calcUnitEcon({
      arpu: opts.arpu,
      margin: opts.margin,
      churn: opts.churn,
      cac: opts.cac,
      currency: opts.currency || "VND",
    });
  } else if (cmd === "funnel-reverse") {
    res = calcFunnelReverse({
      targetRev: opts["target-rev"],
      aov: opts.aov,
      closeRate: opts["close-rate"],
      sqlRate: opts["sql-rate"],
      cvr: opts.cvr,
      ctr: opts.ctr,
      cpm: opts.cpm,
      currency: opts.currency || "VND",
    });
  } else if (cmd === "runway") {
    res = calcRunway({
      cash: opts.cash,
      burn: opts.burn,
      mrr: opts.mrr,
      growth: opts.growth,
      months: opts.months,
      currency: opts.currency || "VND",
    });
  } else if (cmd === "pricing-sim") {
    res = calcPricingSim({
      prices: opts.prices,
      mix: opts.mix,
      cogs: opts.cogs,
      customers: opts.customers,
      currency: opts.currency || "VND",
    });
  } else {
    console.error(`Unknown calc command: ${cmd}`);
    process.exit(1);
  }

  if (opts.json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`=== super-ceo Calc: ${cmd} ===`);
    for (const [k, v] of Object.entries(res)) {
      if (typeof v === "object") console.log(`${k}: ${JSON.stringify(v)}`);
      else if (!/ratio/i.test(k) && /(arpu|ltv|cac|rev|budget|cpl|cash|burn|mrr|profit)/i.test(k) && typeof v === "number") {
        console.log(`${k}: ${fmtMoney(v, res.currency || "VND")}`);
      } else {
        console.log(`${k}: ${v}`);
      }
    }
  }
}
