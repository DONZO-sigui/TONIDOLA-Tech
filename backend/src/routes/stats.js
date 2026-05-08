const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/stats/globales - Statistiques globales du système
router.get('/globales', async (req, res) => {
  try {
    const [elevesRes, profsRes, matieresRes, classesRes] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM eleves'),
      pool.query('SELECT COUNT(*) AS total FROM professeurs'),
      pool.query('SELECT COUNT(*) AS total FROM matieres'),
      pool.query('SELECT COUNT(*) AS total FROM classes')
    ]);

    res.json({
      success: true,
      totalEleves: Number(elevesRes.rows[0].total || 0),
      totalProfs: Number(profsRes.rows[0].total || 0),
      totalMatieres: Number(matieresRes.rows[0].total || 0),
      totalClasses: Number(classesRes.rows[0].total || 0),
      tauxReussite: 0,
      absencesTotales: 0
    });
  } catch (err) {
    console.error('Erreur GET stats globales :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;
