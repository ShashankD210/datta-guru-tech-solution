# Datta Guru Tech Solution — System Architecture & Technical Specifications

This document outlines the end-to-end software architecture, data flow, security model, multi-environment deployment topology, and operational runbook for the **Datta Guru Tech Solution** platform. Native application source lives separately under [`mobile-application/android/`](../mobile-application/android/) and [`mobile-application/ios/`](../mobile-application/ios/); signed release packages are not yet available.

---

## 1. Executive Summary

**Datta Guru Tech Solution** is an enterprise-grade digital platform designed to showcase IT infrastructure, cybersecurity, GRC advisory, and technical staffing services. It provides client self-service tools (instant cost estimator, consultation enquiry booking, and moderated client reviews) backed by an event-driven Node.js service and an isolated PostgreSQL database tier.

---

## 2. High-Level System Architecture

```mermaid
graph TD
    Client["Client Web Browser / Native Mobile App"]

    subgraph "Edge & Network Layer"
        DNS["DNS & TLS Termination (Render Edge / On-premises Reverse Proxy)"]
        SecHeaders["Security Headers & CSP Enforcement"]
    end

    subgraph "Application Layer (Node.js 22 Runtime)"
        Router["HTTP Request Router (render-server.js)"]
        StaticServer["Static Asset Server (public/*)"]
        RateLimiter["SHA-256 Salted IP Rate Limiter"]
        Honeypot["Anti-Bot Honeypot Validator"]
        
        subgraph "API Handlers"
            EnquiryHandler["Enquiry Handler (/api/enquiries)"]
            ReviewsHandler["Reviews Handler (/api/reviews)"]
            InfoHandler["Info Handler (/api/info)"]
            HealthHandler["Health Check (/healthz)"]
        end
    end

    subgraph "Persistence Layer (PostgreSQL 16)"
        DB_Enquiries[("enquiries Table")]
        DB_Reviews[("reviews Table (Moderated)")]
        DB_Limits[("request_limits Table")]
    end

    Client -->|HTTPS / Port 443| DNS
    Client -->|GET approved reviews| ReviewsHandler
    DNS --> SecHeaders
    SecHeaders --> Router
    
    Router -->|GET Static Assets| StaticServer
    Router -->|POST API Requests| RateLimiter
    
    RateLimiter --> Honeypot
    Honeypot --> EnquiryHandler
    Honeypot --> ReviewsHandler
    Router --> InfoHandler
    Router --> HealthHandler

    EnquiryHandler -->|INSERT| DB_Enquiries
    ReviewsHandler -->|INSERT status: pending| DB_Reviews
    ReviewsHandler -->|SELECT status: approved| DB_Reviews
    RateLimiter -->|UPSERT count| DB_Limits
    HealthHandler -->|SELECT 1| DB_Enquiries
```

---

## 3. Dual-Environment Topology (Production vs. Pre-production)

The platform enforces strict physical and logical separation between **Development**, **Pre-production (Staging)**, and **Production** environments. Render deployments use independent web services and databases. On-premises deployments use separate application directories, environment files, systemd services, and PostgreSQL databases on the selected server.

```mermaid
graph LR
    subgraph "GitHub Repository (ShashankD210/datta-guru-tech-solution)"
        BranchStaging["staging branch"]
        BranchMain["main branch"]
    end

    subgraph "Pre-Production / Staging Environment"
        StageService["datta-guru-tech-preproduction (Web)"]
        StageDB[("datta-guru-tech-preproduction-db (PostgreSQL)")]
        StageURL["https://staging.dattagurutech.com"]
    end

    subgraph "Production Environment"
        ProdService["datta-guru-tech-production (Web)"]
        ProdDB[("datta-guru-tech-production-db (PostgreSQL)")]
        ProdURL["https://dattagurutech.com"]
    end

    BranchStaging -->|Auto Deploy on push| StageService
    StageService <-->|Private Network SSL| StageDB
    StageService --- StageURL

    BranchMain -->|Auto Deploy on push| ProdService
    ProdService <-->|Private Network SSL| ProdDB
    ProdService --- ProdURL
```

### Environment Configuration Matrix

| Attribute | Pre-Production (Staging) | Production (Live) |
|---|---|---|
| **Git Branch** | `staging` | `main` |
| **Service Name** | `datta-guru-tech-preproduction` | `datta-guru-tech-production` |
| **Database Name** | `datta_guru_preproduction` | `datta_guru_production` |
| **Hosting Plan** | Free Tier | Starter / Standard Tier |
| **`APP_ENV`** | `preproduction` | `production` |
| **Custom Domain** | `staging.dattagurutech.com` | `dattagurutech.com` (and `www.`) |
| **Database Persistence** | Testing / Synthetic Enquiries | High-Availability with Automated Daily Backups |
| **Sleep on Inactivity** | Yes (Free tier spins down) | Never (Continuous 24/7 Availability) |

---

## 4. Application Components & Modules

### 4.1 Frontend Layer (`public/`)
- **`index.html`**: Home page with company positioning and navigation to the standalone site pages.
- **`company.html`**, **`partners.html`**, **`clients.html`**, **`faq.html`**, and **`contact.html`**: Dedicated pages for the main navigation tabs.
- **`services.html`**: Service overview linking to 10 individual pages under **`services/`**; each detail page explains the service and its scope.
- **`privacy.html`**: Privacy notice for enquiry and review data.
- **`styles.css`**: Light & glossy design system utilizing modern CSS custom properties, backdrop blur, CSS grid, and responsive breakpoints.
- **`enquiry.js`**: Asynchronous submission controller with real-time field validation and animated status badges.
- **`reviews.js`**: Fetches approved reviews (`GET /api/reviews`) and handles submission of new feedback for moderation.

### 4.2 Application Server Layer (`render-server.js`)
- Built on Node.js native `http`, `crypto`, and `url` modules for minimal memory footprint and zero unnecessary dependencies.
- **Security Headers Applied on Every Request**:
  - `Content-Security-Policy`: Restricts script and asset origins.
  - `X-Frame-Options: DENY`: Clickjacking protection.
  - `X-Content-Type-Options: nosniff`: MIME-sniffing defense.
  - `Referrer-Policy: strict-origin-when-cross-origin`.
  - `Permissions-Policy`: Restricts camera, microphone, and geolocation.
- **`POST /api/enquiries`**:
  - Origin verification (`Origin` header matching `Host` & protocol).
  - Honeypot validation (`website` trap parameter).
  - Payload validation (Name, email format, phone, service, message length, explicit consent).
  - Rate limiting (max 5 submissions per IP per hour).
  - Reference generation (`DG-XXXXXXXX` format).
- **`GET /api/reviews`**:
  - Fetches up to 30 most recent reviews where `status = 'approved'`.
- **`POST /api/reviews`**:
  - Validates reviewer name, rating (1–5), comment length, and consent.
  - Inserts into PostgreSQL with `status = 'pending'`.
- **`GET /api/info`**:
  - Dynamically imports `src/info.js` and outputs service version and metadata.
- **`GET /healthz`**:
  - Health check endpoint queried by Render every 15–30 seconds or by the on-premises installer after systemd starts the service. Executes `SELECT 1` against PostgreSQL. Returns `200 OK` or `503 Service Unavailable`.

---

## 5. Database Architecture & Schema (`render-schema.sql`)

### 5.1 Tables Definition

#### 1. `enquiries` Table
Stores inbound prospective client consultation requests.
```sql
CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  service TEXT NOT NULL,
  message TEXT NOT NULL,
  consent_at TIMESTAMPTZ NOT NULL,
  environment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'new'
);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
```

#### 2. `reviews` Table (Moderation-Driven)
Stores customer testimonials. Only records with `status = 'approved'` are exposed via public APIs.
```sql
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL DEFAULT '',
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  consent_at TIMESTAMPTZ NOT NULL,
  environment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'pending',
  approved_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_reviews_status ON reviews(status);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at);
```

#### 3. `request_limits` Table (Sliding Rate Limiter)
Tracks request volumes using cryptographic hashes of client IPs to protect privacy while preventing denial-of-service or form spam.
```sql
CREATE TABLE IF NOT EXISTS request_limits (
  ip_hash TEXT NOT NULL,
  hour_bucket BIGINT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ip_hash, hour_bucket)
);
```

---

## 6. Review Moderation Workflow

```mermaid
sequenceDiagram
    actor Customer as Client / Reviewer
    participant Frontend as Website (reviews.js)
    participant Server as Node.js API (render-server.js)
    participant DB as PostgreSQL
    actor Admin as Datta Guru Admin

    Customer->>Frontend: Fills review form & selects 5 stars
    Frontend->>Server: POST /api/reviews
    Server->>Server: Validate payload & honeypot
    Server->>DB: INSERT review with status='pending'
    Server-->>Frontend: 201 Created ("Submitted for approval")
    Frontend-->>Customer: Shows success confirmation

    Note over DB,Admin: Review remains hidden from public view

    Admin->>DB: UPDATE reviews SET status='approved', approved_at=NOW() WHERE id='...'

    Customer->>Frontend: Reloads / visits website
    Frontend->>Server: GET /api/reviews
    Server->>DB: SELECT * FROM reviews WHERE status='approved'
    DB-->>Server: Approved records
    Server-->>Frontend: 200 OK (List of approved reviews)
    Frontend-->>Customer: Displays published review with verified badge
```

---

## 7. Security & Compliance Architecture

The application has several implemented security controls, but provider and operational controls still require verification. See the [security architecture and deployment checklist](./SECURITY_ARCHITECTURE.md) for what is implemented and what remains to be configured.

### Current application controls:
1. **Anti-Abuse Rate Limiting**: Client IP is combined with a 32+ character high-entropy salt (`RATE_LIMIT_SALT`) and hashed with SHA-256 (`sha256(ip + salt)`). This prevents rainbow-table reversibility while accurately enforcing rate limits per hour bucket.
2. **Honeypot Anti-Spam**: Invisible form fields (`website`) trap automated spam scrapers without presenting friction (such as captchas) to legitimate human users.
3. **Strict Origin Enforcement**: Cross-site request forgery (CSRF) is blocked by validating incoming `Origin` and `Host` headers.
4. **Transport Security**: Hosted database connections require TLS and certificate validation. The app emits HSTS (`max-age=31536000`); the reverse proxy's public TLS versions and hosting provider network controls must be verified separately.
5. **Review Moderation**: Submitted reviews are stored as pending and only approved reviews are returned by the public API.
6. **Database Privileges**: The app currently creates schema objects on startup, so a least-privilege runtime database role is not yet configured.

---

## 8. Operational Runbook

### 8.1 Local Development & Testing

```bash
# 1. Install dependencies
npm ci

# 2. Run automated syntax checks & smoke tests
npm test

# 3. Start local development server (requires local Postgres connection)
export DATABASE_URL="postgres://user:pass@localhost:5432/datta_guru_dev"
export RATE_LIMIT_SALT="your-super-secret-salt-with-min-24-chars"
export APP_ENV="development"
export DATABASE_SSL="false"
npm start
```

### 8.2 Live Deployment Procedure (Render)

1. Connect to [Render Dashboard](https://dashboard.render.com).
2. Click **New +** → **Blueprint**.
3. Select GitHub repository: `ShashankD210/datta-guru-tech-solution`.
4. Render parses [`render.yaml`](../render.yaml) and provisions:
   - `datta-guru-tech-production` connected to `datta_guru_production` database.
   - `datta-guru-tech-preproduction` connected to `datta_guru_preproduction` database.
5. On deployment, `npm ci && npm run build` executes all automated smoke tests before promoting the new container to live traffic.

### 8.3 On-Premises Deployment Procedure

1. Confirm the target is Debian or Ubuntu, has outbound HTTPS access, SSH key access, passwordless `sudo`, and a planned DNS/reverse-proxy/TLS configuration.
2. From the repository root, run [`deployment/on-premises/install.sh`](../deployment/on-premises/install.sh).
3. Enter the remote server IP or hostname, SSH settings, selected environment, repository branch, and application port when prompted.
4. The installer provisions Node.js 22, PostgreSQL 16, dependencies, an environment-specific database and secrets, and a systemd service.
5. Repeat the installer for other environments when required. Each environment is isolated under `/opt/datta-guru-tech-solution-<environment>`.
6. Verify `/healthz`, `/contact.html`, `/api/reviews`, PostgreSQL TLS, firewall rules, backups, logs, and the external HTTPS origin before accepting traffic.

---

*Author: Datta Guru Tech Solution Architecture & Engineering Team*  
*Associated with Aletheia Technologies Pvt Ltd & Aletheia Infotech Pvt Ltd*
