export const logger = {
  info(message: string, meta?: Record<string, unknown>) {
    meta ? JSON.stringify(meta) : "";
    console.log(`[${new Date().toISOString()}] [INFO] :${message}`);
  },
  warn(message: string, meta?: Record<string, unknown>) {
    meta ? JSON.stringify(meta) : "";
    console.warn(`[${new Date().toISOString()}] [WARN] ${message}`);
  },
  error(message: string, err?: unknown, meta?: Record<string, unknown>) {
    meta ? JSON.stringify(meta) : "";
    err instanceof Error
      ? console.error(
          ` [${new Date().toISOString()}] [MESSAGE]: ${message} [ERROR>MESSAGE]: ${err.message}\n[ERROR>STACK]:${err.stack}`,
        )
      : console.error(
          `[${new Date().toISOString()}] [MESSAGE: ${message} [ERROR] ${err}`,
        );
  },
};
