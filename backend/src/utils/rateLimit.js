import { pool, redis } from '../db/connection.js';

/**
 * Check if email has played recently (within 1 hour)
 * @param {string} email - Player email
 * @returns {Promise<boolean>} True if rate limited
 */
export async function checkEmailRateLimit(email) {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  const result = await pool.query(
    `SELECT COUNT(*) as count
     FROM games g
     JOIN players p ON g.player_id = p.id
     WHERE p.email = $1 AND g.completed_at > $2`,
    [email, oneHourAgo]
  );

  return parseInt(result.rows[0].count) > 0;
}

/**
 * Check IP-based rate limit (max 5 games per hour per IP)
 * @param {string} ipAddress - Client IP address
 * @returns {Promise<boolean>} True if rate limited
 */
export async function checkIpRateLimit(ipAddress) {
  const key = `rate_limit:ip:${ipAddress}`;
  const count = await redis.get(key);

  if (count && parseInt(count) >= 5) {
    return true;
  }

  // Increment counter
  const newCount = await redis.incr(key);

  // Set expiry on first increment
  if (newCount === 1) {
    await redis.expire(key, 3600); // 1 hour
  }

  return false;
}

/**
 * Check both email and IP rate limits
 * @param {string} email - Player email
 * @param {string} ipAddress - Client IP address
 * @returns {Promise<Object>} Rate limit result
 */
export async function checkRateLimit(email, ipAddress) {
  const emailLimited = await checkEmailRateLimit(email);

  if (emailLimited) {
    return {
      limited: true,
      reason: 'You can only play once per hour. Please try again later.',
    };
  }

  const ipLimited = await checkIpRateLimit(ipAddress);

  if (ipLimited) {
    return {
      limited: true,
      reason: 'Too many attempts from this location. Please try again later.',
    };
  }

  return { limited: false };
}
