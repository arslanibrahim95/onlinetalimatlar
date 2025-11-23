export type LogLevel = 'error' | 'warn' | 'info' | 'debug';

export interface Logger {
  error: (message: string, error?: unknown) => void;
  warn: (message: string, data?: unknown) => void;
  info: (message: string, data?: unknown) => void;
  debug: (message: string, data?: unknown) => void;
}

class JsonLogger implements Logger {
  private context: string;
  private logLevel: LogLevel;

  constructor(context: string, logLevel: LogLevel = 'info') {
    this.context = context;
    this.logLevel = logLevel;
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: Record<LogLevel, number> = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3,
    };
    return levels[level] <= levels[this.logLevel];
  }

  private emit(level: LogLevel, message: string, data?: unknown) {
    if (!this.shouldLog(level)) return;
    const entry: Record<string, unknown> = {
      timestamp: new Date().toISOString(),
      level,
      context: this.context,
      message,
    };
    if (data !== undefined) {
      entry.data = data;
    }

    const serialized = JSON.stringify(entry);

    switch (level) {
      case 'error':
        console.error(serialized);
        break;
      case 'warn':
        console.warn(serialized);
        break;
      case 'info':
        console.info(serialized);
        break;
      default:
        console.debug(serialized);
    }
  }

  error(message: string, error?: unknown): void {
    const payload = error instanceof Error
      ? { error: error.message, stack: process.env.NODE_ENV === 'development' ? error.stack : undefined }
      : error;
    this.emit('error', message, payload);
  }

  warn(message: string, data?: unknown): void {
    this.emit('warn', message, data);
  }

  info(message: string, data?: unknown): void {
    this.emit('info', message, data);
  }

  debug(message: string, data?: unknown): void {
    this.emit('debug', message, data);
  }
}

export function createLogger(context: string, logLevel?: LogLevel): Logger {
  const level = logLevel || 
    (process.env.LOG_LEVEL as LogLevel) || 
    (process.env.NODE_ENV === 'development' ? 'debug' : 'info');
  
  return new JsonLogger(context, level);
}
