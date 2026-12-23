import { defineConfig } from 'vite';

// The port the backend's CORS_ORIGINS and the website's DASHBOARD_URL expect.
export default defineConfig({ server: { port: 5173, strictPort: true }, preview: { port: 5173, strictPort: true } });
