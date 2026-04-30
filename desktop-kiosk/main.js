import { app, BrowserWindow, ipcMain } from "electron";
import path from "path";
import { fileURLToPath } from "url";

// Setup paths for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SERVER_URL = "http://127.0.0.1:8000/kiosk";
let mainWindow;
let printWindow; // A hidden window just for formatting the receipt

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1024,
        height: 768,
        autoHideMenuBar: true,
        icon: path.join(app.getAppPath(), "public", "logo.png"),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, "preload.cjs"), // <--- Attach the bridge here
        },
    });

    mainWindow.loadURL(SERVER_URL);

    mainWindow.webContents.on("did-fail-load", () => {
        setTimeout(() => {
            if (mainWindow) mainWindow.loadURL(SERVER_URL);
        }, 3000);
    });
}

// Listen for the print command from React
ipcMain.on("print-ticket", (event, ticketData) => {
    // Create a hidden window to render the receipt HTML
    if (!printWindow) {
        printWindow = new BrowserWindow({ show: false });
    }

    // HTML Template tailored for a standard 58mm Thermal Printer
    const receiptHTML = `
    <html>
      <head>
        <style>
          @page { margin: 0; }
          body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            text-align: center;
            margin: 0;
            padding: 10px;
            width: 58mm; /* Standard thermal printer width */
          }
          .header { font-size: 14px; font-weight: bold; margin-bottom: 5px; }
          .dept { font-size: 16px; margin-bottom: 5px; text-transform: uppercase; border-bottom: 1px dashed #000; padding-bottom: 5px; }
          .ticket { font-size: 42px; font-weight: 900; margin: 10px 0; }
          .footer { font-size: 12px; margin-top: 10px; border-top: 1px dashed #000; padding-top: 5px; }
          .date { font-size: 10px; margin-top: 5px; }
        </style>
      </head>
      <body>
        <div class="header">Gerona RHU</div>
        <div class="dept">${ticketData.department}</div>
        <div class="ticket">${ticketData.ticket_number}</div>
        <div class="footer">Please wait for your number to be called.</div>
        <div class="date">${new Date().toLocaleString()}</div>
      </body>
    </html>
  `;

    // Load the HTML into the hidden window
    printWindow.loadURL(
        `data:text/html;charset=utf-8,${encodeURIComponent(receiptHTML)}`,
    );

    // Once it loads, send it to the default printer silently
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
