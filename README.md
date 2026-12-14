# Kaunas Property Scout

**Live demo:** https://kaunas-property-scout.lovable.app

> The live demo is updated separately; until the next release it may still show an earlier version.

A clean, responsive real-estate investment dashboard built with React, TypeScript, and TanStack Start. It demonstrates property tracking, investment calculations, broker relationship management, and acquisition comparison using **fictional demonstration data only**.

## Screenshots

### Property dashboard

![Property dashboard with fictional properties, investment calculations, and district benchmarks](docs/screenshots/dashboard.png)

### Broker network

![Searchable and sortable broker network with fictional contacts](docs/screenshots/broker-network.png)

### Acquisition comparison

![Acquisition analysis comparing fictional properties and opening offers](docs/screenshots/acquisition-analysis.png)

## Features

- **Property management:** add, edit, delete, and update property status.
- **Automatic calculations:** price per square metre, estimated gross profit, and simplified gross ROI.
- **Investment filter:** editable district benchmarks flag properties priced at least 15% below the selected benchmark.
- **Listing management:** optional listing URLs, renovation costs, resale estimates, and property details.
- **Broker CRM:** contact details, districts, outreach status, last contact, and next follow-up.
- **Broker network:** searchable and sortable contacts with priority, verification, notes, and follow-up fields.
- **Acquisition analysis:** compare asking prices, price per square metre, opening offers, and offer discounts.
- **Outreach templates:** copy Lithuanian or English example messages.
- **30-day workflow:** demonstration KPIs and a structured acquisition plan.
- **Responsive tables:** horizontal scrolling keeps wide data accessible on smaller screens.
- **Browser persistence:** changes are saved locally in the current browser with `localStorage`.

## Technologies

- React 19
- TypeScript
- TanStack Start and TanStack Router
- Vite 8
- Tailwind CSS 4
- Radix UI primitives
- Lucide icons
- Vitest and Testing Library
- Bun

## Run locally

### Prerequisites

- A current Node.js LTS release
- [Bun](https://bun.sh/)

### Setup

```sh
git clone https://github.com/YOUR_USERNAME/kaunas-property-scout.git
cd kaunas-property-scout
bun install
bun run dev
```

Open the local URL printed by Vite.

### Available commands

```sh
bun run dev       # Start the development server
bun run build     # Create a production build
bun run test      # Run automated tests
bun run lint      # Run ESLint
```

## Demonstration data and privacy

Every preloaded property, broker, agency, phone number, profile link, listing URL, opening offer, benchmark, and negotiation note is fictional. `example.com` is used for all seeded external links. Demo records are labelled in the interface.

Demo records use versioned browser-storage keys, so data saved by earlier versions of the app is not loaded.

No backend, authentication, database, paid API, scraping, email ingestion, or notification service is included. Data remains in the current browser and is not shared between users or devices.

## Investment estimates

Estimated gross profit is calculated as:

```text
resale price − purchase price − renovation cost
```

Simplified gross ROI is calculated as:

```text
gross profit ÷ (purchase price + renovation cost) × 100
```

These estimates exclude taxes, fees, financing, and holding costs. “Potential Deal” flags are based on editable user-defined benchmarks, not verified market valuations. Nothing in the demo constitutes investment advice.

## Automation status

The Make.com, central database, portal alert, broker email, and Telegram flow is **planned, not operational**. The application does not scrape websites, synchronize external data, send emails, or send notifications.

## Environment variables and secrets

No environment variables or credentials are required. `.env`, `.env.*`, and Cloudflare variable files are excluded by `.gitignore`; `.env.example` is the safe, documented exception. Never commit real credentials.

## AI-assisted development disclosure

This project was developed with AI assistance using [Lovable](https://lovable.dev/). AI assisted with interface implementation, feature iteration, sanitization, and documentation. The project was checked with TypeScript, automated tests, a production build, dependency audits, and browser-based workflow tests.

## Repository history

Earlier commits predate the demo-data sanitization. The history is being reviewed before this repository is made public.
