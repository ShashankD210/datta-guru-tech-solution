# Datta Guru Tech Solution — Enterprise Security Architecture & Defense-in-Depth Framework

This document outlines the **Security Architecture, Threat Model, Cryptographic Controls, and Compliance Posture** for the **Datta Guru Tech Solution** digital platform. 

As a specialized provider in **IT Infrastructure, Cybersecurity (VAPT), and GRC Advisory**, our systems are engineered under a **Secure-by-Design** and **Zero Trust Architecture (ZTA)** paradigm.

---

## 1. Executive Security Blueprint

The security architecture employs a **7-Layer Defense-in-Depth model** to ensure that the failure of any single protective barrier does not compromise system integrity, availability, or customer data confidentiality.

```mermaid
graph TD
    subgraph "Untrusted Zone (Public Internet)"
        Attacker["Potential Threat Actors / Bots / Scrapers"]
        Client["Legitimate Corporate Clients"]
    end

    subgraph "Layer 1: Edge & Perimeter Defense"
        EdgeDNS["DNSSEC & Anycast DNS"]
        WAF["Edge WAF & DDoS Shield (Cloudflare / Render Edge)"]
        TLS["Enforced TLS 1.3 / Strict-Transport-Security (HSTS)"]
    end

    subgraph "Layer 2: Network Segmentation & Transport Security"
        IngressProxy["Reverse Proxy / SSL Termination"]
        PrivateVPC["Isolated Private Network (No public DB ingress)"]
    end

    subgraph "Layer 3: Application Security & OWASP Top 10 Defenses"
        CSP["Content Security Policy & Frame Isolation"]
        Honeypot["Anti-Automation Honeypot Trap"]
        RateLimiter["Sliding-Window Salted IP Hash Limiter"]
        Validator["Schema & Input Sanitizer (Size & Format Guards)"]
    end

    subgraph "Layer 4: Identity, Access & Moderation"
        RBAC["Principle of Least Privilege (DB Roles)"]
        ModerationGate["Review Moderation Gate (Pending-by-Default)"]
    end

    subgraph "Layer 5: Data Security & Cryptography"
        DataTransit["Encrypted in Transit (TLS 1.3 / AES-GCM)"]
        DataRest["Encrypted at Rest (AES-256 Storage Engine)"]
        Anonymization["SHA-256 Irreversible Salted IP Pseudonymization"]
    end

    subgraph "Layer 6: DevSecOps & Supply Chain Security"
        Lockfile["Pinned Package Signatures (package-lock.json)"]
        Audit["Zero-Vulnerability Vulnerability Scanning (npm audit)"]
        EnvSecrets["Decoupled Runtime Secret Store (No Secrets in Git)"]
    end

    subgraph "Layer 7: Governance, Risk & Compliance (GRC)"
        ISO["ISO 27001:2022 ISMS Control Alignment"]
        DPDP["India Digital Personal Data Protection (DPDP) Act 2023"]
        AuditLog["Immutable Event & Query Audit Trails"]
    end

    Client --> EdgeDNS --> WAF --> TLS --> IngressProxy
    Attacker -.->|DDoS / Exploits Blocked| WAF
    IngressProxy --> CSP --> Honeypot --> RateLimiter --> Validator
    Validator --> PrivateVPC --> RBAC --> ModerationGate
    ModerationGate --> DataTransit --> DataRest
```

---

## 2. Threat Modeling & STRIDE Matrix

We perform continuous threat modeling across our system attack surface utilizing the **Microsoft STRIDE methodology**:

| Threat Category | Potential Attack Vector | Applied Countermeasure in Architecture |
|---|---|---|
| **Spoofing (Identity)** | Fake origin submissions or forged requests | Strict `Origin` and `Host` validation against incoming HTTP headers; rejection of unauthorized cross-origin POSTs with HTTP 403. |
| **Tampering (Data)** | Parameter pollution, payload injection, SQL injection | Parameterized PostgreSQL queries with typed query arguments (`$1, $2...`); strict byte-level limits (`maxBodyBytes = 8192`) preventing buffer overflows. |
| **Repudiation** | Denying an enquiry or review submission | Timestamped cryptographic references (`DG-XXXXXXXX`) paired with immutable `consent_at` UTC timestamps and environment audit metadata. |
| **Information Disclosure** | Scraping client enquiries, MIME-sniffing, data leakage | Strict `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, and public review endpoints strictly filtered by `WHERE status = 'approved'`. |
| **Denial of Service** | Form flooding, distributed bot spam, resource exhaustion | Multi-tier sliding rate limiter tracking `sha256(ip + salt)` with an hourly threshold; invisible honeypot parameter (`website`) quietly dropping automated scrapers. |
| **Elevation of Privilege** | Database takeover or unauthorized schema manipulation | Database user operates with restricted DML privileges; web application cannot alter system catalogs; secrets are injected via secure runtime environment variables. |

---

## 3. Seven Layers of Defense-in-Depth

### Layer 1: Edge & Perimeter Defense
- **TLS 1.3 Enforcement**: All connections negotiate modern cipher suites (AES-GCM / CHACHA20-POLY1305). Legacy protocols (SSLv3, TLS 1.0, TLS 1.1) are rejected at the edge.
- **HSTS (HTTP Strict Transport Security)**: Sent with `max-age=63072000; includeSubDomains; preload` to instruct browsers to never downgrade to cleartext HTTP.
- **Edge DDoS Mitigation**: High-capacity Anycast scrubbing centers absorb volumetric SYN/UDP and HTTP floods before reaching compute resources.

### Layer 2: Network Segmentation & Transport Security
- **Private Internal Network**: The PostgreSQL database runs on an internal virtual private cloud (VPC) network. Direct public internet access to port 5432 is disabled in production.
- **Secure Tunneling**: Ingress proxy-to-service communication is encrypted over private network tunnels.

### Layer 3: Application Security & OWASP Top 10 Controls
- **Content Security Policy (CSP)**:
  ```http
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests;
  ```
  Prevents Cross-Site Scripting (XSS), script injection, and clickjacking attacks.
- **Clickjacking Defense**: `X-Frame-Options: DENY` and `frame-ancestors 'none'` prevent embedding the platform in malicious iframes.
- **MIME Confusion Protection**: `X-Content-Type-Options: nosniff` forces browsers to adhere to declared Content-Types.
- **Cross-Site Request Forgery (CSRF)**: Custom JSON-only endpoints (`Content-Type: application/json`) combined with dynamic same-origin verification prevent ambient-credential CSRF exploits.

### Layer 4: Identity, Access & Moderation Controls
- **Client Review Moderation Gate**:
  - Reviews submitted by public users enter the database in a quarantined state: `status = 'pending'`.
  - The public read API (`GET /api/reviews`) explicitly filters for `WHERE status = 'approved'`.
  - Content cannot appear on the live site without authorized human administrative review.
- **Least Privilege Database User**: Application services connect using a scoped database role that does not own system administration privileges.

### Layer 5: Data Security & Cryptographic Controls
- **Salted SHA-256 IP Pseudonymization**:
  To protect user privacy under global privacy frameworks while maintaining anti-abuse protection, IP addresses are salted with a 256-bit secret salt and hashed:
  $$\text{ip\_hash} = \text{SHA-256}(\text{IP} \parallel \text{RATE\_LIMIT\_SALT})$$
  The original IP is never persisted in rate-limiting tables and cannot be reversed by third parties.
- **Encryption at Rest**: PostgreSQL volumes on Render/cloud providers utilize **AES-256** full-disk hardware encryption.
- **Zero-Storage Estimator**: The Project Cost Estimator executes entirely in the client's local browser memory. Zero user inputs or commercial sizing data are transmitted across the wire.

### Layer 6: DevSecOps & Supply Chain Security
- **Zero Third-Party Runtime Dependencies**: The core server (`render-server.js`) utilizes only Node.js native core modules (`http`, `crypto`, `fs`, `url`) and the battle-tested official PostgreSQL driver (`pg`).
- **Cryptographic Lockfile Verification**: `package-lock.json` pins exact SHA-512 package hashes to prevent dependency tampering or typosquatting attacks.
- **Pre-deployment Automated Verification**: Every build pipeline executes:
  ```bash
  npm ci && npm run build
  ```
  which runs automated syntax checks across all JavaScript files and triggers end-to-end integration tests in [`tests/render-smoke.mjs`](../tests/render-smoke.mjs) before traffic is directed to the container.

### Layer 7: Governance, Risk, & Compliance (GRC)

#### 1. ISO/IEC 27001:2022 ISMS Alignment
- **A.8.20 Network Security**: Perimeter segregation and private network DB binding.
- **A.8.24 Use of Cryptography**: TLS 1.3 in transit and AES-256 at rest.
- **A.8.28 Secure Coding**: OWASP Top 10 coding standards, parameterized queries, and strict input validation.
- **A.8.31 Separation of Development, Test, and Production Environments**: Physical database and service segregation between `datta_guru_preproduction` and `datta_guru_production`.

#### 2. India Digital Personal Data Protection (DPDP) Act 2023
- **Explicit Consent Architecture**: The consultation form enforces active opt-in consent checkboxes paired with an immutable `consent_at` timestamp before saving records.
- **Purpose Limitation**: Personal data is collected strictly to fulfill incoming consultation inquiries and is not shared with unauthorized third parties.
- **Right to Erasure & Correction**: Dedicated grievance officer email address (`shashankd2088@rediffmail.com`) is published on the website and in [`privacy.html`](../public/privacy.html).

---

## 4. Security Incident Response Playbook (SOP)

The platform adheres to the **NIST SP 800-61 Rev. 2** Computer Security Incident Handling Guide:

```mermaid
graph LR
    P1["1. Preparation"] --> P2["2. Detection & Analysis"]
    P2 --> P3["3. Containment"]
    P3 --> P4["4. Eradication"]
    P4 --> P5["5. Recovery"]
    P5 --> P6["6. Post-Incident Lessons"]
```

1. **Detection & Alerting**:
   - Automated health probes (`/healthz`) monitor database connectivity and service response.
   - Spikes in HTTP 429 (Rate Limit Exceeded) or 403 (Origin Mismatch) flag automated scanning activity.
2. **Containment**:
   - If an abusive IP or botnet bypasses rate limits, the edge firewall or Cloudflare IP Access Rules are updated to challenge (`Managed Challenge`) or drop (`Block`) traffic at the perimeter.
   - If a compromised service secret is suspected, the `RATE_LIMIT_SALT` and database credentials can be regenerated immediately via the cloud environment dashboard without modifying source code.
3. **Eradication & Recovery**:
   - Zero-downtime container rolling redeployments allow immediate deployment of security patches via GitHub commit triggers.
   - Database restore from automated daily snapshots if data corruption or unauthorized modification occurs.

---

*Author: Datta Guru Tech Solution Cybersecurity & GRC Architecture Team*  
*Associated with Aletheia Technologies Pvt Ltd & Aletheia Infotech Pvt Ltd*
