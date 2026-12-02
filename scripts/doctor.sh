#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

if command -v python3 >/dev/null 2>&1; then
  REAL_HOME="$(python3 -c 'import pwd,os; print(pwd.getpwuid(os.getuid()).pw_dir)')"
else
  REAL_HOME="$HOME"
fi

export PATH="$REAL_HOME/.local/bin:$PATH"

ERRORS=0

check_link() {
  local label="$1"
  local p="$2"
  if [ -L "$p" ] && [ -f "$p/SKILL.md" ]; then
    echo "[OK]      $label: $p -> $(readlink "$p")"
  else
    echo "[MISSING] $label: $p"
    ERRORS=$((ERRORS + 1))
  fi
}

echo "=== super-ceo Skill Links ==="
check_link "Universal (.agents)" "$REAL_HOME/.agents/skills/super-ceo"
check_link "Antigravity/Gemini" "$REAL_HOME/.gemini/config/skills/super-ceo"
check_link "Claude Code" "$REAL_HOME/.claude/skills/super-ceo"
if [ -d "$REAL_HOME/.codex" ]; then
  check_link "Codex" "$REAL_HOME/.codex/skills/super-ceo"
fi
if [ "$HOME" != "$REAL_HOME" ] && [ -d "$HOME/.gemini/config/skills" ]; then
  check_link "Active profile" "$HOME/.gemini/config/skills/super-ceo"
fi

echo ""
echo "=== Companions, 10 Playbooks & 6 Executive Templates ==="
for rel in \
  "recommender/SKILL.md" \
  "recommender/catalog.json" \
  "ceo-os-playbooks/INDEX.md" \
  "ceo-os-playbooks/business-validation-offer.md" \
  "ceo-os-playbooks/gtm-product-launch.md" \
  "ceo-os-playbooks/growth-marketing-funnel.md" \
  "ceo-os-playbooks/social-media-engine.md" \
  "ceo-os-playbooks/seo-geo-content-machine.md" \
  "ceo-os-playbooks/b2b-sales-revenue-ops.md" \
  "ceo-os-playbooks/cfo-unit-economics-fundraising.md" \
  "ceo-os-playbooks/ceo-management-okr-sop.md" \
  "ceo-os-playbooks/aso-app-mobile-growth.md" \
  "ceo-os-playbooks/agency-affiliate-community.md" \
  "executive-templates/INDEX.md" \
  "executive-templates/weekly-l10-ceo-review.md" \
  "executive-templates/quarterly-okr-cascade.md" \
  "executive-templates/role-hiring-scorecard.md" \
  "executive-templates/koc-influencer-brief-vn.md" \
  "executive-templates/ad-creative-test-matrix.md" \
  "executive-templates/monthly-investor-update.md" \
  "vn-market-playbook/SKILL.md" \
  "c-suite-boardroom/SKILL.md" \
  "social-hook-calendar-kit/SKILL.md" \
  "kpi-metrics-bible/SKILL.md" \
  "super-suite-orchestration/SKILL.md"; do
  if [ -f "$REPO_DIR/skills/super-ceo/companions/$rel" ]; then
    echo "[OK]      companions/$rel"
  else
    echo "[MISSING] companions/$rel"
    ERRORS=$((ERRORS + 1))
  fi
done

echo ""
echo "=== Vendored Engines (sources.lock.json) ==="
if [ -f "$REPO_DIR/sources.lock.json" ]; then
  node -e '
    const fs = require("fs");
    const path = require("path");
    const root = process.argv[1];
    const lock = JSON.parse(fs.readFileSync(path.join(root, "sources.lock.json"), "utf8"));
    for (const [name, info] of Object.entries(lock.engines || {})) {
      const entry = path.join(root, "skills/super-ceo/engines", name, info.entrySkill);
      const ok = fs.existsSync(entry);
      const rev = info.sha ? info.sha.slice(0, 10) : (info.version || "?");
      console.log(`${ok ? "[OK]     " : "[MISSING]"} ${name.padEnd(24)} rev=${rev} files=${info.fileCount}`);
      if (!ok) process.exitCode = 1;
    }
  ' "$REPO_DIR" || ERRORS=$((ERRORS + 1))
else
  echo "[MISSING] sources.lock.json"
  ERRORS=$((ERRORS + 1))
fi

echo ""
echo "=== Recommender, Calc, Context & Sprint Self-Tests ==="
if node "$REPO_DIR/scripts/recommend.mjs" --self-test && \
   node "$REPO_DIR/scripts/calc.mjs" --self-test && \
   node "$REPO_DIR/scripts/context.mjs" --self-test && \
   node "$REPO_DIR/scripts/sprint.mjs" --self-test; then
  :
else
  ERRORS=$((ERRORS + 1))
fi

echo ""
echo "=== Sibling super-* Suite & Local Tools ==="
check_cmd() {
  local level="$1"
  local cmd="$2"
  local note="$3"
  if command -v "$cmd" >/dev/null 2>&1; then
    echo "[OK]      $cmd ($(command -v "$cmd"))"
  else
    echo "[$level] $cmd missing ($note)"
  fi
}

check_cmd "WARN   " node "sync & super-ceo-recommend"
check_cmd "WARN   " python3 "KPI modeling & scripts"
check_cmd "INFO   " super-crawl "Live social & competitor intelligence"
check_cmd "INFO   " super-office-recommend "Business plans, NĐ30, P&L sheets & pitch decks"
check_cmd "INFO   " super-visual-recommend "Ad creatives, carousels & brand visuals"
check_cmd "INFO   " super-ui-recommend "Landing pages & KPI web dashboards"
check_cmd "INFO   " super-edit-recommend "Video post-production & viral Shorts cutting"

if [ "$ERRORS" -gt 0 ]; then
  echo ""
  echo "Doctor finished with $ERRORS error(s)."
  exit 1
fi
echo ""
echo "Doctor finished cleanly."
