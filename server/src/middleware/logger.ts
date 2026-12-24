import type { NextFunction, Request, Response } from 'express';

/** Logs every HTTP request with method, path, status code, and response time. */
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    const level = res.statusCode >= 500 ? 'ERROR' : res.statusCode >= 400 ? 'WARN' : 'INFO';
    console.log(
      `[${level}] ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms rid=${req.id ?? '-'}`,
    );
  });
  next();
}
