# On-premises installation

[`install.sh`](./install.sh) installs the website on a Debian or Ubuntu server over SSH. It prompts for the remote server IP or hostname, SSH account and port, environment, repository/branch, and application port.

The operator must already have SSH key access. The SSH account must be `root` or have passwordless `sudo`; the installer never collects or stores an SSH password.

The installer installs Node.js 22, PostgreSQL 16, Git, and OpenSSL; creates an isolated database and application user; clones the selected branch; runs `npm ci` and the preview build; generates secrets on the remote host; creates `/etc/datta-guru/<environment>.env`; registers a hardened systemd service; and verifies `/healthz`.

Run it from the repository root:

```sh
chmod +x deployment/on-premises/install.sh
deployment/on-premises/install.sh
```

Run a non-mutating remote preflight first:

```sh
deployment/on-premises/install.sh --dry-run
```

To update an existing environment checkout, use `--upgrade`. The installer requires a clean Git checkout and uses a fast-forward-only update; it does not overwrite local server changes:

```sh
deployment/on-premises/install.sh --upgrade
```

The target server needs outbound HTTPS access to the Debian/Ubuntu package repositories, NodeSource, PostgreSQL’s package repository, and the Git repository. The preflight checks Debian/Ubuntu, systemd, at least 1 GiB RAM, at least 5 GiB free disk space, and outbound HTTPS. Each environment is isolated in `/opt/datta-guru-tech-solution-<environment>` with its own systemd service, so you can run the installer once for each environment on the same server. Review backups, firewall rules, DNS, reverse-proxy/TLS, and monitoring before exposing production publicly.

The installer does not automatically change firewall rules or expose the application to the public Internet. Place production behind an approved Nginx, Caddy, or equivalent reverse proxy with HTTPS, and allow only required inbound ports such as SSH and HTTPS.

For preproduction and production, the installer enables PostgreSQL TLS and stores the generated CA at `/etc/datta-guru/postgres-ca.crt`. The application reads that CA through `DATABASE_SSL_CA`; development intentionally uses local non-TLS PostgreSQL.
