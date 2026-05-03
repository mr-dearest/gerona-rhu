// desktop-staff/preload.cjs
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
    onConnectionFailed: (callback) =>
        ipcRenderer.on("connection-failed", callback),
    saveIp: (ip) => ipcRenderer.send("save-ip", ip),
});
