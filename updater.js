const { app } = require("electron");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");
const { Readable } = require("stream");
const { pipeline } = require("stream/promises");

const REPO = "jayneen/collection-management-system";
const ASSET = /^CollectionManagementSystem.*\.exe$/;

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
param($New, $Target, $DataDir)
$log = Join-Path $env:TEMP 'collection-update.log'
"start New=$New Target=$Target" | Out-File $log
$moved = $false
for ($i = 0; $i -lt 60 -and -not $moved; $i++) {
    try { Move-Item -LiteralPath $New -Destination $Target -Force -ErrorAction Stop; $moved = $true }
    catch { "attempt $i failed: $($_.Exception.Message)" | Out-File $log -Append; Start-Sleep -Seconds 1 }
}
if ($moved) {
    $db = Join-Path $DataDir 'game_collection.db'
    if (Test-Path $db) {
        $bk = Join-Path $DataDir 'backups'
        New-Item -ItemType Directory -Force -Path $bk | Out-Null
        Copy-Item $db (Join-Path $bk 'game_collection-backup.db') -Force
    }
    "moved, relaunching" | Out-File $log -Append
    Start-Process -FilePath $Target
}
`;

async function install() {
    const exePath = process.env.PORTABLE_EXECUTABLE_FILE;   // set by the portable launcher
    if (!exePath) throw new Error("Updating only works from the portable build.");
    if (!latest) throw new Error("Check for updates first.");

    const dir = path.dirname(exePath);
    const newExe = path.join(dir, "CollectionManagementSystem-update.exe");

    try {
        const res = await fetch(latest.url);
        if (!res.ok) throw new Error(`Download failed (${res.status})`);
        await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(newExe));
    } catch (err) {
        fs.rmSync(newExe, { force: true });
        throw err;
    }

    const script = path.join(os.tmpdir(), "collection-update.ps1");
    fs.writeFileSync(script, SCRIPT);

    const q = s => `"${s}"`;   // quote paths so spaces don't split them
    const child = spawn(
        "cmd.exe",
        ["/c", "start", '""', "powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass",
            "-WindowStyle", "Hidden",
            "-File", q(script), q(newExe), q(exePath), q(path.join(dir, "data"))],
        { detached: true, stdio: "ignore", windowsVerbatimArguments: true, windowsHide: true }
    );

    child.on("spawn", () => {
        child.unref();
        app.quit();
    });
}

module.exports = { check, install };