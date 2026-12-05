const crypto = require('node:crypto');

const TTL = 12 * 60 * 60 * 1000; // 12 jam
const revokedTokens = new Set();

function getSigningSecret() {
  return (
    process.env.SESSION_SECRET ||
    process.env.DATABASE_URL ||
    'bragam-local-dev-session-secret'
  );
}

function signPayload(encodedPayload) {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');
}

function createSession(userId) {
  const payload = {
    userId: String(userId),
    exp: Date.now() + TTL,
    nonce: crypto.randomBytes(8).toString('base64url'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = signPayload(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || revokedTokens.has(token)) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, signature] = parts;
  const expectedSignature = signPayload(encodedPayload);

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSignature);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    );
    if (!payload?.userId || typeof payload.exp !== 'number' || payload.exp <= Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function bearerToken(req) {
  return /^Bearer (\S+)$/.exec(req.get('Authorization') || '')?.[1];
}

/** Any signed-in user; sets req.userId. Used where ownership is checked per record (ratings). */
function requireSession(req, res, next) {
  const token = bearerToken(req);
  const session = verifyToken(token);
  if (!session) {
    return res.status(401).json({ error: 'Sesi berakhir. Silakan login kembali.' });
  }
  req.userId = session.userId;
  next();
}

/** Signed-in user who must also own the :userId in the path (bookmarks, trips, preferences, visits). */
function requireUserSession(req, res, next) {
  requireSession(req, res, () => {
    if (req.userId !== req.params.userId) {
      return res.status(403).json({ error: 'Akses ditolak.' });
    }
    next();
  });
}

function revokeSession(token) {
  if (token) revokedTokens.add(token);
}

module.exports = {
  createSession,
  requireSession,
  requireUserSession,
  revokeSession,
  bearerToken,
};