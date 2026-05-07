//desktop-kiosk\main.js
const { app, BrowserWindow, ipcMain, Menu } = require("electron");
const path = require("path");
const fs = require("fs");

let mainWindow;
let printWindow;

const configPath = path.join(
    app.getPath("userData"),
    "kiosk-server-config.json",
);

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1024,
        height: 768,
        autoHideMenuBar: true,
        icon: path.join(app.getAppPath(), "public", "images", "QueueLogo.png"),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, "preload.cjs"),
        },
    });

    const menuTemplate = [
        {
            label: "Edit",
            submenu: [
                { role: "undo" },
                { role: "redo" },
                { type: "separator" },
                { role: "cut" },
                { role: "copy" },
                { role: "paste" },
                { role: "selectAll" },
            ],
        },
        {
            label: "Settings",
            submenu: [
                {
                    label: "Change Server IP",
                    accelerator: "CmdOrCtrl+Shift+I",
                    click: () => {
                        if (fs.existsSync(configPath)) {
                            fs.unlinkSync(configPath);
                        }
                        mainWindow.loadFile(
                            path.join(__dirname, "settings.html"),
                        );
                    },
                },
                { type: "separator" },
                { role: "quit", label: "Exit Kiosk" },
            ],
        },
        {
            label: "View",
            submenu: [
                { role: "reload" },
                { role: "forceReload" },
                { type: "separator" },
                { role: "resetZoom" },
                { role: "zoomIn" },
                { role: "zoomOut" },
                { type: "separator" },
                { role: "togglefullscreen" },
            ],
        },
    ];
    mainWindow.setMenu(Menu.buildFromTemplate(menuTemplate));

    const loadServer = (ip) => {
        const serverUrl = `http://${ip}:8000/kiosk`;
        let loaded = false;

        mainWindow
            .loadURL(serverUrl)
            .then(() => {
                loaded = true;
            })
            .catch((err) => {
                loaded = true;
                if (!mainWindow.isDestroyed()) {
                    mainWindow
                        .loadFile(path.join(__dirname, "settings.html"))
                        .then(() => {
                            setTimeout(
                                () =>
                                    mainWindow.webContents.send(
                                        "connection-failed",
                                        ip,
                                    ),
                                800,
                            );
                        });
                }
            });

        setTimeout(() => {
            if (!loaded && !mainWindow.isDestroyed()) {
                mainWindow.webContents.stop();
                mainWindow
                    .loadFile(path.join(__dirname, "settings.html"))
                    .then(() => {
                        setTimeout(
                            () =>
                                mainWindow.webContents.send(
                                    "connection-failed",
                                    ip,
                                ),
                            800,
                        );
                    });
            }
        }, 8000);
    };

    if (fs.existsSync(configPath)) {
        try {
            const config = JSON.parse(fs.readFileSync(configPath));
            loadServer(config.ip);
        } catch (e) {
            mainWindow.loadFile(path.join(__dirname, "settings.html"));
        }
    } else {
        mainWindow.loadFile(path.join(__dirname, "settings.html"));
    }

    ipcMain.on("save-ip", (event, ip) => {
        fs.writeFileSync(configPath, JSON.stringify({ ip }));
        loadServer(ip);
    });
}

ipcMain.removeAllListeners("print-ticket");

ipcMain.on("print-ticket", (event, ticketData) => {
    if (!printWindow) {
        printWindow = new BrowserWindow({ show: false });
    }

    const typeBadge =
        ticketData.type === "Priority"
            ? `<div style="font-size: 16px; font-weight: 900; border: 2px solid #000; display: inline-block; padding: 2px 8px; margin-bottom: 5px;">PRIORITY</div>`
            : `<div style="font-size: 12px; font-weight: bold; margin-bottom: 5px;">REGULAR</div>`;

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
            line-height: 1;
          }
          .header {
            text-align: left;
            font-size: 11px;
            font-weight: 900;
            text-transform: uppercase;
            border-bottom: 1px solid #000;
            padding-bottom: 2px;
            margin-bottom: 2px;
          }
          .dept {
            font-size: 13px;
            font-weight: bold;
            text-transform: uppercase;
            margin-bottom: 5px;
          }
          .ticket {
            font-size: 40px;
            font-weight: 900;
            margin: 0;
            letter-spacing: -1px;
          }
          .footer {
            border-top: 1px solid #000;
            padding-top: 2px;
            margin-top: 5px;
          }
          .date-row {
            display: flex;
            justify-content: space-between;
            font-size: 8px;
            font-weight: bold;
            margin-bottom: 2px;
          }
          .msg {
            font-size: 8px;
            font-weight: bold;
            margin-top: 2px;
          }
          .tagalog {
            font-style: italic;
            display: block;
            margin-top: 0px;
            font-size: 7px;
          }
          .cut-line {
            margin-top: 8px;
            border-top: 1px dashed #000;
            width: 100%;
            position: relative;
          }
          .scissor {
            position: absolute;
            top: -8px;
            left: 0;
            background: #fff;
            padding-right: 4px;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="header">${ticketData.rhu_name || "GERONA QUEUE SYSTEM"}</div>
        <div class="dept">${ticketData.department || ""}</div>

        ${typeBadge}

        <div class="ticket">${ticketData.ticket_number}</div>

        <div class="footer">
            <div class="date-row">
                <span>${new Date().toLocaleDateString("en-US", { timeZone: "Asia/Manila", month: "short", day: "numeric", year: "numeric" })}</span>
                <span>${new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Manila" })}</span>
            </div>
            <div class="msg">
              PLEASE WAIT FOR YOUR NUMBER TO BE CALLED.<br/>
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

    printWindow.webContents.once("did-finish-load", () => {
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
