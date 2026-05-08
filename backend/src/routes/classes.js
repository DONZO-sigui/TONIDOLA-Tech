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

// GET /api/classes/:id/eleves - Récupérer les élèves d’une classe
router.get('/:id/eleves', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(`
      SELECT e.id_eleve, e.matricule, u.nom, u.prenom, e.sexe
      FROM inscriptions i
      JOIN eleves e ON i.id_eleve = e.id_eleve
      JOIN utilisateurs u ON u.id_utilisateur = e.id_utilisateur
      WHERE i.id_classe = $1
      ORDER BY u.nom, u.prenom
    `, [id]);

    res.json({ success: true, eleves: result.rows });
  } catch (err) {
    console.error('Erreur GET élèves par classe :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;