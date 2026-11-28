# Harborline

**See what’s left to invest.**

Harborline helps freelancers paid in USDC work out how much remains after upcoming bills and a personal cash buffer. Change a commitment and the allowance updates. If the plan changed after an order was reviewed, Harborline shows why those saved terms need a fresh review.

[**Try the public demo**](https://harborline-demo-gray.vercel.app/demo) · [View the live Gateway listing](https://harborline-demo-gray.vercel.app/demo/gateway-listing) · [Run locally](#run-locally) · [Explore the architecture](#architecture)

![Harborline sample walkthrough showing a 300 USDC investing allowance, a breakdown of cash, rent and buffer, and the controls to change rent](docs/images/harborline-demo.png)

Built for the [True Markets Build the Next Fintech App challenge](https://truemarkets.devspot.app/challenges).

## Walk through the demo

1. Open the [public walkthrough](https://harborline-demo-gray.vercel.app/demo). The sample starts with **2,000 USDC** in cash, **1,200 USDC** in rent, and a **500 USDC** buffer, leaving **300 USDC** available to invest.
2. Select **Try 1,500 USDC rent**. The allowance drops to **0 USDC**.
3. Select **Open saved review**. Compare the earlier and current allowances and inspect the original **100.50 USDC** maximum debit. The review is stale because the plan changed.
4. Select **View Gateway listing**. Harborline fetches the selected tokenized stock listing from the True Markets public catalog and displays its symbol, network, provider status, and UTC check time.

The walkthrough runs without an account and uses fictional cash, orders, and receipts. The Gateway page shows live catalog metadata. Funding and trading are disabled in the deployed demo.

The public release was built from [commit `8f9fec2`](https://github.com/AdeshDeshmukh/harborline/commit/8f9fec27e5a0b4d14c7d6bf3d1282eb2fe4a82fd). The signed-out walkthrough and live catalog read were verified on 28 November 2026.

## Architecture

Harborline is a Next.js application with separate modules for identity, planning, order handling, and provider access. The public walkthrough runs the same exact-decimal calculation used by the planning module. Rent edits stay in the browser, and the sample can be reset at any time.

The allowance is the available balance minus outstanding commitments within the planning horizon and the selected buffer, floored at zero. When planned expenses exceed the balance, the calculator also reports the shortfall. In the private data model, review terms reference the calculation and its policy revision so the application can detect a changed plan.

### Reviewer workflow

```mermaid
flowchart LR
    Demo["Public demo"] --> Rent["Change sample rent"]
    Rent --> Allowance["Recalculate allowance"]
    Allowance --> Review["Inspect saved review"]
    Demo --> Listing["Open Gateway listing"]
    Listing --> Catalog["Server reads public catalog"]
    Catalog -->|Valid listing| Details["Show listing and UTC check time"]
    Catalog -->|Read fails| Unavailable["Show listing unavailable"]
```

| Component | Role |
| --- | --- |
| **Public demo** | Next.js and React render the fictional plan, saved review, and receipt examples. Tailwind CSS and scoped styles define the public interface. |
| **Planning engine** | TypeScript and decimal.js calculate the allowance and shortfall from available cash, outstanding commitments within the horizon, and the selected buffer. |
| **Gateway listing** | A server-side, credential-free `GET /v1/gateway/assets` reads the True Markets public catalog. Harborline validates the selected listing before showing it. |
| **Private account and order modules** | Supabase Auth, PostgreSQL, and Drizzle support the account-owned data model. Automated tests exercise approval, dispatch, recovery, and reconciliation with fixtures. |
| **Deployment and CI** | Vercel serves the public demo. GitHub Actions checks the Node 24 build, contracts, PostgreSQL migrations and isolation, browser flow, and lockfile dependencies. |

### Data model

These diagrams show the core planning and order-review tables in the private application. The public demo and catalog listing run independently of PostgreSQL.

#### Accounts and planning

```mermaid
erDiagram
    PROFILES ||..o| GATEWAY_ACCOUNTS : owns
    GATEWAY_ACCOUNTS ||--o| PLANNING_POLICIES : configures
    PLANNING_POLICIES ||..o{ COMMITMENTS : groups
    GATEWAY_ACCOUNTS ||..o{ BALANCE_SNAPSHOTS : records
    GATEWAY_ACCOUNTS ||..o{ CALCULATION_SNAPSHOTS : owns
    BALANCE_SNAPSHOTS ||..o{ CALCULATION_SNAPSHOTS : informs
    PROFILES {
        uuid auth_user_id PK
    }
    GATEWAY_ACCOUNTS {
        uuid id PK
        uuid owner_id FK, UK
        int policy_revision
    }
    PLANNING_POLICIES {
        uuid account_id PK, FK
        int horizon_days
        numeric additional_buffer
    }
    COMMITMENTS {
        uuid id PK
        uuid account_id FK
        numeric amount
        date due_date
    }
    BALANCE_SNAPSHOTS {
        uuid id PK
        uuid account_id FK
        numeric available
    }
    CALCULATION_SNAPSHOTS {
        uuid id PK
        uuid account_id FK
        uuid balance_snapshot_id FK
        int policy_revision
    }
```

#### Order review and approval

```mermaid
erDiagram
    GATEWAY_ACCOUNTS ||..o{ INVESTMENT_INTENTS : owns
    CALCULATION_SNAPSHOTS o|..o{ INVESTMENT_INTENTS : informs
    INVESTMENT_INTENTS ||..o{ ORDER_REVIEWS : has
    ORDER_REVIEWS ||..o| ORDER_APPROVALS : authorizes

    INVESTMENT_INTENTS {
        uuid id PK
        uuid account_id FK
        uuid calculation_id FK
        string state
    }
    ORDER_REVIEWS {
        uuid id PK
        uuid intent_id FK
        int revision
        numeric maximum_debit
    }
    ORDER_APPROVALS {
        uuid id PK
        uuid intent_id FK
        int review_revision FK
        string terms_hash
    }
```

Composite foreign keys tie stored calculations, balances, and reviews to their owning account. An approval references the exact review through `(intent_id, review_revision)`. See the [Drizzle schema](src/server/db/schema.ts) and [SQL migrations](drizzle/) for row-level security, constraints, and the remaining execution and settlement tables.

### Repository structure

```text
harborline/
├── src/
│   ├── app/                        # Next.js pages and route handlers
│   │   ├── demo/                   # Public walkthrough and Gateway listing
│   │   ├── (planning)/             # Private planning pages
│   │   ├── (investing)/            # Asset, review, and activity pages
│   │   └── api/                    # Server route handlers
│   ├── features/
│   │   ├── accounts/                # Account ownership and provisioning
│   │   ├── demo/                    # Sample data and interactive walkthrough
│   │   ├── identity/                # Authentication and session handling
│   │   ├── market-data/             # Catalog and balance service contracts
│   │   ├── orders/                  # Review, approval, recovery, and receipts
│   │   └── planning/                # Allowance calculation and persistence
│   ├── integrations/truemarkets/    # Gateway transport and response contracts
│   └── server/db/                   # Drizzle database schema
├── drizzle/                         # Versioned PostgreSQL migrations
├── scripts/                         # Migration and verification utilities
├── tests/                           # Unit, contract, PostgreSQL, and browser tests
├── docs/                            # Architecture decisions, evidence, and runbooks
└── .github/workflows/               # CI and dependency audit
```

## Run locally

Use **Node.js 24** and **pnpm 11.8.0**. If you use nvm, run `nvm use` from the repository root to select the version in `.nvmrc`.

```bash
git clone https://github.com/AdeshDeshmukh/harborline.git
cd harborline
pnpm install --frozen-lockfile
APP_MODE=demo pnpm dev
```

Open [http://localhost:3000/demo](http://localhost:3000/demo). The walkthrough needs no database, wallet, or API key. The listing page needs outbound access to True Markets. The [environment example](.env.example) and [operations guide](docs/operations.md) cover the separate private environment.

### Verification

```bash
pnpm lint
pnpm exec next typegen
pnpm typecheck
pnpm test:provider
pnpm test:gateway
pnpm build
pnpm exec playwright install --only-shell chromium
pnpm test:browser
```

The provider and Gateway test commands use offline fixtures. Run `pnpm test:db` against a disposable local `harborline_test` PostgreSQL database with `TEST_DATABASE_URL` and `TEST_DATABASE_DISPOSABLE=true`. The database suite resets its test schemas. See the [CI workflow](.github/workflows/checks.yml) for the reference setup.

## Engineering notes

- [Product and architecture plan](harborline-product-and-architecture-plan.md) describes the roadmap and design trade-offs.
- [Allowance calculation](docs/allowance-calculation.md) documents the formula, precision, and how due dates determine which commitments count.
- [Gateway integration evidence](docs/evidence/integration-proof.md) records the observed catalog response and the remaining pilot verification.
- [Order approval](docs/order-approval.md) and [order recovery](docs/order-recovery.md) explain how the fixture-backed lifecycle handles changed terms and uncertain outcomes.
- [Contributing](CONTRIBUTING.md) describes development, testing, and pull request conventions.

## License

[Apache License 2.0](LICENSE)
