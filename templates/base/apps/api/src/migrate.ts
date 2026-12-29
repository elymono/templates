// src/migrate.ts — Apply Drizzle migrations.
//
// `elymono migrate` first runs drizzle-kit generate (based on
// packages/db/drizzle.config.ts) and then runs this entry.

import { resolve } from 'node:path'
import { createDatabase, runMigrations } from '@stack/db'

const database = createDatabase()
try {
  await runMigrations(database.db, resolve(import.meta.dir, '../drizzle'))
  console.log('[migrate] migrations applied')
} finally {
  database.close()
}
