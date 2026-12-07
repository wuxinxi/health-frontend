#!/usr/bin/env bash
# Run on the Linux server via SSH; see docs/frontend-deployment.md for the argument contract.
set -Eeuo pipefail

if (( $# != 7 )); then
  echo 'Usage: deploy-frontend.sh DEPLOY_PATH ARCHIVE RELEASE_DIR RELEASE_ID HEALTHCHECK_URL NGINX_BIN NGINX_PID_PATH' >&2
  exit 2
fi

deploy_path=${1%/}
archive=$2
release_dir=$3
release_id=$4
healthcheck_url=${5%/}
nginx_bin=$6
nginx_pid_path=$7
[[ "$deploy_path" == /* && -n "$deploy_path" && "$deploy_path" != / ]]
[[ "$archive" =~ ^\.frontend-[0-9]+-[0-9]+\.tgz$ ]]
[[ "$release_dir" =~ ^dist-[0-9A-Za-z][0-9A-Za-z.+-]*$ ]]
[[ "$release_id" =~ ^[0-9a-f]+-[0-9]+-[0-9]+$ ]]
[[ "$healthcheck_url" =~ ^https?:// ]]
[[ "$nginx_bin" == /* && -f "$nginx_bin" && -x "$nginx_bin" ]] || {
  echo 'FRONTEND_NGINX_BIN must name an executable Nginx file, not its installation directory.' >&2
  exit 1
}
[[ "$nginx_pid_path" == /* && -f "$nginx_pid_path" && -r "$nginx_pid_path" ]] || {
  echo 'FRONTEND_NGINX_PID_PATH must name a readable PID file, not a directory.' >&2
  exit 1
}

for command in flock tar curl cmp mktemp ps awk sort sleep; do
  command -v "$command" > /dev/null
done
cd -- "$deploy_path"
[[ "$(pwd -P)" != / ]]

# The server lock also protects against deployments from other runners or repositories.
exec 9> .frontend-deploy.lock
flock -w 120 9
test -f "$archive"
staging=$(mktemp -d "$PWD/.frontend-deploy.XXXXXX")
backup_attempted=0
activation_attempted=0
committed=0
previous_probe=index.html
nginx_command=("$nginx_bin")
if (( EUID != 0 )); then
  nginx_command=(sudo -n "$nginx_bin")
fi

# Require the configured master and exclude draining workers from the generation check.
active_workers() {
  local processes
  # Separate -o options prevent some ps personalities from treating later columns as a header.
  processes=$(ps -ww -e -o pid= -o ppid= -o args=) || return 1
  awk -v master="$1" '
    $1 == master && $3 == "nginx:" && $4 == "master" && $5 == "process" { found = 1 }
    $2 == master && $3 == "nginx:" && $4 == "worker" && $5 == "process" && $6 != "is" { print $1 }
    END { if (!found) exit 1 }
  ' <<< "$processes" | sort -n
}

# Signal delivery alone is insufficient: require a stable, entirely new worker generation.
reload_nginx() {
  local master before workers previous='' worker fresh attempt
  "${nginx_command[@]}" -t || return 1
  master=$(cat -- "$nginx_pid_path") || return 1
  [[ "$master" =~ ^[1-9][0-9]*$ ]] || return 1
  before=$(active_workers "$master") || return 1
  [[ -n "$before" ]] || return 1
  "${nginx_command[@]}" -s reload || return 1
  for ((attempt=0; attempt<20; attempt++)); do
    [[ "$(cat -- "$nginx_pid_path")" == "$master" ]] || return 1
    workers=$(active_workers "$master") || return 1
    fresh=1
    for worker in $workers; do
      if [[ $'\n'"$before"$'\n' == *$'\n'"$worker"$'\n'* ]]; then
        fresh=0
      fi
    done
    if [[ -n "$workers" ]] && (( fresh == 1 )) && [[ "$workers" == "$previous" ]]; then
      return 0
    fi
    previous=$workers
    sleep 0.5
  done
  echo 'Nginx reload was not confirmed within 10 seconds; rolling back.' >&2
  return 1
}

verify_site() {
  curl --fail --silent --show-error --noproxy '*' \
    --connect-timeout 3 --max-time 10 -H 'Cache-Control: no-cache' \
    "$healthcheck_url/$2?deployment=$release_id" -o "$staging/http-response.txt" || return 1
  cmp -s "$1" "$staging/http-response.txt"
}

# EXIT covers command failures and handled SSH/runner interruption signals.
# File restoration precedes reload so a broken Nginx configuration cannot block rollback.
finish() {
  local status=$?
  local result=not_changed
  trap - EXIT
  # An SSH disconnect can close both log pipes; logging must not abort restoration.
  trap '' HUP INT TERM PIPE
  set +e
  if (( committed == 1 )); then
    result=success
  elif (( backup_attempted == 1 )) && [[ -d dist.bak ]]; then
    echo 'Deployment failed; restoring the previous dist.' >&2
    if [[ -e dist ]]; then
      if ! mv -T -- dist "$staging/failed-dist"; then
        echo 'ROLLBACK FAILED: could not move the failed dist; dist.bak is preserved.' >&2
        echo 'DEPLOY_RESULT=rollback_failed'
        exit 1
      fi
    fi
    if ! mv -T -- dist.bak dist; then
      echo "ROLLBACK FAILED: dist.bak and $staging are preserved for manual recovery." >&2
      echo 'DEPLOY_RESULT=rollback_failed'
      exit 1
    fi
    if reload_nginx && verify_site "$staging/previous-response.txt" "$previous_probe"; then
      echo 'Previous dist restored; Nginx reload and HTTP recovery verified.' >&2
      result=rolled_back
    else
      echo 'Previous dist restored, but rollback reload failed or HTTP recovery could not be verified; check Nginx.' >&2
      result=rollback_unverified
    fi
    status=1
  elif (( activation_attempted == 1 )) && [[ -d dist ]]; then
    if ! mv -T -- dist "$staging/failed-dist"; then
      echo 'DEPLOY_RESULT=rollback_failed'
      exit 1
    fi
    echo 'First deployment failed; removed the new dist. No previous dist existed.' >&2
    result=first_deploy_failed
    status=1
  fi
  printf 'DEPLOY_RESULT=%s\n' "$result"
  rm -rf -- "$staging"
  rm -f -- "$archive"
  exit "$status"
}
trap finish EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM
trap 'exit 141' PIPE

tar -xzf "$archive" -C "$staging" --no-same-owner --no-same-permissions
test -s "$staging/$release_dir/index.html"
printf '%s\n' "$release_id" > "$staging/expected-deployment.txt"
cmp -s "$staging/expected-deployment.txt" "$staging/$release_dir/__deployment.txt"
# Nginx must be able to traverse files even when the SSH user's umask is restrictive.
chmod -R a+rX "$staging/$release_dir"

for directory in dist dist.bak; do
  if [[ -L "$directory" || ( -e "$directory" && ! -d "$directory" ) ]]; then
    echo "$directory must be a real directory, not a symlink or file." >&2
    exit 1
  fi
done
"${nginx_command[@]}" -t
master_pid=$(cat -- "$nginx_pid_path") || {
  echo 'Could not read the Nginx master PID from FRONTEND_NGINX_PID_PATH.' >&2
  exit 1
}
[[ "$master_pid" =~ ^[1-9][0-9]*$ ]] || {
  echo 'FRONTEND_NGINX_PID_PATH must contain exactly one positive numeric Nginx master PID.' >&2
  exit 1
}
initial_workers=$(active_workers "$master_pid") || {
  echo 'The Nginx master from FRONTEND_NGINX_PID_PATH was not found in ps output; check for a stale or incorrect PID file and confirm Nginx is running.' >&2
  exit 1
}
test -n "$initial_workers" || {
  echo 'The configured Nginx master has no visible active workers; check worker processes and deployment-user process visibility.' >&2
  exit 1
}

if [[ -d dist ]]; then
  if [[ -f dist/__deployment.txt ]]; then
    previous_probe=__deployment.txt
  fi
  cp -- "dist/$previous_probe" "$staging/previous-response.txt"
  rm -rf -- dist.bak
  # Record intent before mutation; the trap inspects directories to handle either side of mv.
  backup_attempted=1
  mv -T -- dist dist.bak
fi
activation_attempted=1
mv -T -- "$staging/$release_dir" dist
reload_nginx

# A successful signal does not prove that HTTP serves the uploaded release.
verify_site "$staging/expected-deployment.txt" __deployment.txt
committed=1
echo "Deployment succeeded: $release_dir -> dist; previous dist retained as dist.bak when present."
