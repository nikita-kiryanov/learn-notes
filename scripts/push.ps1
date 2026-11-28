$ErrorActionPreference = "Stop"

$envFile = Join-Path $PSScriptRoot ".env"
if (-not (Test-Path $envFile)) {
    Write-Error ".env file not found at $envFile"
    exit 1
}

Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*([^#\s][^=]*)=(.*)$') {
        Set-Variable -Name $Matches[1].Trim() -Value $Matches[2].Trim() -Scope Script
    }
}

foreach ($var in @("RemoteHost", "RemoteUser", "PemKey", "RemoteAppDir")) {
    if (-not (Get-Variable -Name $var -Scope Script -ErrorAction SilentlyContinue)) {
        Write-Error "Missing required .env variable: $var"
        exit 1
    }
}

$repoRoot = Split-Path $PSScriptRoot -Parent

Push-Location $repoRoot
$dirty = git status --porcelain
Pop-Location
if ($dirty) {
    Write-Warning "You have uncommitted changes that will NOT be included (git archive only packages committed content):"
    Write-Host $dirty
}

$timestamp     = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$archiveName   = "learn-notes_$timestamp.zip"
$localArchive  = Join-Path $env:TEMP $archiveName
$remoteArchive = "/tmp/$archiveName"

Write-Host "Archiving tracked files from $repoRoot (HEAD)..."
Push-Location $repoRoot
git archive --format=zip -o $localArchive HEAD
Pop-Location

Write-Host "Uploading to ${RemoteHost}:${remoteArchive}..."
scp -i $PemKey -o StrictHostKeyChecking=no $localArchive "${RemoteUser}@${RemoteHost}:${remoteArchive}"

if ($LASTEXITCODE -ne 0) {
    Write-Error "Upload failed."
    exit 1
}

Remove-Item $localArchive

$remoteStaging = "/tmp/learn-notes_deploy_$timestamp"

Write-Host "Deploying to ${RemoteAppDir} on ${RemoteHost}..."

# Extracts the archive to a staging dir, then copies only what the site
# serves -- the page, its stylesheet, the web app manifest, js/ (scripts),
# and assets/ (icons) -- into the live directory.
# Nothing else from the repo (README, scripts/) is published. The app is fully
# static, so there's no build, dependency install, or service restart; the web
# server picks up the new files immediately.
# --delete on js/ and assets/ removes files that were deleted from the repo,
# not just overwrites what's present; it's safe here because each directory
# is synced in full, never mixed with other content.
$remoteCmd = @"
set -e
mkdir -p $remoteStaging
unzip -q $remoteArchive -d $remoteStaging

sudo mkdir -p $RemoteAppDir
cd $remoteStaging
sudo cp index.html style.css manifest.webmanifest $RemoteAppDir/
sudo rsync -a --delete js/ $RemoteAppDir/js/
sudo rsync -a --delete assets/ $RemoteAppDir/assets/
cd /

rm -rf $remoteStaging $remoteArchive
"@

# The remote shell is Linux and only treats `n as a line ending, so the CRLF
# this here-string picks up from the file must be normalized to LF before
# being sent over -- otherwise each line keeps a trailing `r that corrupts
# commands and paths.
$remoteCmd = $remoteCmd -replace "`r`n", "`n"

# -t allocates a pty so sudo can prompt for a password if it isn't
# passwordless for this user -- $RemoteAppDir (under /srv/www) isn't
# writable by $RemoteUser otherwise.
ssh -t -i $PemKey -o StrictHostKeyChecking=no "${RemoteUser}@${RemoteHost}" $remoteCmd

if ($LASTEXITCODE -ne 0) {
    Write-Error "Remote deploy failed."
    exit 1
}

Write-Host "Done. Deployed to ${RemoteHost}:${RemoteAppDir}"
