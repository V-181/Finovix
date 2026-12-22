<p align="center"><img src="assets/icons/finovix-192.png" width="88" alt="Finovix logo"></p>

# Finovix

Finovix is a personal finance dashboard for tracking spending, planning savings and comparing investments. Record transactions or import a bank statement, then use the dashboard to see how your spending affects your goals.

![Finovix demo dashboard showing income, expenses, savings, a six-month cash flow chart and FinoChat](assets/dashboard.png)

## What you can do

- **Track cash flow** — review income and expenses by category, set budgets and explore spending trends.
- **Plan ahead** — set savings targets, forecast balances and compare loan or investment scenarios.
- **Follow markets** — explore price charts, stock comparisons and financial news.
- **Ask FinoChat** — get AI explanations and optionally share an aggregate financial summary for a plan review. Core calculations work without Gemini.

## Our Team

🥉 **Team Knights** won **third place** and **₹3,500** at **PU Digital Hackathon 2.0** for Finovix, our AI-based personal finance assistant. We competed in the AI, Automation and Intelligent Applications track.

**Team members**

<table>
  <tr>
    <td align="center" width="20%"><a href="https://github.com/V-181"><img src="https://github.com/V-181.png?size=160" width="80" height="80" alt="Vikas Prabhakaran"><br><strong>Vikas Prabhakaran</strong></a></td>
    <td align="center" width="20%"><a href="https://github.com/rozelthegod"><img src="https://github.com/rozelthegod.png?size=160" width="80" height="80" alt="Rozel Jain"><br><strong>Rozel Jain</strong></a></td>
    <td align="center" width="20%"><a href="https://github.com/rajpurohitkunal-singh"><img src="https://github.com/rajpurohitkunal-singh.png?size=160" width="80" height="80" alt="Kunal Singh Rajpurohit"><br><strong>Kunal Singh Rajpurohit</strong></a></td>
    <td align="center" width="20%"><a href="https://github.com/Nishtharerakins07"><img src="https://github.com/Nishtharerakins07.png?size=160" width="80" height="80" alt="Nishtha Rajput"><br><strong>Nishtha Rajput</strong></a></td>
    <td align="center" width="20%"><a href="https://github.com/Klaus240"><img src="https://avatars.githubusercontent.com/u/211489011?v=4&amp;s=160" width="80" height="80" alt="Shoriya Saxena"><br><strong>Shoriya Saxena</strong></a></td>
  </tr>
</table>

## Screenshots

Select any screenshot to view it at full size. The screenshots use sample financial records, simulated market prices and fictional alerts and news stories.

**My Plans**

[![Monthly budgets with spending limits and progress by category](assets/my-plans.png)](assets/my-plans.png)

| Login | FinoChat |
| --- | --- |
| [![Sign in, create an account or explore as a guest](assets/login.png)](assets/login.png) | [![FinoChat prompts, language selection and summary sharing](assets/finochat.png)](assets/finochat.png) |
| **Savings Goals** | **Investment Insights** |
| [![Savings progress and monthly contributions for four goals](assets/savings-goals.png)](assets/savings-goals.png) | [![Sample candlestick chart and portfolio allocation](assets/investment-insights.png)](assets/investment-insights.png) |
| **Scam Alerts** | **Business News** |
| [![Scam Alerts showing warning signs and protective steps](assets/scam-alerts.png)](assets/scam-alerts.png) | [![Business News showing industry filters and story summaries](assets/business-news.png)](assets/business-news.png) |

## Run locally

Use Node.js 22.13 or later, npm and a reachable MongoDB instance. For Atlas, create a database user with read and write access to the Finovix database and allow your development IP in Network Access.

```sh
git clone https://github.com/V-181/Finovix.git
cd Finovix
npm ci
```

On a fresh checkout, copy [.env.example](.env.example) to `.env` with `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` on macOS and Linux. Keep an existing `.env` if you already have one.

The template defaults to production. For local HTTP, use these settings with a running local MongoDB instance. For Atlas, replace the URI with your cluster's driver connection string.

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=finovix
NODE_ENV=development
HOST=127.0.0.1
COOKIE_SECURE=false
PORT=3000
```

Run `npm start` and open [the login page](http://localhost:3000/login.html). Try a guest workspace with sample data or create an account using a 10-digit Indian mobile number and a password of at least eight characters. Guest records expire after 24 hours. Password recovery is currently unavailable.

## Optional providers

Add keys to the server's environment and restart the app. Keep credentials out of browser code and version control.

| Variable | Enables |
| --- | --- |
| `GEMINI_API_KEY` | FinoChat and AI commentary |
| `EODHD_API_KEY` | Market data from EODHD |
| `NEWSAPI_KEY` | Headlines from NewsAPI |

## Development

| Command | Purpose |
| --- | --- |
| `npm run dev` | Restart the Node.js server when files change |
| `npm run check` | Check syntax in the server and main client scripts |
| `node --test intelligence.test.mjs` | Test financial calculations and provider behavior |
| `node browser-smoke.mjs` | Exercise the UI with isolated fixtures in Chrome. Set `CHROME_BIN` if needed. |

[server.mjs](server.mjs) handles HTTP requests, authentication and MongoDB persistence. The dashboard lives in [index.html](index.html), [js/](js/) and [css/](css/). See [INTELLIGENCE.md](INTELLIGENCE.md) for the planning logic, provider behavior and browser tests.

## Deployment and privacy

Deploy as a Node.js web service with `npm ci` and `npm start`. The [Render blueprint](render.yaml) includes a health check at `/login.html`. Configure database credentials in the host's secret manager and allow database access from the host's outbound IPs.

Use HTTPS with `NODE_ENV=production`, `COOKIE_SECURE=true` and `HOST=0.0.0.0`. The server reads the platform's `PORT`. Passwords are hashed with scrypt and sessions use HTTP-only cookies. Keep real bank statements, database exports and local environment files out of Git.

Before accepting real user data, review access controls, backups, rate limits, account recovery and data deletion procedures.
