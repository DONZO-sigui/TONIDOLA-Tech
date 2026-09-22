const express = require('express');
const router = express.Router();
const pool = require('../config/db');

const factureSelect = `
  SELECT
    f.id_facture, f.annee_scolaire, f.montant_total, f.montant_paye,
    f.date_emission, f.date_echeance, f.statut, f.description,
    e.matricule, u.nom, u.prenom, c.nom AS classe
  FROM factures f
  JOIN eleves e ON e.id_eleve = f.id_eleve
  JOIN utilisateurs u ON u.id_utilisateur = e.id_utilisateur
  LEFT JOIN inscriptions i ON i.id_eleve = e.id_eleve
  LEFT JOIN classes c ON c.id_classe = i.id_classe
`;

// GET /api/factures
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(`${factureSelect} ORDER BY f.date_emission DESC`);
    res.json({ success: true, factures: result.rows });
  } catch (err) {
    console.error('Erreur GET factures :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/factures/:id
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(`${factureSelect} WHERE f.id_facture = $1`, [id]);
    if (result.rowCount === 0) return res.status(404).json({ success: false, message: 'Facture non trouvée' });
    res.json({ success: true, facture: result.rows[0] });
  } catch (err) {
    console.error('Erreur GET facture :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// POST /api/factures
router.post('/', async (req, res) => {
  const { id_eleve, annee_scolaire, montant_total, montant_paye, date_echeance, statut, description } = req.body;

  if (!id_eleve || !montant_total) {
    return res.status(400).json({ success: false, message: 'Élève et montant total sont obligatoires' });
  }

  try {
    const anneeRes = await pool.query(`SELECT annee_scolaire FROM annees_scolaires WHERE statut = 'Active' LIMIT 1`);
    const annee = annee_scolaire || anneeRes.rows[0]?.annee_scolaire || '2025-2026';

    const result = await pool.query(`
      INSERT INTO factures (id_eleve, annee_scolaire, montant_total, montant_paye, date_echeance, statut, description)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id_facture
    `, [id_eleve, annee, montant_total, montant_paye || 0, date_echeance || null, statut || 'En attente', description || null]);

    res.status(201).json({ success: true, message: 'Facture créée avec succès', id_facture: result.rows[0].id_facture });
  } catch (err) {
    console.error('Erreur POST facture :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// PATCH /api/factures/:id/paiement
router.patch('/:id/paiement', async (req, res) => {
  const { id } = req.params;
  const montant_paiement = Number(req.body.montant_paiement);

  if (!req.body.montant_paiement || isNaN(montant_paiement) || montant_paiement <= 0) {
    return res.status(400).json({ success: false, message: 'Montant invalide' });
  }

  try {
    const factureRes = await pool.query('SELECT montant_total, montant_paye FROM factures WHERE id_facture = $1', [id]);
    if (factureRes.rowCount === 0) return res.status(404).json({ success: false, message: 'Facture non trouvée' });

    const { montant_total, montant_paye } = factureRes.rows[0];
    const nouveauPaye = Number(montant_paye) + montant_paiement;
    const nouveauStatut = nouveauPaye >= Number(montant_total) ? 'Payé' : 'Partiel';

    await pool.query(
      'UPDATE factures SET montant_paye = $1, statut = $2 WHERE id_facture = $3',
      [nouveauPaye, nouveauStatut, id]
    );

    res.json({ success: true, message: 'Paiement enregistré', statut: nouveauStatut });
  } catch (err) {
    console.error('Erreur PATCH paiement :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// DELETE /api/factures/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM factures WHERE id_facture = $1', [id]);
    if (result.rowCount === 0) return res.status(404).json({ success: false, message: 'Facture non trouvée' });
    res.json({ success: true, message: 'Facture supprimée' });
  } catch (err) {
    console.error('Erreur DELETE facture :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;
