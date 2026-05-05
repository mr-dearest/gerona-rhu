// desktop-staff/preload.cjs
const { contextBridge, ipcRenderer, webFrame } = require("electron");

window.addEventListener("wheel", (e) => {
    if (e.ctrlKey) {
        const currentZoom = webFrame.getZoomFactor();
        if (e.deltaY > 0) {
            webFrame.setZoomFactor(Math.max(currentZoom - 0.1, 0.5));
        } else {
            webFrame.setZoomFactor(Math.min(currentZoom + 0.1, 3.0));
        }
    }
});

contextBridge.exposeInMainWorld("electronAPI", {
    onConnectionFailed: (callback) =>
        ipcRenderer.on("connection-failed", callback),
    saveIp: (ip) => ipcRenderer.send("save-ip", ip),

    zoomIn: () => ipcRenderer.send("zoom-in"),
    zoomOut: () => ipcRenderer.send("zoom-out"),
    resetZoom: () => ipcRenderer.send("reset-zoom"),
});
