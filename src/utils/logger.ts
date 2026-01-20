type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  context: string;
  message: string;
  data?: unknown;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const LOG_STORAGE_KEY = 'golf-swing-tips-logs';
const MAX_LOG_ENTRIES = 500;

class Logger {
  private minLevel: LogLevel;
  private enabled: boolean;

  constructor() {
    this.enabled = import.meta.env.DEV || localStorage.getItem('debug') === 'true';
    this.minLevel = (localStorage.getItem('logLevel') as LogLevel) || 'debug';
  }

  private shouldLog(level: LogLevel): boolean {
    return this.enabled && LOG_LEVELS[level] >= LOG_LEVELS[this.minLevel];
  }

  private formatTimestamp(): string {
    return new Date().toISOString();
  }

  private createEntry(level: LogLevel, context: string, message: string, data?: unknown): LogEntry {
    return {
      timestamp: this.formatTimestamp(),
      level,
      context,
      message,
      data,
    };
  }

  private persistLog(entry: LogEntry): void {
    try {
      const stored = localStorage.getItem(LOG_STORAGE_KEY);
      const logs: LogEntry[] = stored ? JSON.parse(stored) : [];
      logs.push(entry);

      // Keep only the last MAX_LOG_ENTRIES
      if (logs.length > MAX_LOG_ENTRIES) {
        logs.splice(0, logs.length - MAX_LOG_ENTRIES);
      }

      localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(logs));
    } catch (error) {
      console.error('Failed to persist log:', error);
    }
  }

  private log(level: LogLevel, context: string, message: string, data?: unknown): void {
    if (!this.shouldLog(level)) return;

    const entry = this.createEntry(level, context, message, data);
    this.persistLog(entry);

    const prefix = `[${entry.timestamp}] [${level.toUpperCase()}] [${context}]`;
    const consoleMethod = level === 'debug' ? 'log' : level;

    if (data !== undefined) {
      console[consoleMethod](prefix, message, data);
    } else {
      console[consoleMethod](prefix, message);
    }
  }

  debug(context: string, message: string, data?: unknown): void {
    this.log('debug', context, message, data);
  }

  info(context: string, message: string, data?: unknown): void {
    this.log('info', context, message, data);
  }

  warn(context: string, message: string, data?: unknown): void {
    this.log('warn', context, message, data);
  }

  error(context: string, message: string, data?: unknown): void {
    this.log('error', context, message, data);
  }

  // Get all stored logs
  getLogs(): LogEntry[] {
    try {
      const stored = localStorage.getItem(LOG_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  // Get logs filtered by level
  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.getLogs().filter(log => log.level === level);
  }

  // Get logs filtered by context
  getLogsByContext(context: string): LogEntry[] {
    return this.getLogs().filter(log => log.context === context);
  }

  // Clear all stored logs
  clearLogs(): void {
    localStorage.removeItem(LOG_STORAGE_KEY);
    this.info('Logger', 'Logs cleared');
  }

  // Export logs as JSON string
  exportLogs(): string {
    return JSON.stringify(this.getLogs(), null, 2);
  }

  // Enable/disable logging
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    localStorage.setItem('debug', String(enabled));
  }

  // Set minimum log level
  setMinLevel(level: LogLevel): void {
    this.minLevel = level;
    localStorage.setItem('logLevel', level);
  }
}

export const logger = new Logger();
export type { LogEntry, LogLevel };
