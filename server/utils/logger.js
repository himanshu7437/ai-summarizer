/**
 * Structured logger utility
 * Consistent [Service] prefix format with log levels
 */

const LEVELS = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 }
const CURRENT_LEVEL = LEVELS[process.env.LOG_LEVEL?.toUpperCase()] ?? LEVELS.DEBUG

const timestamp = () => new Date().toISOString()

const format = (level, service, message, meta) => {
  const base = `${timestamp()} [${level}] [${service}] ${message}`
  if (meta && Object.keys(meta).length > 0) {
    return `${base} ${JSON.stringify(meta)}`
  }
  return base
}

/**
 * Create a scoped logger for a specific service
 * @param {string} service - Service name (e.g. 'Firestore', 'Pinecone')
 * @returns {{ debug, info, warn, error }}
 */
export const createLogger = (service) => ({
  debug: (msg, meta) => {
    if (CURRENT_LEVEL <= LEVELS.DEBUG) console.debug(format('DEBUG', service, msg, meta))
  },
  info: (msg, meta) => {
    if (CURRENT_LEVEL <= LEVELS.INFO) console.log(format('INFO', service, msg, meta))
  },
  warn: (msg, meta) => {
    if (CURRENT_LEVEL <= LEVELS.WARN) console.warn(format('WARN', service, msg, meta))
  },
  error: (msg, meta) => {
    if (CURRENT_LEVEL <= LEVELS.ERROR) {
      // If meta contains an Error object, extract message + stack
      if (meta instanceof Error) {
        console.error(format('ERROR', service, msg, { error: meta.message, stack: meta.stack }))
      } else {
        console.error(format('ERROR', service, msg, meta))
      }
    }
  },
})

export default createLogger
