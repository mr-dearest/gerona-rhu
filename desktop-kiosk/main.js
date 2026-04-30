import { app, BrowserWindow } from "electron";

// This will load the Laravel application running locally
const SERVER_URL = "http://127.0.0.1:8000/kiosk";

function createWindow() {
    const mainWindow = new BrowserWindow({
        width: 1024,
        height: 768,
        autoHideMenuBar: true, // Hides the top menu for a cleaner kiosk look
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    mainWindow.loadURL(SERVER_URL);

    // Fallback: If Laravel is still booting, retry loading every 3 seconds
    mainWindow.webContents.on("did-fail-load", () => {
        setTimeout(() => {
            mainWindow.loadURL(SERVER_URL);
        }, 3000);
    });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});
