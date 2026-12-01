const { app, BrowserWindow, ipcMain } = require("electron");
const updater = require("./updater");

ipcMain.handle("update:check", () => updater.check());
ipcMain.handle("update:install", () => updater.install());

const path = require("path");

// keeps user data localized to the app folder
const dataDir = process.env.PORTABLE_EXECUTABLE_DIR
    ? path.join(process.env.PORTABLE_EXECUTABLE_DIR, "data")
    : app.getPath("userData");
process.env.DB_PATH ??= path.join(dataDir, "game_collection.db");

const { startServer, stopServer } = require("./backend/index");

let server;
let quitting = false;

async function createWindow() {
    console.log("Starting server...");
    server = await startServer(0);              // 0 = pick any free port
    const port = server.address().port;

    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false
        }
    });
    win.webContents.once("did-finish-load", () => {
        console.log(`App is running on http://127.0.0.1:${port}`);
    });
    win.loadURL(`http://127.0.0.1:${port}/menu.html`);

    // development live updates
    if (!app.isPackaged) {
        const fs = require("fs");
        const path = require("path");
        let timer;
        fs.watch(path.join(__dirname, "frontend"), { recursive: true }, () => {
            clearTimeout(timer);                                  // editors fire several events per save
            timer = setTimeout(() => win.webContents.reloadIgnoringCache(), 100);
        });
    }
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => app.quit());

app.on("before-quit", async (event) => {
    if (quitting) return;
    event.preventDefault();
    quitting = true;
    if (server) await stopServer(server);
    console.log("Shutdown complete.");
    app.quit();
});