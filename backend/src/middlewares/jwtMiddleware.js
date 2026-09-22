const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'gest_notes_jwt_secret_2026';

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'Token manquant' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token invalide ou expiré' });
  }
};

const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Accès réservé aux administrateurs' });
    next();
  });
};

const verifyProf = (req, res, next) => {
  verifyToken(req, res, () => {
    if (!['admin', 'prof'].includes(req.user.role)) return res.status(403).json({ success: false, message: 'Accès refusé' });
    next();
  });
};

module.exports = { verifyToken, verifyAdmin, verifyProf, JWT_SECRET };
