const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// GET /api/professeurs
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.id_professeur, u.nom, u.prenom, u.email,
        p.matiere_principale, p.statut, p.telephone
      FROM professeurs p
      JOIN utilisateurs u ON u.id_utilisateur = p.id_utilisateur
      ORDER BY u.nom, u.prenom
    `);
    res.json({ success: true, professeurs: result.rows });
  } catch (err) {
    console.error('Erreur GET professeurs :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/professeurs/:id
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(`
      SELECT
        p.id_professeur, u.nom, u.prenom, u.email,
        p.matiere_principale, p.statut, p.telephone
      FROM professeurs p
      JOIN utilisateurs u ON u.id_utilisateur = p.id_utilisateur
      WHERE p.id_professeur = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Professeur non trouvé' });
    }
    res.json({ success: true, professeur: result.rows[0] });
  } catch (err) {
    console.error('Erreur GET professeur :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// POST /api/professeurs
router.post('/', async (req, res) => {
  const { nom, prenom, email, telephone, matiere_principale } = req.body;

  if (!nom || !prenom || !telephone || !matiere_principale) {
    return res.status(400).json({ success: false, message: 'Champs obligatoires manquants' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const hashedPassword = await bcrypt.hash('prof123', 10);
    const username = `${prenom.trim().toLowerCase()}.${nom.trim().toLowerCase()}.${Date.now()}`;

    const userResult = await client.query(
      `INSERT INTO utilisateurs (username, nom, prenom, email, mot_de_passe, role)
       VALUES ($1, $2, $3, $4, $5, 'prof')
       RETURNING id_utilisateur`,
      [username, nom.trim(), prenom.trim(), email || null, hashedPassword]
    );

    const idUtilisateur = userResult.rows[0].id_utilisateur;

    await client.query(
      `INSERT INTO professeurs (id_utilisateur, matiere_principale, statut, telephone)
       VALUES ($1, $2, 'Actif', $3)`,
      [idUtilisateur, matiere_principale, telephone.trim()]
    );

    await client.query('COMMIT');
    res.status(201).json({ success: true, message: 'Professeur ajouté avec succès' });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erreur POST professeur :', err);
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Ce professeur existe déjà' });
    }
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  } finally {
    client.release();
  }
});

// PUT /api/professeurs/:id
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { nom, prenom, email, telephone, matiere_principale, statut } = req.body;

  if (!nom || !prenom || !telephone || !matiere_principale) {
    return res.status(400).json({ success: false, message: 'nom, prenom, telephone et matiere_principale sont obligatoires' });
  }

  try {
    const profResult = await pool.query('SELECT id_utilisateur FROM professeurs WHERE id_professeur = $1', [id]);
    if (profResult.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Professeur non trouvé' });
    }

    const idUtilisateur = profResult.rows[0].id_utilisateur;

    await pool.query(
      `UPDATE utilisateurs SET nom = $1, prenom = $2, email = $3 WHERE id_utilisateur = $4`,
      [nom.trim(), prenom.trim(), email || null, idUtilisateur]
    );

    await pool.query(
      `UPDATE professeurs SET matiere_principale = $1, telephone = $2, statut = $3 WHERE id_professeur = $4`,
      [matiere_principale.trim(), telephone.trim(), statut || 'Actif', id]
    );

    res.json({ success: true, message: 'Professeur mis à jour avec succès' });
  } catch (err) {
    console.error('Erreur PUT professeur :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// DELETE /api/professeurs/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const profResult = await client.query('SELECT id_utilisateur FROM professeurs WHERE id_professeur = $1', [id]);
    if (profResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Professeur non trouvé' });
    }

    const idUtilisateur = profResult.rows[0].id_utilisateur;

    await client.query('DELETE FROM professeurs WHERE id_professeur = $1', [id]);
    await client.query('DELETE FROM utilisateurs WHERE id_utilisateur = $1', [idUtilisateur]);

    await client.query('COMMIT');
    res.json({ success: true, message: 'Professeur supprimé avec succès' });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erreur DELETE professeur :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  } finally {
    client.release();
  }
});

module.exports = router;
