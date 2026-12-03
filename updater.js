const { app } = require("electron");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");
const { Readable } = require("stream");
const { pipeline } = require("stream/promises");

const REPO = "jayneen/collection-management-system";
const ASSET = /^CollectionManagementSystem.*\.zip$/;

let latest = null;

// Is version a newer than version b? ("1.10.0" vs "1.9.2")
function newer(a, b) {
    const pa = a.split(".").map(Number);
    const pb = b.split(".").map(Number);
    for (let i = 0; i < 3; i++) {
        const x = pa[i] || 0, y = pb[i] || 0;
        if (x !== y) return x > y;
    }
    return false;
}

async function check() {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
        headers: { "User-Agent": "collection-management-system", Accept: "application/vnd.github+json" }
    });
    if (!res.ok) throw new Error(`GitHub returned ${res.status}`);

    const rel = await res.json();
    const version = rel.tag_name.replace(/^v/, "");
    const asset = rel.assets.find(a => ASSET.test(a.name));
    const current = app.getVersion();

    latest = newer(version, current) && asset ? { version, url: asset.browser_download_url } : null;
    return { available: !!latest, version, current };
}

// Runs after the app exits: swap the exe, back up the database, relaunch.
const SCRIPT = `
param($Zip, $AppDir, $Exe, $AppPid)
Set-Location $env:TEMP
$log = Join-Path $env:TEMP 'collection-update.log'
"start Zip=$Zip AppDir=$AppDir" | Out-File $log

$stage = Join-Path $env:TEMP 'collection-update-stage'
Remove-Item $stage -Recurse -Force -ErrorAction SilentlyContinue
Expand-Archive -LiteralPath $Zip -DestinationPath $stage -Force
$src = Join-Path $stage 'CollectionManagementSystem'

Wait-Process -Id $AppPid -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1

$db = Join-Path $AppDir 'data\\game_collection.db'
if (Test-Path $db) {
    $bk = Join-Path $AppDir 'data\\backups'
    New-Item -ItemType Directory -Force -Path $bk | Out-Null
    Copy-Item $db (Join-Path $bk 'game_collection-backup.db') -Force
}

$ok = $false
for ($i = 0; $i -lt 30 -and -not $ok; $i++) {
    robocopy $src $AppDir /E /XD data /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -lt 8) { $ok = $true } else { "attempt $i failed ($LASTEXITCODE)" | Out-File $log -Append; Start-Sleep -Seconds 1 }
}
if ($ok) {
    "copied, relaunching" | Out-File $log -Append
    Remove-Item $Zip, $stage -Recurse -Force -ErrorAction SilentlyContinue
    Start-Process -FilePath (Join-Path $AppDir $Exe)
}
`;

async function install() {
    if (!app.isPackaged) throw new Error("Updating only works from the packaged app.");
    if (!latest) throw new Error("Check for updates first.");

    const exePath = process.execPath;
    const appDir = path.dirname(exePath);
    const zip = path.join(os.tmpdir(), "CollectionManagementSystem-update.zip");

    try {
        const res = await fetch(latest.url);
        if (!res.ok) throw new Error(`Download failed (${res.status})`);
        await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(zip));
    } catch (err) {
        fs.rmSync(zip, { force: true });
        throw err;
    }

    const script = path.join(os.tmpdir(), "collection-update.ps1");
    fs.writeFileSync(script, SCRIPT);

    const q = s => `"${s}"`;
    const child = spawn(
        "cmd.exe",
        ["/c", "start", '""', "powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass",
            "-WindowStyle", "Hidden", "-File", q(script),
            q(zip), q(appDir), q(path.basename(exePath)), String(process.pid)],
        { detached: true, stdio: "ignore", windowsVerbatimArguments: true, windowsHide: true }
    );

    child.on("spawn", () => { child.unref(); app.quit(); });
}

module.exports = { check, install };