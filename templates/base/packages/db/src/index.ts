// @stack/db — SQLite connection + Drizzle instance.
//
// Uses Bun's built-in SQLite driver. The API owns the connection lifecycle and
// closes it on shutdown; web code never opens the database directly.

import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { Database } from 'bun:sqlite'
import { drizzle } from 'drizzle-orm/bun-sqlite'
import { migrate } from 'drizzle-orm/bun-sqlite/migrator'
import * as schema from './schema/index.js'

export * from 'drizzle-orm'
export * as schema from './schema/index.js'
export type {
  Invitation,
  Membership,
  Organization,
  OrgRole,
  User,
} from './schema/index.js'

export const DB_KEY = 'db.drizzle'

export interface CreateDbOptions {
  /** Path or URL of the SQLite database file. */
  url?: string
}

export function createDatabase(options: CreateDbOptions = {}) {
  const url = options.url ?? process.env.DATABASE_URL ?? './data/app.db'
  // Make sure the directory exists before SQLite tries to create the file.
  if (url !== ':memory:' && !url.startsWith('file::memory:')) {
    mkdirSync(dirname(url), { recursive: true })
  }
  const sqlite = new Database(url)
  sqlite.exec('PRAGMA journal_mode = WAL')
  sqlite.exec('PRAGMA foreign_keys = ON')

  const db = drizzle({ client: sqlite, schema })

  return {
    db,
    sqlite,
    close: (): void => {
      sqlite.close()
    },
  }
}

export type CreateDatabaseResult = ReturnType<typeof createDatabase>
export type Db = CreateDatabaseResult['db']

export async function runMigrations(db: Db, migrationsFolder: string): Promise<void> {
  await migrate(db, { migrationsFolder })
}
