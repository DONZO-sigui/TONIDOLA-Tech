const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// GET /api/professeurs
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        p.id_professeur,
        u.nom,
        u.prenom,
        u.email,
        p.matiere_principale,
        p.statut,
        p.telephone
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

// POST /api/professeurs
router.post('/', async (req, res) => {
  const { nom, prenom, email, telephone, matiere_principale } = req.body;

  if (!nom || !prenom || !telephone || !matiere_principale) {
    return res.status(400).json({ success: false, message: 'Champs obligatoires manquants' });
  }

  try {
    const hashedPassword = await bcrypt.hash('prof123', 10);

    // username = prenom.nom en minuscule
    const username = `${prenom.trim().toLowerCase()}.${nom.trim().toLowerCase()}.${Date.now()}`;

    const userResult = await pool.query(
      `INSERT INTO utilisateurs (username, nom, prenom, email, mot_de_passe, role)
       VALUES ($1, $2, $3, $4, $5, 'professeur')
       RETURNING id_utilisateur`,
      [username, nom.trim(), prenom.trim(), email || null, hashedPassword]
    );

    const idUtilisateur = userResult.rows[0].id_utilisateur;

    await pool.query(
      `INSERT INTO professeurs (id_utilisateur, matiere_principale, statut, telephone)
       VALUES ($1, $2, 'Actif', $3)`,
      [idUtilisateur, matiere_principale, telephone.trim()]
    );

    res.status(201).json({ success: true, message: 'Professeur ajouté avec succès' });

  } catch (err) {
    console.error('Erreur POST professeur :', err);
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Ce professeur existe déjà' });
    }
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// DELETE /api/professeurs/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const profResult = await pool.query(
      'SELECT id_utilisateur FROM professeurs WHERE id_professeur = $1', [id]
    );

    if (profResult.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Professeur non trouvé' });
    }

    const idUtilisateur = profResult.rows[0].id_utilisateur;

    await pool.query('DELETE FROM professeurs WHERE id_professeur = $1', [id]);
    await pool.query('DELETE FROM utilisateurs WHERE id_utilisateur = $1', [idUtilisateur]);

    res.json({ success: true, message: 'Professeur supprimé avec succès' });

  } catch (err) {
    console.error('Erreur DELETE professeur :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;