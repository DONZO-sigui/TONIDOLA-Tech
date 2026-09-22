const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/stats/globales
router.get('/globales', async (_req, res) => {
  try {
    const [elevesRes, profsRes, matieresRes, classesRes, notesRes] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM eleves'),
      pool.query('SELECT COUNT(*) AS total FROM professeurs'),
      pool.query('SELECT COUNT(*) AS total FROM matieres'),
      pool.query('SELECT COUNT(*) AS total FROM classes'),
      pool.query(`
        SELECT
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE note >= 10) AS reussis
        FROM notes WHERE note IS NOT NULL
      `)
    ]);

    const totalNotes = Number(notesRes.rows[0].total || 0);
    const reussis = Number(notesRes.rows[0].reussis || 0);
    const tauxReussite = totalNotes > 0 ? Math.round((reussis / totalNotes) * 100) : 0;

    res.json({
      success: true,
      totalEleves: Number(elevesRes.rows[0].total || 0),
      totalProfs: Number(profsRes.rows[0].total || 0),
      totalMatieres: Number(matieresRes.rows[0].total || 0),
      totalClasses: Number(classesRes.rows[0].total || 0),
      tauxReussite,
      absencesTotales: 0
    });
  } catch (err) {
    console.error('Erreur GET stats globales :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;
