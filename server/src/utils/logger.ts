type LogLevel = 'info' | 'warn' | 'error'

function log(level: LogLevel, message: string, meta?: unknown): void {
  const output = meta === undefined ? `[${level}] ${message}` : `[${level}] ${message} ${JSON.stringify(meta)}`
  if (level === 'error') {
    process.stderr.write(`${output}\n`)
  } else {
    process.stdout.write(`${output}\n`)
  }
}

export const logger = {
  info: (message: string, meta?: unknown) => log('info', message, meta),
  warn: (message: string, meta?: unknown) => log('warn', message, meta),
  error: (message: string, meta?: unknown) => log('error', message, meta),
}
