# DATTA GURU TECH SOLUTION
## Master Corporate Documentation, Security Architecture & Commercial Rate Cards (2026-2027)

---

### EXECUTIVE SUMMARY
**Datta Guru Tech Solution** is an IT Infrastructure, Cybersecurity, and Governance, Risk & Compliance (GRC) service provider operated under the leadership of **Shashank Deshpande (Founder)**. The firm operates in association with **Aletheia Technologies Pvt Ltd** and **Aletheia Infotech Pvt Ltd**.

* **Tagline:** Research, Report, Remediate
* **Corporate Location:** 407/408, A-Wing, Sagar Tech Plaza, Andheri Kurla Road, Sakinaka, Andheri (East), Mumbai 400072
* **Contact:** +91 8446008936 | shashankd2088@rediffmail.com

---

### SECTION 1: ZERO-COST LINUX HOSTING ARCHITECTURE

#### 1.1 Infrastructure Stack ($0/month CapEx & OpEx)
1. **Edge CDN & Security:** Cloudflare Free Tier (Anycast DNS, Edge SSL/TLS, DDoS Protection, Layer 7 WAF Rules).
2. **Web Hosting Options:**
   * **Option A (Static Engine):** GitHub Pages / Vercel Free Tier (Serverless CDN distribution, zero OS maintenance).
   * **Option B (Self-Hosted VPS):** Oracle Cloud Infrastructure (OCI) Always Free Tier running **AlmaLinux 9 LTS** or **Ubuntu 24.04 LTS**.
3. **SSL/TLS Certificates:** Let's Encrypt / Cloudflare Edge Certificate Authority (TLS 1.3 Enabled).

#### 1.2 Linux OS & Server Hardening Baseline
* **SSH Hardening:**
  ```bash
  # /etc/ssh/sshd_config
  Port 2284
  PermitRootLogin no
  PasswordAuthentication no
  PubkeyAuthentication yes
  ```
* **Firewall Policy (UFW):**
  ```bash
  ufw default deny incoming
  ufw default allow outgoing
  ufw allow 80/tcp
  ufw allow 443/tcp
  ufw allow 2284/tcp
  ufw enable
  ```
* **HTTP Security Headers (NGINX):**
  ```nginx
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
  add_header X-Frame-Options "DENY" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  ```

---

### SECTION 2: DATABASE SERVICE RECOMMENDATIONS ($0 INITIAL BUDGET)

| Database Option | Hosting Model | Free Tier Allocation | Best Use Case |
| :--- | :--- | :--- | :--- |
| **PostgreSQL / SQLite** | Local VPS (AlmaLinux) | Unlimited (Uses local RAM/Disk) | Local logging, system telemetry, and form submissions |
| **Neon Serverless Postgres** | Managed Cloud | 0.5 GB Storage, 10 Compute Hours/mo | Auto-scaling web apps with branching |
| **Supabase** | Managed BaaS | 2 Free Projects, 500 MB Storage | Client portals requiring built-in Auth & API |

---

### SECTION 3: COMMERCIAL RATE CARDS & SERVICE BENCHMARKS (FY 2026-27)

#### 3.1 Technical Staffing & On-Site Engineering
* **L1/L2 On-Site Engineer:** ₹20,000 – ₹35,000 / month
* **L3 Senior Network Engineer:** ₹45,000 – ₹75,000 / month
* **Infrastructure Architect:** ₹8,000 – ₹15,000 / day

#### 3.2 Cybersecurity & GRC Audit Pricing
* **CERT-In / VAPT Security Audit:** ₹75,000 – ₹1,80,000
* **ISO 27001:2022 Implementation:** ₹2,50,000 – ₹5,00,000
* **DPDP Act (India Privacy) Audit:** ₹1,50,000 – ₹3,50,000
* **vCISO Retainer (SME Tier):** ₹50,000 – ₹1,50,000 / month

---
*Document Version 1.0 - Verified & Approved for Launch*
