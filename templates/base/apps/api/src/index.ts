// src/index.ts — Process entry.
//
// Owns everything that only makes sense for a running process: starting the
// HTTP server, handling termination signals and releasing resources.

import { LOGGER_KEY, type Logger } from '@elysia-stack/logger'
import { createApp } from './app.js'

const app = createApp()

try {
  // listen() loads and validates the configuration, sorts modules, registers
  // providers, mounts routes, runs onInit hooks, then binds the HTTP server
  // to server.port / server.host from the merged configuration.
  await app.listen()
} catch (err) {
  console.error('[app] failed to start:', err)
  process.exit(1)
}

// Application-level logger, resolved from the container once the app is ready.
const logger = app.container.get(LOGGER_KEY) as Logger

let shuttingDown = false

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return
  shuttingDown = true

  logger.info(`[app] ${signal} received, shutting down`)

  // close() runs module onClose hooks in reverse order, stops Elysia and
  // disposes the container, releasing every provider that implements the
  // dispose protocol.
  await app.close()

  process.exit(0)
}

process.on('SIGINT', () => {
  void shutdown('SIGINT')
})

process.on('SIGTERM', () => {
  void shutdown('SIGTERM')
})
