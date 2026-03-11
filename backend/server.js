

require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend'))); // pour servir tes fichiers statiques si besoin

// Session
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24h
}));

// View engine EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));

// Routes
const authRoutes = require('./src/routes/auth');
const adminRoutes = require('./src/routes/admin');
const profRoutes = require('./src/routes/prof');
const eleveRoutes = require('./src/routes/eleve');

app.use('/', authRoutes);
app.use('/admin', adminRoutes);
app.use('/prof', profRoutes);
app.use('/eleve', eleveRoutes);

// Page 404
app.use((req, res) => {
  res.status(404).render('404');
});

// Démarrage
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});

const elevesRoutes = require('./src/routes/eleve');
app.use('/api/eleves', elevesRoutes);
