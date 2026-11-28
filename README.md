# AgriNexus

**Agricultural Intelligence & Farm Operations Platform**

AgriNexus is a multi-tenant agricultural operations platform foundation for organizing farms and plots, planning crop seasons, recording crop-stage events, coordinating field tasks and capturing field observations. It is built as a TypeScript MERN monorepo: a React web client, an Express REST API and MongoDB persistence.

> Bring farm records, crop-season planning and field execution into one tenant-aware operational workspace.

AgriNexus is an independent software project. It does not claim official integration with government agricultural registries, live weather providers, farm equipment, or scientifically validated agronomic predictions.

## Project status

**The identity, farm/plot registry, crop-season and field-operations milestones are merged into `main`.** The current web client is an illustrative dashboard shell; it is not yet connected to the operational APIs. PR #6, which proposes additional crop-season lifecycle transition hardening, remains open and is not part of `main`.

| Area | Status on `main` | Delivered scope |
| --- | --- | --- |
| Monorepo foundation | Implemented | React/Vite web app, Express/TypeScript API, MongoDB/Mongoose configuration, environment validation, health endpoint, workspace scripts and CI |
| Identity & tenancy | Implemented | Registration/login, bcrypt password hashing, short-lived access JWTs, rotating opaque refresh sessions, organization membership and tenant context |
| Farm & plot registry | Implemented | Tenant-scoped farm/plot CRUD, role permissions, unique codes, bounded pagination and concurrent farm-area allocation safeguards |
| Crop seasons & lifecycle | Implemented | Tenant-scoped crop season planning, operator-entered yield fields and chronological append-only crop-stage events |
| Field operations | Implemented | Field task scheduling, assignment, checklist validation, lifecycle transitions and actor-attributed task event history |
| Field observations | Implemented | Append-oriented plot observations with optional numeric measurements and coordinate pairs |
| Additional agricultural domains | Roadmap | Harvest execution, produce traceability, quality/custody, buyer orders, inventory, equipment, weather integrations and AI insights |

A delivered API domain does not mean every workflow is represented in the web client. Review the domain documents for exact implementation details and limitations.

## Who AgriNexus is for

- **Farm owners and agricultural organizations** maintaining a shared, tenant-scoped farm and plot register.
- **Farm and operations managers** planning crop seasons and coordinating field work.
- **Field agents** receiving assigned tasks, completing checklists and recording observations.
- **Operations administrators** managing organization access and reviewing operational activity.

## Core capabilities on `main`

### Identity and organization tenancy

- Register a user, create an initial organization, establish an owner membership and create a session.
- Login and retrieve active organization memberships.
- bcrypt password hashing with 12 rounds; password hashes are excluded from normal user queries.
- HS256 access JWTs with a default 15-minute lifetime.
- High-entropy opaque refresh tokens; only SHA-256 hashes are persisted.
- Refresh rotation atomically claims the previous session before issuing its replacement.
- HttpOnly, SameSite=Strict refresh cookie scoped to `/api/v1/auth`; Secure in production.
- Organization context is selected using `X-Organization-Id`, then verified against an active membership for the authenticated user.
- Server-side role permissions: `owner`, `admin`, `manager`, `field_agent` and `viewer`.

**Current hardening boundary:** registration creates user, organization, membership and refresh session as separate writes. Production rollout should make this workflow transactional. Email verification, password reset, MFA, device/session administration and organization invitations are not included.

### Farm and plot registry

- Tenant-scoped farm records and farm-specific plot records.
- Farm codes are unique within an organization; plot codes are unique within a farm and organization.
- Farm and plot create, read, update and paginated list endpoints.
- Descriptive details include area in hectares, location, soil, irrigation and current crop fields.
- Location coordinates are validated as latitude/longitude ranges.
- Farm `allocatedAreaHectares` is maintained through conditional MongoDB updates when plot area is reserved or released, protecting capacity from concurrent API writes.
- Deletion is not exposed; status changes preserve records that may be referenced by operational history.
- Server-side role permissions restrict write operations; hiding frontend controls is not treated as an authorization boundary.

### Crop seasons and lifecycle events

- Associate a crop and optional variety with an organization-owned farm and plot.
- Record season name, start date, expected harvest date, lifecycle status and operator-entered yield targets/actual harvest values.
- Validate that the selected active plot belongs to the selected farm and tenant.
- Filter and paginate seasons by farm, plot and status.
- Record crop stages such as land preparation, sowing, transplanting, germination, vegetative growth, flowering, fruiting, harvesting and post-harvest.
- Stage events are append-only through the API; timestamps must be after the season start and strictly later than the latest recorded event.
- No event update/delete endpoint is exposed.

Yield targets and actual harvest values are recordkeeping fields supplied by operators. They are not model-generated forecasts or scientifically validated estimates.

### Field operations

- Create farm/plot/crop-season scoped tasks for irrigation, soil sampling, crop scouting, fertilization, weeding, harvest preparation and equipment checks.
- Assign tasks to active managers or field agents; viewers cannot receive assignments.
- Each task receives a tenant-unique human-readable task code.
- Priorities: low, normal, high and urgent.
- Scheduled/due windows are validated; due time cannot precede scheduled time.
- Optional required checklist items support completion prerequisites.
- Validated transitions: planned → assigned/cancelled; assigned → in progress/cancelled; in progress → blocked/completed/cancelled; blocked → in progress/cancelled.
- Completion requires all required checklist items and a completion note.
- Actor-attributed events preserve assignment, status and checklist changes.
- Filtered/paginated task queue and task event-history endpoints.

### Field observations

- Record observations against an active farm and plot, optionally linked to a crop season.
- Observation types: crop health, soil moisture, irrigation, weather, growth stage and soil sample.
- Store observed time, summary, notes, optional numeric measurement/unit, optional latitude/longitude pair and recorder identity.
- Future observations and incomplete coordinate pairs are rejected.
- Records are append-oriented; no edit/delete endpoint is exposed.

These records capture user-entered observations, not diagnoses, agronomic recommendations or validated scientific measurements.

## Illustrative dashboard gallery

The original SVG concepts below show possible workflows and information hierarchy. **They are documentation mockups, not screenshots of a deployed application.** All farm names, counts, dates, measurements, chart values and statuses are synthetic examples. The current web client is an illustrative dashboard shell; these mockups do not imply that every depicted view is implemented or connected to the API.

### 1. Agricultural operations overview

<p><img src="docs/readme-dashboard/01-agricultural-operations-overview.svg" alt="Illustrative AgriNexus agricultural operations overview with synthetic metrics" width="100%"/></p>

### 2. Farm and plot registry

<p><img src="docs/readme-dashboard/02-farm-and-plot-registry.svg" alt="Illustrative tenant-scoped farm and plot registry" width="100%"/></p>

### 3. Crop season planning

<p><img src="docs/readme-dashboard/03-crop-season-planning.svg" alt="Illustrative crop season planning dashboard" width="100%"/></p>

### 4. Crop lifecycle timeline

<p><img src="docs/readme-dashboard/04-crop-lifecycle-timeline.svg" alt="Illustrative append-only crop lifecycle event timeline" width="100%"/></p>

### 5. Field operations work queue

<p><img src="docs/readme-dashboard/05-field-operations-work-queue.svg" alt="Illustrative field operations work queue" width="100%"/></p>

### 6. Field task checklist

<p><img src="docs/readme-dashboard/06-field-task-checklists.svg" alt="Illustrative field task checklist and completion workflow" width="100%"/></p>

### 7. Field observation log

<p><img src="docs/readme-dashboard/07-field-observation-log.svg" alt="Illustrative append-oriented field observation log" width="100%"/></p>

### 8. Organization and access

<p><img src="docs/readme-dashboard/08-organization-and-access.svg" alt="Illustrative organization membership and role permissions" width="100%"/></p>

### 9. Field activity and priority

<p><img src="docs/readme-dashboard/09-field-activity-and-priority.svg" alt="Illustrative field task priority and scheduling view" width="100%"/></p>

### 10. Yield planning and harvest

<p><img src="docs/readme-dashboard/10-yield-planning-and-harvest.svg" alt="Illustrative operator-entered crop yield planning fields" width="100%"/></p>

### 11. Agricultural network insights

<p><img src="docs/readme-dashboard/11-agricultural-network-insights.svg" alt="Illustrative operational coverage and future intelligence concepts" width="100%"/></p>

### 12. Platform governance and roadmap

<p><img src="docs/readme-dashboard/12-platform-governance-and-roadmap.svg" alt="Illustrative AgriNexus capability delivery and roadmap overview" width="100%"/></p>

## Architecture

AgriNexus is structured as a **modular monorepo**. The API is organized around business capabilities; the web client is a React single-page application; MongoDB is the authoritative store for tenant-owned operational records.

```text
AgriNexus/
├── apps/
│   ├── api/
│   │   └── src/
│   │       ├── auth/              # Authentication, tenancy and permissions
│   │       ├── config/            # Environment and structured logging
│   │       ├── organizations/     # Organization endpoints
│   │       ├── farms/             # Farm and plot registry
│   │       ├── crops/             # Crop season and stage events
│   │       ├── field/             # Field tasks, observations and rules
│   │       ├── models/            # Mongoose models
│   │       └── lib/               # HTTP and async route helpers
│   └── web/src/                   # React + TypeScript dashboard shell
├── docs/                          # Architecture and domain documentation
├── .github/workflows/             # GitHub Actions CI
├── docker-compose.yml             # Local MongoDB service
├── package.json                   # npm workspaces and root scripts
└── tsconfig.base.json
```

**Request flow:** React client → versioned REST API (`/api/v1`) → security middleware, authentication, organization membership and permission checks → domain routes/services → MongoDB.

Tenant-owned queries must use the organization context resolved from the authenticated user's active membership. A client-provided organization ID is a context selector, not proof of authorization.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite |
| Backend | Node.js 22+, Express 4, TypeScript |
| Database | MongoDB, Mongoose 8 |
| Validation | Zod |
| Authentication | bcryptjs, jose (JWT), opaque refresh sessions |
| API security | Helmet, CORS allow-list, express-rate-limit, request-size limits |
| Logging | Pino, pino-http |
| Data fetching / UI | TanStack Query, Axios, React Router |
| Charts / icons | Recharts, lucide-react |
| CI | GitHub Actions, Node.js 22 |

## Getting started

### Prerequisites

- Node.js 22 or later
- npm 10 or later
- MongoDB 7+ (local, Docker or managed deployment)

### 1. Clone and install

```bash
git clone https://github.com/matiur25580/AgriNexus.git
cd AgriNexus
npm install
```

### 2. Configure the API

```bash
cp apps/api/.env.example apps/api/.env
```

Set a unique, high-entropy `ACCESS_TOKEN_SECRET` of at least 32 characters. Do not commit real credentials.

### 3. Configure the web client

```bash
cp apps/web/.env.example apps/web/.env
```

Adjust `VITE_API_BASE_URL` if your API is not running at the default local address.

### 4. Start MongoDB and the development servers

```bash
docker compose up -d mongodb
npm run dev
```

- Web client: `http://localhost:5173`
- API health: `http://localhost:4000/api/v1/health`

The API health route reports service status. It is not a full dependency-readiness or end-to-end health check.

## Environment variables

The committed example files are the source of truth.

**API — `apps/api/.env.example`**

| Variable | Purpose | Default |
| --- | --- | --- |
| `NODE_ENV` | Runtime mode | `development` |
| `PORT` | API port | `4000` |
| `API_PREFIX` | Versioned API prefix | `/api/v1` |
| `MONGODB_URI` | MongoDB connection URI | Local AgriNexus database |
| `WEB_ORIGIN` | Allowed web origin for credentialed CORS | `http://localhost:5173` |
| `LOG_LEVEL` | Pino log level | `info` |
| `ACCESS_TOKEN_SECRET` | Access-token signing secret | Development placeholder; replace |
| `ACCESS_TOKEN_TTL` | Access-token lifetime | `15m` |
| `REFRESH_TOKEN_TTL_DAYS` | Refresh-session lifetime in days | `30` |
| `REFRESH_COOKIE_NAME` | Refresh cookie name | `agrinexus_refresh` |

**Web — `apps/web/.env.example`**

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | API base URL exposed to the browser | `http://localhost:4000/api/v1` |

Only put public configuration in `VITE_` variables. Never expose signing secrets or database credentials to browser code.

## API surface

All API paths use the configured prefix (default `/api/v1`).

| Base path | Purpose | Reference |
| --- | --- | --- |
| `/health` | API liveness/status response | [Application setup](apps/api/src/app.ts) |
| `/auth` | Register, login, refresh, logout and current identity | [Identity & tenancy](docs/identity-and-tenancy.md) |
| `/organizations` | List/create organizations and resolve organization context | [Identity & tenancy](docs/identity-and-tenancy.md) |
| `/farms` | Farm CRUD and paginated listing | [Farm & plot registry](docs/farm-and-plot-registry.md) |
| `/plots` | Plot detail and update endpoints | [Farm & plot registry](docs/farm-and-plot-registry.md) |
| `/farms/:farmId/plots` | List/create plots within a farm | [Farm & plot registry](docs/farm-and-plot-registry.md) |
| `/crop-seasons` | Crop-season CRUD and stage event timeline | [Crop lifecycle & seasons](docs/crop-lifecycle-and-seasons.md) |
| `/field/operations` | Task queue, assignment, status and checklist | [Field operations](docs/field-operations-and-observations.md) |
| `/field/observations` | Query and record field observations | [Field operations](docs/field-operations-and-observations.md) |

All tenant domain routes require authentication, a verified organization context and the relevant server-side permission. Consult the linked documentation for exact methods, schemas, filters and transition rules.

## Security and tenant isolation

Implemented safeguards include:

- bcrypt password hashing and short-lived signed access tokens.
- Hashed refresh-token persistence and atomic refresh rotation.
- HttpOnly, SameSite=Strict refresh cookie; Secure in production.
- Dedicated authentication rate limiting and global API rate limiting.
- Helmet, credentialed CORS restricted to configured `WEB_ORIGIN`, and bounded JSON/form request bodies.
- Active membership resolution and role-based permission checks on tenant routes.
- Organization-scoped farm, plot, crop-season, task and observation queries.
- Zod validation and Mongoose indexes/validators for domain constraints.
- Append-oriented crop-stage, field-task event and observation records.

**Production hardening still required:** transactional registration, transactional outbox/concurrency coverage for field task events, email verification, password reset, MFA, session/device management, organization invitations, independent security review, deployment/backup/restore runbooks, monitoring and incident response. External integrations (weather, object storage, Redis, realtime events and AI providers) are not configured as live services in the current implementation.

## Testing and quality checks

Run from the repository root:

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run format:check
```

- API tests use Vitest.
- The web workspace test command is configured with `--passWithNoTests`; this means it may succeed without frontend test files.
- CI runs Node.js 22, dependency installation, type-check, tests and build on pushes and pull requests for configured branches.
- `npm run format:check` checks Prettier formatting locally; it is not currently a step in the shown CI workflow.

A configured workflow is not proof that a particular commit has passed. Check the GitHub Actions run associated with the commit you intend to evaluate.

## Roadmap

The following are product direction, not claims about completed functionality:

- Harvest execution, yield capture workflows and post-harvest operations.
- Produce lots, quality checks, custody events and farm-to-market traceability.
- Buyer collaboration, orders and supply-chain workflows.
- Inventory, equipment and operating-cost management.
- Weather-provider adapters, environmental data ingestion and realtime updates.
- Satellite imagery, AI crop-health scoring and predictive analytics—subject to scientific validation, explainability and safe operating boundaries.
- Evidence/document storage, offline field synchronization and notifications.

See [docs/architecture.md](docs/architecture.md) for intended module boundaries and integration principles.

## Engineering documentation

- [Architecture overview](docs/architecture.md)
- [Identity and organization tenancy](docs/identity-and-tenancy.md)
- [Farm and plot registry](docs/farm-and-plot-registry.md)
- [Crop lifecycle and season management](docs/crop-lifecycle-and-seasons.md)
- [Field operations and observations](docs/field-operations-and-observations.md)
- [CI workflow](.github/workflows/ci.yml)
- [API environment example](apps/api/.env.example)
- [Web environment example](apps/web/.env.example)

## Contributing

Use a focused branch, keep changes within the relevant domain, add tests for expected and failure paths (especially tenant isolation, permission checks and concurrent writes), update the relevant domain documentation and environment examples, and never commit secrets or personal/farm data. Do not present mockup metrics as real measurements or agronomic advice.

## License

This project is currently described by its README as source-available for portfolio and demonstration purposes; no formal open-source license is declared. Add an explicit license before accepting external contributions or permitting redistribution.
