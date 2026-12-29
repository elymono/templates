import { fileURLToPath } from 'node:url'
import { defineConfig } from 'drizzle-kit'

// Paths are resolved from this file so `elymono migrate` (which runs
// drizzle-kit from the project root) and manual runs from packages/db
// generate the same output.
export default defineConfig({
  dialect: 'sqlite',
  schema: fileURLToPath(new URL('./src/schema/index.ts', import.meta.url)),
  out: fileURLToPath(new URL('../../apps/api/drizzle', import.meta.url)),
  dbCredentials: {
    url: process.env.DATABASE_URL ?? fileURLToPath(new URL('../../data/app.db', import.meta.url)),
  },
})
