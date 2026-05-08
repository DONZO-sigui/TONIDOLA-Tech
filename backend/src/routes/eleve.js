const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// POST /api/eleves - Ajouter un élève + l'inscrire dans une classe
router.post('/', async (req, res) => {
  const {
    matricule,        // ex: "2026-001"
    nom,
    prenom,
    dateNaissance,    // format YYYY-MM-DD
    sexe,             // "M" ou "F"
    id_classe         // ← important : on envoie l'ID de la classe (pas le nom)
  } = req.body;

  // Validation des champs obligatoires
  if (!matricule || !nom || !prenom || !dateNaissance || !sexe || !id_classe) {
    return res.status(400).json({
      success: false,
      message: 'Tous les champs obligatoires sont requis (matricule, nom, prenom, dateNaissance, sexe, id_classe)'
    });
  }

  // Validation supplémentaire (format matricule, etc.)
  if (!/^\d{4}-\d{3}$/.test(matricule)) {
    return res.status(400).json({ success: false, message: 'Matricule invalide (format : 2026-001)' });
  }

  if (!['M', 'F'].includes(sexe.toUpperCase())) {
    return res.status(400).json({ success: false, message: 'Sexe doit être M ou F' });
  }

  try {
    // 1. Hasher mot de passe par défaut
    const motDePasseDefaut = 'eleve123'; // À changer plus tard (ou générer)
    const hashedPassword = await bcrypt.hash(motDePasseDefaut, 10);

    // 2. Créer l’utilisateur
    const userResult = await pool.query(
      `INSERT INTO utilisateurs (username, mot_de_passe, role, nom, prenom)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id_utilisateur`,
      [matricule, hashedPassword, 'eleve', nom.trim(), prenom.trim()]
    );

    const idUtilisateur = userResult.rows[0].id_utilisateur;

    // 3. Créer l’élève
    const eleveResult = await pool.query(
      `INSERT INTO eleves (id_utilisateur, matricule, date_naissance, sexe)
       VALUES ($1, $2, $3, $4)
       RETURNING id_eleve`,
      [idUtilisateur, matricule, dateNaissance, sexe.toUpperCase()]
    );

    const idEleve = eleveResult.rows[0].id_eleve;

    // 4. Vérifier que la classe existe
    const classeCheck = await pool.query(
      'SELECT id_classe FROM classes WHERE id_classe = $1',
      [id_classe]
    );

    if (classeCheck.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Classe non trouvée (id_classe invalide)' });
    }

    // 5. Inscrire l’élève dans la classe
    await pool.query(
      `INSERT INTO inscriptions (id_eleve, id_classe, annee_scolaire, date_inscription)
       VALUES ($1, $2, $3, CURRENT_DATE)`,
      [idEleve, id_classe, '2025-2026'] // ← adapte l'année scolaire
    );

    // Réponse succès
    res.status(201).json({
      success: true,
      message: 'Élève ajouté et inscrit dans la classe avec succès',
      id_eleve: idEleve,
      matricule,
      nomComplet: `${prenom} ${nom}`,
      classe_id: id_classe
    });

  } catch (err) {
    console.error('Erreur ajout élève :', err);

    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Ce matricule existe déjà' });
    }

    res.status(500).json({ success: false, message: 'Erreur serveur interne' });
  }
});

// GET /api/eleves - Récupérer tous les élèves
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        e.id_eleve,
        e.matricule,
        e.date_naissance,
        e.sexe,
        e.adresse,
        e.telephone_tuteur,
        u.nom,
        u.prenom,
        c.nom AS classe,
        i.id_classe
      FROM eleves e
      JOIN utilisateurs u ON u.id_utilisateur = e.id_utilisateur
      LEFT JOIN inscriptions i ON i.id_eleve = e.id_eleve
      LEFT JOIN classes c ON c.id_classe = i.id_classe
      ORDER BY u.nom, u.prenom
    `);

    res.json({ success: true, eleves: result.rows });

  } catch (err) {
    console.error('Erreur GET élèves :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/eleves/:id - Récupérer un élève
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(`
      SELECT 
        e.id_eleve,
        e.matricule,
        e.date_naissance,
        e.sexe,
        u.nom,
        u.prenom,
        u.email,
        c.id_classe,
        c.nom AS classe
      FROM eleves e
      JOIN utilisateurs u ON u.id_utilisateur = e.id_utilisateur
      LEFT JOIN inscriptions i ON i.id_eleve = e.id_eleve
      LEFT JOIN classes c ON c.id_classe = i.id_classe
      WHERE e.id_eleve = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Élève non trouvé' });
    }

    res.json({ success: true, eleve: result.rows[0] });
  } catch (err) {
    console.error('Erreur GET élève :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// PUT /api/eleves/:id - Mettre à jour un élève
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { nom, prenom, dateNaissance, sexe, id_classe, email } = req.body;

  if (!nom || !prenom) {
    return res.status(400).json({ success: false, message: 'nom et prenom sont obligatoires' });
  }

  try {
    const eleveResult = await pool.query(
      'SELECT id_utilisateur FROM eleves WHERE id_eleve = $1',
      [id]
    );

    if (eleveResult.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Élève non trouvé' });
    }

    const idUtilisateur = eleveResult.rows[0].id_utilisateur;

    await pool.query(
      `UPDATE utilisateurs SET nom = $1, prenom = $2, email = $3 WHERE id_utilisateur = $4`,
      [nom.trim(), prenom.trim(), email || null, idUtilisateur]
    );

    await pool.query(
      `UPDATE eleves SET date_naissance = $1, sexe = $2 WHERE id_eleve = $3`,
      [dateNaissance || null, sexe || null, id]
    );

    if (id_classe) {
      await pool.query(
        `UPDATE inscriptions SET id_classe = $1 WHERE id_eleve = $2`,
        [id_classe, id]
      );
    }

    res.json({ success: true, message: 'Élève mis à jour avec succès' });
  } catch (err) {
    console.error('Erreur PUT élève :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// DELETE /api/eleves/:id - Supprimer un élève
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // Récupérer id_utilisateur avant suppression
    const eleveResult = await pool.query(
      'SELECT id_utilisateur FROM eleves WHERE id_eleve = $1', [id]
    );

    if (eleveResult.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Élève non trouvé' });
    }

    const idUtilisateur = eleveResult.rows[0].id_utilisateur;

    // Supprimer inscriptions
    await pool.query('DELETE FROM inscriptions WHERE id_eleve = $1', [id]);

    // Supprimer élève
    await pool.query('DELETE FROM eleves WHERE id_eleve = $1', [id]);

    // Supprimer utilisateur
    await pool.query('DELETE FROM utilisateurs WHERE id_utilisateur = $1', [idUtilisateur]);

    res.json({ success: true, message: 'Élève supprimé avec succès' });

  } catch (err) {
    console.error('Erreur DELETE élève :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;