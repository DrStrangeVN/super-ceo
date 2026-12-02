---
name: recommender
description: Deterministic executive recommender guide for super-ceo. Always run super-ceo-recommend before picking playbooks, companions, and upstream engine files.
---

# `super-ceo` Recommender Guide

Use `super-ceo-recommend` (backed by `catalog.json`) to match any management, strategy, finance, sales, marketing, SEO, or social media request to **1 playbook**, relevant **companions**, and **2–3 exact upstream engine files**.

## CLI Usage

```bash
super-ceo-recommend --query "xây chiến lược marketing và lịch đăng social 30 ngày tại Việt Nam"
super-ceo-recommend --query "họp hội đồng quản trị phản biện kế hoạch mở rộng và tính LTV CAC"
super-ceo-recommend --role cmo --market vn --query "chạy quảng cáo tiktok shop" --json
super-ceo-recommend --list
```

## Progressive Disclosure Rule
1. Always read `overrides/preferences.md` first.
2. Run `super-ceo-recommend`.
3. Read **only** the returned `readFirst` files + 2–3 `engineRefs`. Never load all 17 engine trees at once.
