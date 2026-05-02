import { app, BrowserWindow, ipcMain } from "electron";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SERVER_URL = "http://127.0.0.1:8000/kiosk";
let mainWindow;
let printWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1024,
        height: 768,
        autoHideMenuBar: true,
        // Pointing to RHULogo.png
        icon: path.join(app.getAppPath(), "public", "images", "RHULogo.png"),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, "preload.cjs"),
        },
    });

    mainWindow.loadURL(SERVER_URL);

    mainWindow.webContents.on("did-fail-load", () => {
        setTimeout(() => {
            if (mainWindow) mainWindow.loadURL(SERVER_URL);
        }, 3000);
    });
}

ipcMain.on("print-ticket", (event, ticketData) => {
    if (!printWindow) {
        printWindow = new BrowserWindow({ show: false });
    }

    const receiptHTML = `
    <html>
      <head>
        <style>
          @page { margin: 0; }
          body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            text-align: center;
            margin: 0;
            padding: 15px;
            width: 80mm;
            color: #000;
          }
          .header {
            font-size: 20px;
            font-weight: 900;
            text-transform: uppercase;
            margin-bottom: 5px;
            border-bottom: 3px solid #000;
            padding-bottom: 10px;
          }
          .dept {
            font-size: 24px;
            font-weight: bold;
            margin-top: 10px;
            text-transform: uppercase;
            letter-spacing: 2px;
          }
          .label {
            font-size: 16px;
            font-weight: bold;
            text-transform: uppercase;
            margin-top: 20px;
          }
          .ticket {
            font-size: 72px;
            font-weight: 900;
            margin: 10px 0;
            line-height: 1;
            font-variant-numeric: tabular-nums;
          }
          .footer {
            font-size: 14px;
            margin-top: 20px;
            border-top: 3px solid #000;
            padding-top: 15px;
            text-transform: uppercase;
            font-weight: bold;
          }
          .date-row {
            display: flex;
            justify-content: space-between;
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 15px;
          }
          .cut-line {
            margin-top: 40px;
            border-top: 2px dashed #000;
            position: relative;
          }
          .cut-text {
            position: absolute;
            top: -9px;
            left: 50%;
            transform: translateX(-50%);
            background: #fff;
            padding: 0 5px;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 2px;
          }
        </style>
      </head>
      <body>
        <div class="header">Gerona<br/>Rural Health Unit</div>
        <div class="dept">${ticketData.department}</div>

        <div class="label">Your Number</div>
        <div class="ticket">${ticketData.ticket_number}</div>

        <div class="footer">
            <div class="date-row">
                <!-- Timezone locked to Asia/Manila -->
                <span>${new Date().toLocaleDateString("en-US", { timeZone: "Asia/Manila", month: "short", day: "numeric", year: "numeric" })}</span>
                <span>${new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Manila" })}</span>
            </div>
            Please wait for your<br/>number to be called.
        </div>

        <div class="cut-line">
            <span class="cut-text">✂ Cut Here ✂</span>
        </div>
      </body>
    </html>
  `;

    printWindow.loadURL(
        `data:text/html;charset=utf-8,${encodeURIComponent(receiptHTML)}`,
    );

    printWindow.webContents.on("did-finish-load", () => {
        printWindow.webContents.print(
            { silent: true, printBackground: true },
            (success, failureReason) => {
                if (!success) {
                    console.error("Print failed:", failureReason);
                }
            },
        );
    });
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});
