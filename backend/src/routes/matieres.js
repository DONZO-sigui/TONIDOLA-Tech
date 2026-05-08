const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/matieres
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id_matiere, code, nom, coefficient, description, created_at
      FROM matieres
      ORDER BY nom
    `);
    res.json({ success: true, matieres: result.rows });
  } catch (err) {
    console.error('Erreur GET matieres :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// POST /api/matieres
router.post('/', async (req, res) => {
  const { code, nom, coefficient, description } = req.body;

  if (!code || !nom || !coefficient) {
    return res.status(400).json({ success: false, message: 'Code, nom et coefficient sont obligatoires' });
  }

  try {
    const result = await pool.query(`
      INSERT INTO matieres (code, nom, coefficient, description)
      VALUES ($1, $2, $3, $4)
      RETURNING id_matiere
    `, [code.trim(), nom.trim(), coefficient, description || null]);

    res.status(201).json({ success: true, message: 'Matière ajoutée avec succès', id_matiere: result.rows[0].id_matiere });
  } catch (err) {
    console.error('Erreur POST matiere :', err);
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Ce code matière existe déjà' });
    }
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/matieres/:id
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(`
      SELECT id_matiere, code, nom, coefficient, description
      FROM matieres
      WHERE id_matiere = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Matière non trouvée' });
    }

    res.json({ success: true, matiere: result.rows[0] });
  } catch (err) {
    console.error('Erreur GET matiere :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// PUT /api/matieres/:id
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { code, nom, coefficient, description } = req.body;

  if (!code || !nom || !coefficient) {
    return res.status(400).json({ success: false, message: 'Code, nom et coefficient sont obligatoires' });
  }

  try {
    const result = await pool.query(`
      UPDATE matieres SET code=$1, nom=$2, coefficient=$3, description=$4
      WHERE id_matiere=$5
    `, [code.trim(), nom.trim(), coefficient, description || null, id]);

    if (result.rowCount === 0) return res.status(404).json({ success: false, message: 'Matière non trouvée' });
    res.json({ success: true, message: 'Matière mise à jour avec succès' });
  } catch (err) {
    console.error('Erreur PUT matiere :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// DELETE /api/matieres/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM matieres WHERE id_matiere = $1', [id]);
    if (result.rowCount === 0) return res.status(404).json({ success: false, message: 'Matière non trouvée' });
    res.json({ success: true, message: 'Matière supprimée avec succès' });
  } catch (err) {
    console.error('Erreur DELETE matiere :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;