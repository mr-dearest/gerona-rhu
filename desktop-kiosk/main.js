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
        // Set the app icon to the new RHULogo[cite: 3]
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

// Ensure the print-ticket logic is self-contained to avoid "not defined" errors[cite: 3]
ipcMain.on("print-ticket", (event, ticketData) => {
    if (!printWindow) {
        printWindow = new BrowserWindow({ show: false });
    }

    // Updated template: Dynamic header, removed "Your Number", added "Displayed", and fixed scissor line[cite: 3]
    const receiptHTML = `
    <html>
      <head>
        <style>
          @page { margin: 0; }
          body {
            font-family: 'Arial', sans-serif;
            text-align: center;
            margin: 0;
            padding: 0 5mm;
            width: 70mm;
            color: #000;
            line-height: 1.0;
          }
          .header {
            text-align: left;
            font-size: 13px;
            font-weight: 900;
            text-transform: uppercase;
            border-bottom: 1px solid #000;
            padding: 4px 0 2px 0;
            margin-bottom: 4px;
          }
          .dept {
            font-size: 16px;
            font-weight: bold;
            text-transform: uppercase;
            margin-bottom: 4px;
          }
          .ticket {
            font-size: 42px;
            font-weight: 900;
            margin: 5px 0;
            line-height: 1;
          }
          .footer {
            font-size: 9px;
            margin-top: 4px;
            border-top: 1px solid #000;
            padding-top: 4px;
          }
          .date-row {
            display: flex;
            justify-content: space-between;
            font-size: 9px;
            margin-bottom: 4px;
          }
          .tagalog {
            font-style: italic;
            display: block;
            margin-top: 2px;
          }
          .cut-line {
            margin-top: 12px;
            border-top: 1px dashed #000;
            width: 100%;
            position: relative;
          }
          .scissor {
            position: absolute;
            top: -10px;
            left: 0;
            background: #fff;
            padding-right: 5px;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="header">${ticketData.rhu_name || "Gerona RHU II"}</div>
        <div class="dept">${ticketData.department}</div>
        <div class="ticket">${ticketData.ticket_number}</div>
        <div class="footer">
            <div class="date-row">
                <span>${new Date().toLocaleDateString("en-US", { timeZone: "Asia/Manila", month: "short", day: "numeric", year: "numeric" })}</span>
                <span>${new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Manila" })}</span>
            </div>
            <div>
              PLEASE WAIT FOR YOUR NUMBER TO BE DISPLAYED OR CALLED.
              <span class="tagalog">Mangyaring maghintay na i-display o tawagin ang inyong numero.</span>
            </div>
        </div>
        <div class="cut-line">
            <span class="scissor">✂</span>
        </div>
      </body>
    </html>
    `;

    // Load and print the ticket[cite: 3]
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
