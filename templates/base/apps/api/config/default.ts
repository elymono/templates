// config/default.ts — Base configuration, always loaded.
//
// Merge priority (lowest → highest), implemented by Core's loadConfig():
//   1. Core built-in defaults      server.port = 3000, server.host = '0.0.0.0'
//   2. config/default.ts           this file
//   3. config/<NODE_ENV>.ts        environment overrides (deep-merged)
//   4. Environment variables       SERVER_PORT / SERVER_HOST (also PORT / HOST)
//   5. defineApp({ config })       programmatic overrides — not used by this template
//
// Objects are deep-merged; scalars and arrays are replaced.

export default {
  server: {
    port: 3000,
    host: '0.0.0.0',
  },

  hello: {
    greeting: 'Hello',
  },

  web: {
    /** Public origin of the web app; used for cookies and auth redirects. */
    origin: 'http://localhost:3100',
  },

  database: {
    url: './data/app.db',
  },
}
