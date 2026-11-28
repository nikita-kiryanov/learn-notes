#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
env_file="$script_dir/.env"

if [[ ! -f "$env_file" ]]; then
    echo "Error: .env file not found at $env_file" >&2
    exit 1
fi

while IFS='=' read -r key value; do
    [[ -z "$key" || "$key" == \#* ]] && continue
    key="$(echo "$key" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
    value="$(echo "$value" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
    export "$key=$value"
done < "$env_file"

for var in RemoteHost RemoteUser PemKey RemoteAppDir; do
    if [[ -z "${!var:-}" ]]; then
        echo "Error: Missing required .env variable: $var" >&2
        exit 1
    fi
done

repo_root="$(cd "$script_dir/.." && pwd)"

dirty="$(cd "$repo_root" && git status --porcelain)"
if [[ -n "$dirty" ]]; then
    echo "Warning: You have uncommitted changes that will NOT be included (git archive only packages committed content):" >&2
    echo "$dirty" >&2
fi

timestamp="$(date +%Y-%m-%d_%H-%M-%S)"
archive_name="learn-notes_${timestamp}.zip"
local_archive="$(printf '%s' "${TMPDIR:-/tmp}" | sed 's:/*$:/:')${archive_name}"
remote_archive="/tmp/$archive_name"

echo "Archiving tracked files from $repo_root (HEAD)..."
(cd "$repo_root" && git archive --format=zip -o "$local_archive" HEAD)

echo "Uploading to ${RemoteHost}:${remote_archive}..."
scp -i "$PemKey" -o StrictHostKeyChecking=no "$local_archive" "${RemoteUser}@${RemoteHost}:${remote_archive}"

rm "$local_archive"

remote_staging="/tmp/learn-notes_deploy_${timestamp}"

echo "Deploying to ${RemoteAppDir} on ${RemoteHost}..."

# Extracts the archive to a staging dir, then copies only what the site
# serves -- the page, its stylesheet, the web app manifest, js/ (scripts),
# and assets/ (icons) -- into the live directory.
# Nothing else from the repo (README, scripts/) is published. The app is fully
# static, so there's no build, dependency install, or service restart; the web
# server picks up the new files immediately.
# --delete on js/ and assets/ removes files that were deleted from the repo,
# not just overwrites what's present; it's safe here because each directory
# is synced in full, never mixed with other content.
remote_cmd=$(cat <<EOF
set -e
mkdir -p $remote_staging
unzip -q $remote_archive -d $remote_staging

sudo mkdir -p $RemoteAppDir
cd $remote_staging
sudo cp index.html style.css manifest.webmanifest $RemoteAppDir/
sudo rsync -a --delete js/ $RemoteAppDir/js/
sudo rsync -a --delete assets/ $RemoteAppDir/assets/
cd /

rm -rf $remote_staging $remote_archive
EOF
)

# -t allocates a pty so sudo can prompt for a password if it isn't
# passwordless for this user -- $RemoteAppDir (under /srv/www) isn't
# writable by $RemoteUser otherwise.
ssh -t -i "$PemKey" -o StrictHostKeyChecking=no "${RemoteUser}@${RemoteHost}" "$remote_cmd"

echo "Done. Deployed to ${RemoteHost}:${RemoteAppDir}"
