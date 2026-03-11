const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/prof/classes - Classes du professeur connecté
router.get('/classes', async (req, res) => {
  // À sécuriser avec session + rôle prof
  try {
    const result = await pool.query(`
      SELECT id_classe, nom FROM classes
      -- WHERE professeur_id = $1 (à ajouter quand session prête)
    `);
    res.json({ success: true, classes: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erreur' });
  }
});

// POST /api/notes - Enregistrer plusieurs notes
router.post('/', async (req, res) => {
  const { notes } = req.body;

  if (!Array.isArray(notes) || notes.length === 0) {
    return res.status(400).json({ success: false, message: 'Aucune note fournie' });
  }

  try {
    for (const note of notes) {
      await pool.query(
        `INSERT INTO notes (id_eleve, trimestre, note, appreciation)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id_eleve, trimestre) DO UPDATE SET note = $3, appreciation = $4`,
        [note.id_eleve, note.trimestre, note.note, note.appreciation]
      );
    }

    res.json({ success: true, message: 'Notes enregistrées' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;