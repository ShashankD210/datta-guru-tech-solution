#!/usr/bin/env bash
set -Eeuo pipefail

repo_default="$(git config --get remote.origin.url 2>/dev/null || true)"
branch_default="$(git branch --show-current 2>/dev/null || echo main)"
dry_run=false
upgrade=false
for argument in "$@"; do
  case "$argument" in
    --dry-run) dry_run=true ;;
    --upgrade) upgrade=true ;;
    --help|-h)
      echo 'Usage: deployment/on-premises/install.sh [--dry-run] [--upgrade]'
      echo '  --dry-run  Validate SSH, OS, resources, tools, and outbound access only.'
      echo '  --upgrade  Update an existing environment directory instead of refusing it.'
      exit 0
      ;;
    *) echo "Unknown option: $argument" >&2; exit 1 ;;
  esac
done
echo 'Datta Guru Tech Solution on-premises installer'
echo 'Target: Debian or Ubuntu server reachable over SSH'
echo 'Requirement: SSH key authentication and passwordless sudo'
echo
read -r -p 'Remote server IP or hostname: ' remote_host
read -r -p 'SSH username [root]: ' ssh_user
ssh_user="${ssh_user:-root}"
read -r -p 'SSH port [22]: ' ssh_port
ssh_port="${ssh_port:-22}"
read -r -p 'Environment (development/preproduction/production) [production]: ' app_env
app_env="${app_env:-production}"
read -r -p "Git repository URL [${repo_default}]: " repo_url
repo_url="${repo_url:-$repo_default}"
read -r -p "Git branch [${branch_default}]: " repo_branch
repo_branch="${repo_branch:-$branch_default}"
read -r -p 'Application port [10000]: ' app_port
app_port="${app_port:-10000}"

case "$app_env" in
  development|preproduction|production) ;;
  *) echo 'Invalid environment.' >&2; exit 1 ;;
esac
[[ "$remote_host" =~ ^[A-Za-z0-9._:-]+$ ]] || { echo 'Invalid server address.' >&2; exit 1; }
[[ "$ssh_port" =~ ^[0-9]+$ ]] || { echo 'SSH port must be numeric.' >&2; exit 1; }
[[ "$app_port" =~ ^[0-9]+$ ]] || { echo 'Application port must be numeric.' >&2; exit 1; }
[[ -n "$repo_url" ]] || { echo 'Repository URL is required.' >&2; exit 1; }

ssh_args=(-o BatchMode=yes -o ConnectTimeout=10 -p "$ssh_port")
echo "Checking SSH access to ${remote_host}..."
ssh "${ssh_args[@]}" "${ssh_user}@${remote_host}" 'test "$(id -u)" = 0 || sudo -n true'
echo 'Installing the selected environment on the remote server...'
ssh "${ssh_args[@]}" "${ssh_user}@${remote_host}" \
  "APP_ENV=$(printf '%q' "$app_env") REPO_URL=$(printf '%q' "$repo_url") REPO_BRANCH=$(printf '%q' "$repo_branch") APP_PORT=$(printf '%q' "$app_port") DRY_RUN=$(printf '%q' "$dry_run") UPGRADE=$(printf '%q' "$upgrade") bash -s" <<'REMOTE_INSTALLER'
set -Eeuo pipefail
if [[ "$(id -u)" -ne 0 ]]; then exec sudo -n -- bash -s; fi
. /etc/os-release
case "${ID:-}" in ubuntu|debian) ;; *) echo "Unsupported OS: ${ID:-unknown}; Debian or Ubuntu is required." >&2; exit 1 ;; esac

command -v systemctl >/dev/null || { echo 'systemd is required.' >&2; exit 1; }
command -v curl >/dev/null || { echo 'curl is required.' >&2; exit 1; }
if command -v sudo >/dev/null 2>&1; then
  postgres_command=(sudo -u postgres)
else
  command -v runuser >/dev/null || { echo 'sudo or runuser is required for PostgreSQL administration.' >&2; exit 1; }
  postgres_command=(runuser -u postgres --)
fi
free -m | awk 'NR == 2 && $2 < 1024 { print "At least 1 GiB RAM is recommended." > "/dev/stderr"; exit 1 }'
df -Pk / | awk 'NR == 2 && $4 < 5242880 { print "At least 5 GiB free disk space is required." > "/dev/stderr"; exit 1 }'
curl --fail --silent --head --max-time 15 https://deb.nodesource.com/ >/dev/null
curl --fail --silent --head --max-time 15 https://www.postgresql.org/ >/dev/null
if [[ "$DRY_RUN" == true ]]; then
  echo 'Dry run passed: SSH, OS, systemd, resources, and required outbound HTTPS checks are available.'
  exit 0
fi

apt-get update
apt-get install -y ca-certificates curl git openssl gnupg postgresql-common
if ! command -v node >/dev/null 2>&1 || [[ "$(node --version | cut -d. -f1)" != v22 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
if ! command -v psql >/dev/null 2>&1 || ! psql --version | grep -q ' 16\.'; then
  install -d -m 0755 /etc/apt/keyrings
  curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc -o /etc/apt/keyrings/postgresql.asc
  echo "deb [signed-by=/etc/apt/keyrings/postgresql.asc] https://apt.postgresql.org/pub/repos/apt ${VERSION_CODENAME}-pgdg main" > /etc/apt/sources.list.d/pgdg.list
  apt-get update
  apt-get install -y postgresql-16 postgresql-client-16
fi
systemctl enable --now postgresql
app_dir="/opt/datta-guru-tech-solution-${APP_ENV}"
id -u datta-guru >/dev/null 2>&1 || useradd --system --home-dir /opt --shell /usr/sbin/nologin datta-guru
if [[ -e "$app_dir" ]]; then
  if [[ "$UPGRADE" != true || ! -e "${app_dir}/.git" ]]; then
    echo "Refusing to overwrite ${app_dir}; use --upgrade for an existing Git checkout." >&2
    exit 1
  fi
  runuser -u datta-guru -- git -C "$app_dir" fetch origin "$REPO_BRANCH"
  runuser -u datta-guru -- git -C "$app_dir" checkout "$REPO_BRANCH"
  runuser -u datta-guru -- git -C "$app_dir" pull --ff-only origin "$REPO_BRANCH"
else
  install -d -o datta-guru -g datta-guru -m 0755 "$app_dir"
  runuser -u datta-guru -- git clone --branch "$REPO_BRANCH" --single-branch "$REPO_URL" "$app_dir"
fi
cd "$app_dir"
runuser -u datta-guru -- npm ci
runuser -u datta-guru -- npm run build:previews

db_name="datta_guru_${APP_ENV}"
db_user="datta_guru_${APP_ENV}"
db_password="$(openssl rand -hex 32)"
rate_limit_salt="$(openssl rand -hex 32)"
"${postgres_command[@]}" psql --set ON_ERROR_STOP=1 <<SQL
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '${db_user}') THEN
    CREATE ROLE ${db_user} LOGIN PASSWORD '${db_password}';
  ELSE
    ALTER ROLE ${db_user} WITH LOGIN PASSWORD '${db_password}';
  END IF;
END
\$\$;
SQL
if ! "${postgres_command[@]}" psql -tAc "SELECT 1 FROM pg_database WHERE datname = '${db_name}'" | grep -q 1; then "${postgres_command[@]}" createdb --owner="$db_user" "$db_name"; fi

install -d -m 0755 -o root -g root /etc/datta-guru
database_ssl=false
database_ca=''
if [[ "$APP_ENV" != development ]]; then
  database_ssl=true
  database_ca='/etc/datta-guru/postgres-ca.crt'
  if [[ ! -f "$database_ca" ]]; then
    openssl req -new -x509 -nodes -days 3650 -subj '/CN=localhost' -keyout /etc/datta-guru/postgres-ca.key -out "$database_ca"
    chown postgres:postgres /etc/datta-guru/postgres-ca.key "$database_ca"
    chmod 0600 /etc/datta-guru/postgres-ca.key
    chmod 0644 "$database_ca"
  fi
  "${postgres_command[@]}" psql --set ON_ERROR_STOP=1 <<SQL
ALTER SYSTEM SET ssl = 'on';
ALTER SYSTEM SET ssl_cert_file = '${database_ca}';
ALTER SYSTEM SET ssl_key_file = '/etc/datta-guru/postgres-ca.key';
SQL
  systemctl restart postgresql
fi

cat > /etc/datta-guru/${APP_ENV}.env <<EOF
APP_ENV=${APP_ENV}
PORT=${APP_PORT}
DATABASE_URL=postgresql://${db_user}:${db_password}@localhost:5432/${db_name}
DATABASE_SSL=${database_ssl}
DATABASE_SSL_CA=${database_ca}
RATE_LIMIT_SALT=${rate_limit_salt}
EOF
chown root:datta-guru /etc/datta-guru/${APP_ENV}.env
chmod 0640 /etc/datta-guru/${APP_ENV}.env
cat > /etc/systemd/system/datta-guru-${APP_ENV}.service <<EOF
[Unit]
Description=Datta Guru Tech Solution (${APP_ENV})
After=network-online.target postgresql.service
Wants=network-online.target
[Service]
Type=simple
User=datta-guru
Group=datta-guru
WorkingDirectory=${app_dir}
EnvironmentFile=/etc/datta-guru/${APP_ENV}.env
ExecStart=/usr/bin/node --env-file=/etc/datta-guru/${APP_ENV}.env render-server.js
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable datta-guru-${APP_ENV}.service
systemctl restart datta-guru-${APP_ENV}.service
if ! curl --retry 10 --retry-delay 2 --fail --silent http://127.0.0.1:${APP_PORT}/healthz >/dev/null; then
  systemctl --no-pager --full status datta-guru-${APP_ENV}.service || true
  echo 'Installation completed, but the health check failed.' >&2
  exit 1
fi
echo "Datta Guru Tech Solution ${APP_ENV} is healthy on port ${APP_PORT}."
REMOTE_INSTALLER
echo 'Installation finished successfully.'
