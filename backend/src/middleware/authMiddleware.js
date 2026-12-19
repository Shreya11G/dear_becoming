import jwt from 'jsonwebtoken';

export function authMiddleware(req, res, next) {
  const authHeader = req.headers?.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const token = req.cookies?.token || bearerToken;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized. Please sign in.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_key');
    if (!decoded?.id) {
      return res.status(401).json({ success: false, message: 'Invalid session token.' });
    }
    req.userId = decoded.id;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' });
  }
}
