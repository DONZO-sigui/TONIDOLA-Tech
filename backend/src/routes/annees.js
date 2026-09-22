const express = require('express');
const router = express.Router();
const pool = require('../config/db');

async function ensureAnneesTable() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS annees_scolaires (
        id_annee SERIAL PRIMARY KEY,
        annee_scolaire TEXT UNIQUE NOT NULL,
        date_debut DATE NOT NULL,
        date_fin DATE NOT NULL,
        statut TEXT NOT NULL DEFAULT 'À venir',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } catch (err) {
    console.error('Erreur init table annees_scolaires :', err);
  }
}

ensureAnneesTable();

// GET /api/annees/active - Récupérer l'année scolaire active
router.get('/active', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id_annee, annee_scolaire, date_debut, date_fin, statut FROM annees_scolaires WHERE statut = 'Active' LIMIT 1`
    );
    if (result.rows.length === 0) {
      return res.json({ success: true, annee: null, annee_scolaire: '2025-2026' });
    }
    res.json({ success: true, annee: result.rows[0], annee_scolaire: result.rows[0].annee_scolaire });
  } catch (err) {
    console.error('Erreur GET année active :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/annees - Récupérer toutes les années scolaires
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT id_annee, annee_scolaire, date_debut, date_fin, statut FROM annees_scolaires ORDER BY annee_scolaire DESC'
    );
    res.json({ success: true, annees: result.rows });
  } catch (err) {
    console.error('Erreur GET annees :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/annees/:id - Récupérer une année scolaire
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'SELECT id_annee, annee_scolaire, date_debut, date_fin, statut FROM annees_scolaires WHERE id_annee = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Année scolaire non trouvée' });
    }
    res.json({ success: true, annee: result.rows[0] });
  } catch (err) {
    console.error('Erreur GET année :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// POST /api/annees - Ajouter une nouvelle année scolaire
router.post('/', async (req, res) => {
  const { annee, dateDebut, dateFin, statut } = req.body;
  if (!annee || !dateDebut || !dateFin) {
    return res.status(400).json({ success: false, message: 'Année, date début et date fin sont obligatoires' });
  }

  try {
    if (statut === 'Active') {
      await pool.query(`UPDATE annees_scolaires SET statut = 'Terminée' WHERE statut = 'Active'`);
    }

    const result = await pool.query(
      `INSERT INTO annees_scolaires (annee_scolaire, date_debut, date_fin, statut)
       VALUES ($1, $2, $3, $4)
       RETURNING id_annee`,
      [annee.trim(), dateDebut, dateFin, statut || 'À venir']
    );

    res.status(201).json({ success: true, message: 'Année scolaire ajoutée', id_annee: result.rows[0].id_annee });
  } catch (err) {
    console.error('Erreur POST année :', err);
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Cette année scolaire existe déjà' });
    }
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// PUT /api/annees/:id - Modifier une année scolaire
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { annee, dateDebut, dateFin, statut } = req.body;
  if (!annee || !dateDebut || !dateFin) {
    return res.status(400).json({ success: false, message: 'Année, date début et date fin sont obligatoires' });
  }

  try {
    if (statut === 'Active') {
      await pool.query(`UPDATE annees_scolaires SET statut = 'Terminée' WHERE statut = 'Active' AND id_annee != $1`, [id]);
    }

    const result = await pool.query(
      `UPDATE annees_scolaires
       SET annee_scolaire = $1, date_debut = $2, date_fin = $3, statut = $4
       WHERE id_annee = $5`,
      [annee.trim(), dateDebut, dateFin, statut || 'À venir', id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Année scolaire non trouvée' });
    }

    res.json({ success: true, message: 'Année scolaire mise à jour' });
  } catch (err) {
    console.error('Erreur PUT année :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// DELETE /api/annees/:id - Supprimer une année scolaire
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM annees_scolaires WHERE id_annee = $1', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Année scolaire non trouvée' });
    }
    res.json({ success: true, message: 'Année scolaire supprimée' });
  } catch (err) {
    console.error('Erreur DELETE année :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;
