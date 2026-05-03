// desktop-kiosk/preload.cjs
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
    printTicket: (ticketData) => ipcRenderer.send("print-ticket", ticketData),

    onConnectionFailed: (callback) =>
        ipcRenderer.on("connection-failed", callback),
    saveIp: (ip) => ipcRenderer.send("save-ip", ip),
});
