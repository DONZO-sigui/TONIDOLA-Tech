require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../Frontend')));

// Session
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret-key-temp',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

// View engine EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));

// ========================
// ROUTES PAGES (EJS)
// ========================
const authRoutes = require('./src/routes/auth');      // Routes pour login, forgot-password, etc.
const adminRoutes = require('./src/routes/admin');
const profRoutes = require('./src/routes/prof');
const eleveRoutes = require('./src/routes/eleve');

app.use('/', authRoutes);
app.use('/api/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/prof', profRoutes);
app.use('/eleve', eleveRoutes);

// ========================
// ROUTES API
// ========================
const elevesApiRoutes = require('./src/routes/eleve');
const classesApiRoutes = require('./src/routes/classes');
const iaRoutes = require('./src/routes/ia');
const professeursApiRoutes = require('./src/routes/professeurs');
const facturesApiRoutes = require('./src/routes/factures');
const matieresApiRoutes = require('./src/routes/matieres');
const statsApiRoutes = require('./src/routes/stats');
const anneesApiRoutes = require('./src/routes/annees');
const settingsApiRoutes = require('./src/routes/settings');
const notesApiRoutes = require('./src/routes/notes');

// Note : On ne recharge pas authRoutes ici, on l'a déjà chargé plus haut

app.use('/api/eleves', elevesApiRoutes);
app.use('/api/classes', classesApiRoutes);
app.use('/api/ia', iaRoutes);
app.use('/api/professeurs', professeursApiRoutes);
app.use('/api/factures', facturesApiRoutes);
app.use('/api/matieres', matieresApiRoutes);
app.use('/api/stats', statsApiRoutes);
app.use('/api/annees', anneesApiRoutes);
app.use('/api/settings', settingsApiRoutes);
app.use('/api/notes', notesApiRoutes);

// ========================
// PAGE 404
// ========================
app.use((req, res) => {
  res.status(404).send('Page non trouvée');
});

// ========================
// DÉMARRAGE SERVEUR
// ========================
// ========================
// DÉMARRAGE SERVEUR + PROTECTION CONTRE CRASH
// ========================

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
  console.log(`✅ Routes chargées : /api/auth, /api/eleves, /api/professeurs, etc.`);
});

// Gardien pour capturer les erreurs qui font crasher le serveur
process.on('uncaughtException', (err) => {
  console.error('💥 ERREUR NON CAPTURÉE (uncaughtException):');
  console.error(err);
  console.log('Le serveur continue malgré l’erreur...');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 PROMESSE REJETÉE NON GÉRÉE (unhandledRejection):');
  console.error(reason);
  console.log('Le serveur continue malgré l’erreur...');
});

console.log('🛡️  Gardien d’erreurs activé - Le serveur devrait rester ouvert');