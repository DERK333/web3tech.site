<div align="center">

# 🧭 Web3Tech

### Practical guides on Web3, Linux, security & privacy, plus a paper-first market bot

[Live site](https://web3tech.site) · [Read the blog](https://web3tech.site/blog) · [Start here](https://web3tech.site/start) · [GitHub Pages mirror](https://d333-dao.github.io/web3tech.site-blog/)

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=111)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Jekyll](https://img.shields.io/badge/Jekyll-GitHub_Pages-CC0000?style=flat-square&logo=jekyll&logoColor=white)](https://pages.github.com)
[![Deploy](https://github.com/DERK333/web3tech.site/actions/workflows/deploy-jekyll-pages.yml/badge.svg)](https://github.com/DERK333/web3tech.site/actions/workflows/deploy-jekyll-pages.yml)

</div>

Web3Tech is a publishing platform and companion web app. It pairs a long-form tutorial blog with user accounts, comments, newsletter sign-ups, analytics, and an automated market bot that runs in paper mode by default.

---

## ✨ Features

| Area | What you get |
| --- | --- |
| 📚 **Blog & guides** | Tutorials across eight categories: Trading, Blockchain, Security, Linux, Privacy, Software, Emerging Tech, and Sports & Culture |
| 🤖 **Market bot** | Scheduled watchlist scans, signal scoring, risk rules, and a paper portfolio. Live Kraken and Alpaca trading is opt-in |
| 💬 **Community** | Comments, newsletter subscriptions, share landing pages, and an AI insights assistant |
| 🔐 **Accounts** | Sign-up, login, password reset, multi-factor authentication (MFA), and OAuth consent |
| 🔎 **Discovery** | Search, tags, glossary, archive, RSS feed, sitemap, and JSON-LD structured data |
| 📊 **Admin analytics** | Google Analytics and Search Console dashboards, restricted to admins |
| 📱 **Experience** | Responsive layout, mobile bottom navigation, pull-to-refresh, and a dark theme |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    visitor(["Visitor"]) --> spa["React + Vite app<br/>web3tech.site"]
    spa --> base44["Base44 platform<br/>entities / auth / functions"]
    base44 --> wf["Scheduled workflows"]
    wf --> bot["Market bot"]
    bot --> kraken["Kraken<br/>crypto spot"]
    bot --> alpaca["Alpaca<br/>stocks & ETFs"]
    base44 --> conn["Connectors<br/>GA / Search Console / Drive / LinkedIn"]
    push(["Push to main"]) --> actions["GitHub Actions<br/>Jekyll build"]
    actions --> pages["GitHub Pages<br/>Jekyll blog"]
```

The repository holds two front ends. The **React app** (`src/`) is the interactive site at [web3tech.site](https://web3tech.site). Its data, auth, backend functions, and scheduled jobs are defined in `base44/`. The **Jekyll site** (`_posts/`, `index.md`, `_config.yml`) is a static blog published to GitHub Pages.

---

## 🧰 Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 18, React Router 7, Tailwind CSS 3, Radix UI primitives with shadcn/ui-style components |
| Motion & charts | Framer Motion, Recharts |
| Data & forms | TanStack Query 5, React Hook Form, Zod |
| Platform | Base44 SDK and Vite plugin (entities, backend functions, workflows, auth) |
| Tooling | Vite 8, ESLint 9, TypeScript checks via `jsconfig.json` |
| Static site | Jekyll on GitHub Pages, built by GitHub Actions |

---

## 📁 Project structure

```text
.
├── src/                    # React app
│   ├── pages/              # Route-level screens (Home, Blog, TradingBot, …)
│   ├── components/         # Feature components; shadcn/ui primitives in ui/
│   ├── lib/                # Auth, MFA, blog and bot data helpers, route metadata
│   ├── hooks/              # Shared React hooks
│   └── App.jsx             # Routes, providers, and page transitions
├── base44/                 # Base44 backend definition
│   ├── entities/           # Data models (BotConfig, BotTrade, Comment, Subscriber, …)
│   ├── functions/          # Backend functions (market bot, sitemap, RSS, analytics, …)
│   ├── shared/             # Broker adapters, indicators, market data helpers
│   ├── workflows/          # Scheduled jobs (market scan, daily report, weekly digest, …)
│   ├── agents/             # AI insights assistant
│   └── connectors/         # Google Analytics, Search Console, Drive, LinkedIn, Hugging Face
├── _posts/                 # Jekyll blog posts
├── public/                 # Static assets, robots.txt, sitemap index
├── index.html              # SPA entry point with SEO, Open Graph, and JSON-LD metadata
├── index.md                # Jekyll home page
├── _config.yml             # Jekyll configuration
└── .github/workflows/      # GitHub Pages deployment
```

---

## 🚀 Getting started

**Prerequisites:** Node.js (current LTS) and npm. Ruby and Bundler are only needed to preview the Jekyll site locally.

```bash
git clone https://github.com/DERK333/web3tech.site.git
cd web3tech.site
npm install
npm run dev            # http://localhost:5173
```

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint, reporting errors only |
| `npm run lint:fix` | Run ESLint and apply automatic fixes |
| `npm run typecheck` | Run TypeScript checks using `jsconfig.json` |

To preview the Jekyll blog locally:

```bash
bundle install
bundle exec jekyll serve
```

---

## ⚙️ Configuration

| Setting | Where | Purpose |
| --- | --- | --- |
| `BASE44_LEGACY_SDK_IMPORTS` | Environment variable | Set to `true` to keep legacy `@/integrations` and `@/entities` imports working |
| Broker keys | Per user, inside the app | Kraken and Alpaca credentials, encrypted at rest |
| `.env*` files | Local only | Git-ignored, so secrets are never committed |

---

## 🤖 Market bot

The bot is built to be **paper-first**. Every account starts with simulated cash, and live trading must be switched on explicitly through `live_enabled`.

- **Scan:** every 30 minutes, it scores each asset on the user's watchlist, the core liquid names, and a rotating slice of the wider universe. It looks at trend, momentum, RSI, and volatility. Entries need a score of 72 or higher by default.
- **Execute:** exits are evaluated before new entries. Orders are market orders sized by the strategy, capped by `max_order_usd` (default $100).
- **Protect:** default risk rules are a 6% stop-loss, a 10% trailing stop, a 30% take-profit, a 3% maximum daily loss, at most 6 open positions, and a 20% cash reserve. Each account can adjust these settings.
- **Venues:** crypto spot pairs (USD) on Kraken, and US stocks and ETFs on Alpaca, using either a paper or a live account.
- **Reporting:** each run is logged, and a daily performance report is written to Google Drive at 18:00 ET.

> **Not financial advice.** The blog and the bot are for education and research. Trading carries a real risk of loss. Validate any strategy in paper mode before risking real money.

---

## 🔐 Security & privacy

- **Isolation:** every bot record is stamped with its owner, and each broker call uses that user's own keys, so accounts never share money, holdings, or history.
- **Encryption:** broker credentials are encrypted at rest with AES-GCM.
- **Consent first:** Google Consent Mode v2 defaults analytics and ad storage to `denied` until the visitor accepts the SecurePrivacy banner.
- **Bot protection:** forms use a honeypot field and Cloudflare Turnstile.
- **Secrets:** stored in Base44 app secrets or in git-ignored `.env*` files, never in source.

---

## 🚢 Deployment

### Jekyll blog (GitHub Pages)

1. In GitHub, open **Settings > Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main`. The workflow in `.github/workflows/deploy-jekyll-pages.yml` builds and deploys the site.

Published at `https://d333-dao.github.io/web3tech.site-blog/`.

### Web app

`npm run build` writes the production bundle to `dist/`, as set in `base44/config.jsonc`. The production app is served at [web3tech.site](https://web3tech.site).

---

## 🤝 Contributing

1. Fork the repository and create a feature branch.
2. Run `npm run lint` and `npm run typecheck`.
3. Open a pull request against `main` with a clear description of the change.

---

## 📄 License & credits

No license file has been added yet, so all rights are reserved by the author until one is.

Created by **Derrk Samuel**.
