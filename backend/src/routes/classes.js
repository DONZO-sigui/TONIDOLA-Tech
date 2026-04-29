const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/classes - Récupérer toutes les classes
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id_classe, nom, niveau, annee_scolaire FROM classes ORDER BY nom'
    );
    res.json({ success: true, classes: result.rows });
  } catch (err) {
    console.error('Erreur GET classes :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;