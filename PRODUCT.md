# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Mainly engineers and recruiters arriving from Tyrone's portfolio (voldermort.co.zw). They want to see the thing work in under a minute and understand how it decides. Secondary: anyone who wants a quick verdict on a suspicious link.

## Product Purpose

Kraven classifies a URL as benign or malicious from the URL string alone, before you visit it. Success is a visitor pasting a link, getting a verdict with a confidence, and seeing which signals the model looked at.

## Positioning

No page fetch, no reputation API: a RandomForest (100 trees, scikit-learn) reads 14 lexical features of the URL itself. Community reports override the model for exact URLs and, every 5 reports, trigger a retrain through Celery and RabbitMQ.

## Operating Context

- Dashboard: React 18 + Vite + Tailwind, served by nginx on dryback at kraven-the-hunter.voldermort.co.zw.
- Engine: FastAPI on the same origin under `/api/` (`POST /prediction`, `POST /reports`, `GET /reports`, `GET /health`).
- A Chrome extension (Manifest V3) opens `/warning?category=&url=&confidence=&source=` when it flags a page, so that route and its query params are a contract.

## Capabilities and Constraints

- Verdict categories: `Benign`, `Malicious` (model), `Shopping` (exact match in `myshopping.txt`), any reported category (community report), `invalid` (no scheme or host).
- Sources: `ml_model`, `community_report`, `shopping_list`, `validation`.
- Features: url_length, digit_quantity, numerical_percentage, special_character_count, special_character_percentage, has_shortening_service, url_entropy, has_ip_address, subdomain_count, path_depth, has_at_symbol, has_double_slash_redirect, domain_length, is_https. The API returns only the verdict; the dashboard recomputes the features client-side for display. They are model inputs, not per-feature attributions.
- Report categories: Phishing, Typo Squating (API value, misspelt), Shopping, Adult.
- Report email: the API field is required as a string but nothing reads it. Treat it as optional and never promise notifications.
- Reports live in SQLite inside the engine container with no volume, so they do not survive a rebuild.

## Evidence on Hand

- Training data: engine/features/data/Malware.csv (420,464 rows) and phishing.csv (549,353 rows; 392,769 good, 156,094 bad), deduplicated before an 80/20 stratified split.
- No published accuracy figure. Do not state one until a training run is logged.
- No users, testimonials or install counts. The extension is not on the Chrome Web Store.

## Product Principles

1. Show the mechanism. The visitor should see what the model read, not just what it said.
2. Say only what the engine does. No TensorFlow, no "threat databases", no accuracy claims without a number.
3. One action per screen: scan, read the verdict, or report.
4. Results are probabilistic; the copy says so once, plainly.
