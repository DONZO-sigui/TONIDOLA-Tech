// backend/src/config/db.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'gest_notes',

  // Paramètres importants pour éviter les timeouts
  max: 20,                    // nombre max de connexions
  idleTimeoutMillis: 30000,   // temps max d'inactivité avant fermeture
  connectionTimeoutMillis: 10000, // temps max pour établir une connexion (10 secondes)
  allowExitOnIdle: true,
});

pool.on('connect', () => {
  console.log('🔗 Nouvelle connexion PostgreSQL établie');
});

pool.on('error', (err, client) => {
  console.error('Erreur inattendue sur le pool PostgreSQL:', err);
});

pool.on('remove', () => {
  console.log('🔌 Connexion PostgreSQL fermée');
});

// Test de connexion au démarrage
pool.query('SELECT NOW()')
  .then(() => console.log('✅ Connexion PostgreSQL testée avec succès'))
  .catch(err => console.error('❌ Échec du test de connexion PostgreSQL:', err.message));

module.exports = pool;