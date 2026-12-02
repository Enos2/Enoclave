// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/config.js
// Purpose : The one place that knows where the API lives. API_BASE comes from
//           the build-time variable VITE_API_URL (for example
//           https://api.example.com in production) and defaults to
//           http://localhost:5000 for development. A trailing slash is removed.
//           The web app and the API must be on the SAME SITE (for example
//           app.example.com and api.example.com) because the login cookie is
//           SameSite=Strict.
// =============================================================================
export const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

// File: client/src/lib/config.js
// End of file