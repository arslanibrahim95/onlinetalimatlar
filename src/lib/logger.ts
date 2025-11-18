export type LogLevel = 'error' | 'warn' | 'info' | 'debug';

export interface Logger {
  error: (message: string, error?: unknown) => void;
  warn: (message: string, data?: unknown) => void;
  info: (message: string, data?: unknown) => void;
  debug: (message: string, data?: unknown) => void;
}

class SimpleLogger implements Logger {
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

  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level.toUpperCase()}] ${this.context}: ${message}`;
  }

  error(message: string, error?: unknown): void {
    if (!this.shouldLog('error')) return;
    
    console.error(this.formatMessage('error', message));
    if (error) {
      if (error instanceof Error) {
        console.error(`Error details: ${error.message}`);
        if (process.env.NODE_ENV === 'development') {
          console.error(error.stack);
        }
      } else {
        console.error('Error details:', error);
      }
    }
  }

  warn(message: string, data?: unknown): void {
    if (!this.shouldLog('warn')) return;
    
    console.warn(this.formatMessage('warn', message));
    if (data) {
      console.warn('Additional data:', data);
    }
  }

  info(message: string, data?: unknown): void {
    if (!this.shouldLog('info')) return;
    
    console.info(this.formatMessage('info', message));
    if (data) {
      console.info('Additional data:', data);
    }
  }

  debug(message: string, data?: unknown): void {
    if (!this.shouldLog('debug')) return;
    
    console.debug(this.formatMessage('debug', message));
    if (data) {
      console.debug('Additional data:', data);
    }
  }
}

export function createLogger(context: string, logLevel?: LogLevel): Logger {
  const level = logLevel || 
    (process.env.LOG_LEVEL as LogLevel) || 
    (process.env.NODE_ENV === 'development' ? 'debug' : 'info');
  
  return new SimpleLogger(context, level);
}