# FINOVIX intelligence

Start in the FINOVIX directory with Node 22.9+ or a current Node 24 release supporting the existing --env-file-if-exists option. Preserve your existing local .env. On a fresh checkout create it from .env.example and fill in secrets privately.

```powershell
npm ci
npm run check
node --test intelligence.test.mjs
node browser-smoke.mjs
npm start
```

The browser test needs Chrome on Windows or CHROME_BIN pointing to Chrome. It uses temporary profiles and an isolated local server with fixture data. It serves the unchanged analytics.js under a test alias because headless Chrome skipped that filename in virtual time. No live account is used. Use npm run dev for the existing watch mode.

## Configuration and deployment

Keep MONGODB_URI and MONGODB_DB configured as before. Keep GEMINI_API_KEY on the server for FinoChat, optional stock explanations and business commentary. Plan calculations are available independently. Select Include my FINOVIX summary in FinoChat to enable the plan review. No new collections, migrations, user identifiers, or saved preferences are required.

- EODHD_API_KEY enables [search](https://eodhd.com/financial-apis/search-api-for-stocks-etfs-mutual-funds), delayed quotes, EOD history, [fundamentals](https://eodhd.com/lp/fundamental-data-api), [screener](https://eodhd.com/financial-apis/stock-market-screener-api) and [company news](https://eodhd.com/financial-apis/stock-market-financial-news-api). Check each entitlement and exchange. The limited personal starter allowance of 20 calls per day is insufficient for full research. A comparison can make multiple requests per company. Obtain appropriate commercial display and processing rights for a shared deployment.
- NEWSAPI_KEY enables [Everything](https://newsapi.org/docs/endpoints/everything) for English-language global reporting and regulator domains. [Developer access](https://newsapi.org/pricing) is restricted to development and delayed by 24 hours. Use a licensed production plan and confirm publisher display and AI processing rights. No article scraping or RSS. Missing keys do not enable demo data.
- [GOV.UK Search](https://docs.publishing.service.gov.uk/repos/search-api/using-the-search-api.html) requires no key. UK notices use public timestamps which can reflect updates. Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). Existing Yahoo candle handling is independent.

Configure secrets in the existing Vercel project for each target environment. Confirm the project root is FINOVIX, the native Node server entry is active, Atlas allows connections and server.mjs and the new modules are included. The checkout contains render.yaml and no vercel.json. These commands assume your existing Vercel settings support the native server. From that linked directory use the [Vercel CLI](https://vercel.com/docs/cli/deploy).

```powershell
npx vercel link
npx vercel
# After verifying login, /api/auth/me, the four cards and static files on preview
npx vercel --prod
```

## API and interpretation

All reads require the existing session cookie. Do not pass user IDs.

| GET path | Parameters |
|---|---|
| /api/intelligence/options | Supported filters |
| /api/intelligence/stocks | Optional q, market, sector. Empty search uses market cap screen |
| /api/intelligence/stocks/research | symbol in provider format, e.g. AAPL.US |
| /api/news/scams | Optional region, topic |
| /api/news/business | Optional region, topic |
| /api/insights/action-plan | today in local YYYY-MM-DD |

POST /api/copilot/gemini remains the analysis endpoint. The client sends an opt-in flag and up to two selected public symbols. Ask about an exchange-qualified symbol or select stocks first. Discovery without a selection samples two large companies. There is no persistent watchlist.

Public news is cached for 15 minutes, quotes for five minutes, history for one hour and fundamentals for six hours. Refresh respects those windows. Cache, in-flight coalescing and rate limits are per Node instance. Use deployment-level rate limits for shared quotas across instances. Provider publication and quote timestamps take precedence over retrieval time.

Scores are transparent screens, not forecasts. Each available test has equal weight. Below 40% or daily volatility of at least 4% triggers caution. At least 75% and six tests are needed for a strong candidate. Missing or stale quotes and fewer than three tests yield insufficient data. Sector movement is a sample of peers. News analysis and risk preferences inform interpretation separately. Location, company, sector, event, warning status and severity tags are heuristics from source metadata and text. Verify the original, particularly for allegations. Geographic coverage depends on publisher indexing. Missing event dates or amounts are omitted. Gemini output can be imperfect.

The plan uses synced records, current month totals, comparable days of up to three prior months with recorded expenses and 30 days of explicit plans. Marked recurring expenses are reviewed separately to prevent counting them twice. Ledger net is not a verified bank balance. Impacts can overlap. No recommendation changes any record.
