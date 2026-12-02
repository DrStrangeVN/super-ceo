# Playbook: `seo-geo-content-machine`

**Use when:** Auditing a site's Technical SEO, optimizing for AI Search engines (ChatGPT/Perplexity/Google AI Overviews — **GEO/AEO**), building topical authority clusters, or shipping rankable product/blog content.

## Operating Sequence
1. **Technical & Crawlability Foundation (`claude-seo/skills/seo-audit`):**
   - Check indexability (`robots.txt`, `sitemap.xml`, `llms.txt` via `super-crawl map`), Core Web Vitals, canonicals, broken links, and duplicate meta tags.
2. **AI Search (GEO / AEO) Citation Engineering (`claude-seo/skills/seo-geo`, `marketingskills/ai-seo`):**
   - Put clear **Answer-First 40–60 word direct summaries** directly under H2 questions.
   - Include verifiable comparison tables, named statistics, author E-E-A-T credentials, and valid `JSON-LD` (`Article`, `Product`, `FAQPage`, `Organization`, `SoftwareApplication`).
3. **Money-Page vs. Hub-and-Spoke Cluster Architecture (`claude-seo/skills/seo-competitor-pages`, `claude-blog`):**
   - Prioritize bottom-funnel comparison pages (`[You] vs [Competitor]`, `Best [Category] for [Vietnam/Niche]`) BEFORE high-volume top-funnel blogs.
   - Link every spoke article symmetrically back to its money pillar page.
4. **Refresh & Anti-Cannibalization (`claude-blog/skills/blog-cannibalization`, `blog-decay`):**
   - Consolidate competing URLs targeting identical intent instead of publishing duplicate posts.

## Deliverable Structure
- **Critical / High / Quick-Win Technical + GEO Fix List**
- **20-Keyword Intent & Cluster Blueprint (Intent: BOFU/MOFU/TOFU, Target URL, Schema Type)**
- **3 Complete Content Briefs (Title, H1, URL Slug, H2 Outline, Internal Links, JSON-LD Template)**

## Complementary Engines
- `engines/claude-seo/INDEX.md`
- `engines/claude-blog/INDEX.md`
- `engines/marketingskills/INDEX.md` (`ai-seo`, `programmatic-seo`, `seo-audit`)
