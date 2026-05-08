const express = require('express');
const router = express.Router();

// POST /api/settings - Enregistrer les paramètres d'administration
router.post('/', async (req, res) => {
  const settings = req.body;

  if (!settings) {
    return res.status(400).json({ success: false, message: 'Aucun paramètre envoyé' });
  }

  // Pour l'instant, on accepte les paramètres reçus et renvoie une confirmation.
  res.json({ success: true, message: 'Paramètres enregistrés' });
});

module.exports = router;
