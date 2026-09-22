const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/classes
router.get('/', async (_req, res) => {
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

// GET /api/classes/:id/eleves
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

// POST /api/classes
router.post('/', async (req, res) => {
  const { nom, niveau, annee_scolaire } = req.body;
  if (!nom || !niveau) {
    return res.status(400).json({ success: false, message: 'nom et niveau sont obligatoires' });
  }
  try {
    const anneeRes = await pool.query(`SELECT annee_scolaire FROM annees_scolaires WHERE statut = 'Active' LIMIT 1`);
    const annee = annee_scolaire || anneeRes.rows[0]?.annee_scolaire || '2025-2026';

    const result = await pool.query(
      `INSERT INTO classes (nom, niveau, annee_scolaire) VALUES ($1, $2, $3) RETURNING id_classe`,
      [nom.trim(), niveau.trim(), annee]
    );
    res.status(201).json({ success: true, message: 'Classe créée', id_classe: result.rows[0].id_classe });
  } catch (err) {
    console.error('Erreur POST classe :', err);
    if (err.code === '23505') return res.status(409).json({ success: false, message: 'Cette classe existe déjà' });
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// PUT /api/classes/:id
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { nom, niveau, annee_scolaire } = req.body;
  if (!nom || !niveau) {
    return res.status(400).json({ success: false, message: 'nom et niveau sont obligatoires' });
  }
  try {
    const result = await pool.query(
      `UPDATE classes SET nom = $1, niveau = $2, annee_scolaire = $3 WHERE id_classe = $4`,
      [nom.trim(), niveau.trim(), annee_scolaire || '2025-2026', id]
    );
    if (result.rowCount === 0) return res.status(404).json({ success: false, message: 'Classe non trouvée' });
    res.json({ success: true, message: 'Classe mise à jour' });
  } catch (err) {
    console.error('Erreur PUT classe :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// DELETE /api/classes/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM classes WHERE id_classe = $1', [id]);
    if (result.rowCount === 0) return res.status(404).json({ success: false, message: 'Classe non trouvée' });
    res.json({ success: true, message: 'Classe supprimée' });
  } catch (err) {
    console.error('Erreur DELETE classe :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;
