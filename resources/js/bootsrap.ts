import axios from "axios";

// Attach axios to the window object so Laravel can use it globally
(window as any).axios = axios;

// This header is required for Laravel to accept our Kiosk button clicks safely
(window as any).axios.defaults.headers.common["X-Requested-With"] =
    "XMLHttpRequest";
