require('dotenv').config();
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const path = require('path');

const app = express();

// Sécurité HTTP
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: true, credentials: true }));

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../Frontend')));

// Session (pour les vues EJS uniquement)
app.use(session({
  secret: process.env.SESSION_SECRET || 'gest_notes_session_secret_2026',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

// View engine EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));

// ========================
// ROUTES AUTH (publiques)
// ========================
const authRoutes = require('./src/routes/auth');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Trop de tentatives, réessayez dans 15 minutes' }
});

app.use('/api/auth/login', loginLimiter);
app.use('/api/auth', authRoutes);

// ========================
// ROUTES API PROTÉGÉES (JWT)
// ========================
const { verifyToken } = require('./src/middlewares/jwtMiddleware');

const elevesApiRoutes      = require('./src/routes/eleve');
const classesApiRoutes     = require('./src/routes/classes');
const iaRoutes             = require('./src/routes/ia');
const professeursApiRoutes = require('./src/routes/professeurs');
const facturesApiRoutes    = require('./src/routes/factures');
const matieresApiRoutes    = require('./src/routes/matieres');
const statsApiRoutes       = require('./src/routes/stats');
const anneesApiRoutes      = require('./src/routes/annees');
const settingsApiRoutes    = require('./src/routes/settings');
const notesApiRoutes       = require('./src/routes/notes');

app.use('/api/eleves',      verifyToken, elevesApiRoutes);
app.use('/api/classes',     verifyToken, classesApiRoutes);
app.use('/api/ia',          verifyToken, iaRoutes);
app.use('/api/professeurs', verifyToken, professeursApiRoutes);
app.use('/api/factures',    verifyToken, facturesApiRoutes);
app.use('/api/matieres',    verifyToken, matieresApiRoutes);
app.use('/api/stats',       verifyToken, statsApiRoutes);
app.use('/api/annees',      verifyToken, anneesApiRoutes);
app.use('/api/settings',    verifyToken, settingsApiRoutes);
app.use('/api/notes',       verifyToken, notesApiRoutes);

// ========================
// ROUTES PAGES EJS (session)
// ========================
const { isAuthenticated, isAdmin, isProf, isEleve } = require('./src/middlewares/authMiddleware');
const adminRoutes = require('./src/routes/admin');
const profRoutes  = require('./src/routes/prof');
const eleveRoutes = require('./src/routes/eleve');

app.use('/admin', isAdmin,         adminRoutes);
app.use('/prof',  isProf,          profRoutes);
app.use('/eleve', isAuthenticated, eleveRoutes);

// ========================
// PAGE 404
// ========================
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route non trouvée' }));

// ========================
// DÉMARRAGE SERVEUR
// ========================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
  console.log(`✅ Routes chargées : /api/auth, /api/eleves, /api/professeurs, /api/notes, ...`);
});

process.on('uncaughtException', (err) => {
  console.error('💥 uncaughtException:', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('💥 unhandledRejection:', reason);
});
