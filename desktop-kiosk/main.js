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

// FIX: Prevent double-printing during hot-reloads by clearing old listeners first
ipcMain.removeAllListeners("print-ticket");

ipcMain.on("print-ticket", (event, ticketData) => {
    if (!printWindow) {
        printWindow = new BrowserWindow({ show: false });
    }

    // ULTRA COMPACT LAYOUT
    const receiptHTML = `
    <html>
      <head>
        <style>
          @page { margin: 0; }
          body {
            font-family: 'Arial', sans-serif;
            text-align: center;
            margin: 0;
            padding: 0 4mm; /* Tightened horizontal leeway */
            width: 70mm;
            color: #000;
            line-height: 1; /* Maximum compression */
          }
          .header {
            text-align: left;
            font-size: 13px;
            font-weight: 900;
            text-transform: uppercase;
            border-bottom: 1px solid #000;
            padding-bottom: 2px;
            margin-bottom: 2px;
          }
          .dept {
            font-size: 14px;
            font-weight: bold;
            text-transform: uppercase;
            margin-bottom: 2px;
          }
          .ticket {
            font-size: 40px; /* Reduced to save height */
            font-weight: 900;
            margin: 0;
            letter-spacing: -1px;
          }
          .footer {
            margin-top: 2px;
            border-top: 1px solid #000;
            padding-top: 2px;
          }
          .date-row {
            display: flex;
            justify-content: space-between;
            font-size: 8px; /* Extremely small but readable */
            font-weight: bold;
            margin-bottom: 2px;
          }
          .msg {
            font-size: 7px; /* Crushed the Please Wait text */
            font-weight: bold;
            margin-top: 2px;
          }
          .tagalog {
            font-style: italic;
            display: block;
          }
          .cut-line {
            margin-top: 6px; /* Pulled the cut line way up */
            border-top: 1px dashed #000;
            width: 100%;
            position: relative;
          }
          .scissor {
            position: absolute;
            top: -9px;
            left: 0;
            background: #fff;
            padding-right: 4px;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <!-- Strictly Dynamic Title -->
        <div class="header">${ticketData.rhu_name}</div>
        <div class="dept">${ticketData.department}</div>

        <div class="ticket">${ticketData.ticket_number}</div>

        <div class="footer">
            <div class="date-row">
                <span>${new Date().toLocaleDateString("en-US", { timeZone: "Asia/Manila", month: "short", day: "numeric", year: "numeric" })}</span>
                <span>${new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Manila" })}</span>
            </div>
            <div class="msg">
              PLEASE WAIT FOR YOUR NUMBER TO BE DISPLAYED.<br/>
              <span class="tagalog">Maghintay na matawag ang inyong numero.</span>
            </div>
        </div>

        <div class="cut-line">
            <span class="scissor">✂</span>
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
