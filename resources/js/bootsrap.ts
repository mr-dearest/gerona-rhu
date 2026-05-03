//resources\js\bootsrap.ts
import axios from "axios";
import Echo from "laravel-echo";
import Pusher from "pusher-js";

(window as any).axios = axios;
(window as any).axios.defaults.headers.common["X-Requested-With"] =
    "XMLHttpRequest";

(window as any).Pusher = Pusher;

(window as any).Echo = new Echo({
    broadcaster: "reverb",
    key: import.meta.env.VITE_REVERB_APP_KEY,
    wsHost: import.meta.env.VITE_REVERB_HOST,
    wsPort: import.meta.env.VITE_REVERB_PORT ?? 8080,
    wssPort: import.meta.env.VITE_REVERB_PORT ?? 8080,
    forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? "https") === "https",
    enabledTransports: ["ws", "wss"],
});
