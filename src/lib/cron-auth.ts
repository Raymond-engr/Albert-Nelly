import crypto from "crypto";

/**
 * Verifies the Bearer token for cron endpoints.
 * Allows unauthenticated requests outside production when CRON_SECRET is unset
 * so local development and unit tests work without extra setup.
 */
export function isCronAuthorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return process.env.NODE_ENV !== "production";
  }

  const authHeader = req.headers.get("authorization");
  if (!authHeader) return false;

  const expected = `Bearer ${secret}`;
  const actualBuf = Buffer.from(authHeader);
  const expectedBuf = Buffer.from(expected);
  if (actualBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}
