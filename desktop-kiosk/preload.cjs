const { contextBridge, ipcRenderer } = require("electron");

// This exposes a secure 'window.electronAPI' object to your React app
contextBridge.exposeInMainWorld("electronAPI", {
    printTicket: (ticketData) => ipcRenderer.send("print-ticket", ticketData),
});
