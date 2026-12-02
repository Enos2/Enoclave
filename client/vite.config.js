// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/vite.config.js
// Purpose : Build and dev-server configuration. Uses the official React plugin,
//           serves the app on port 5173 (strictPort: it fails instead of
//           silently picking another port, because the API only accepts
//           requests from exactly http://localhost:5173 - the CLIENT_ORIGIN
//           setting in server/.env), and builds modern JavaScript (es2022,
//           which BigInt and top-level await need) without source maps.
//           The API address is read from VITE_API_URL (default
//           http://localhost:5000); see src/lib/config.js.
// =============================================================================
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  build: { target: 'es2022', sourcemap: false },
});

// File: client/vite.config.js
// End of file