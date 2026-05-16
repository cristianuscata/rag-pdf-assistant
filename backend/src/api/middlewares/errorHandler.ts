import { NextFunction, Request, Response } from 'express';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  const message =
    err instanceof Error ? err.message : 'Unexpected error processing the request';

  // eslint-disable-next-line no-console
  console.error('[error]', err);
  res.status(500).json({ error: message });
}
