import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initMonitoring } from '@/lib/monitoring';

// Initialize error monitoring
initMonitoring({
    enabled: import.meta.env.PROD,
    environment: import.meta.env.MODE,
});

import { HelmetProvider } from 'react-helmet-async';

createRoot(document.getElementById("root")!).render(
    <HelmetProvider>
        <App />
    </HelmetProvider>
);
