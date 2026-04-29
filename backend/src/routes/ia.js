// routes/ia.js
const express = require('express');
const router = express.Router();

// Route GET /api/ia/analyse
router.get('/analyse', async (req, res) => {
  try {
    // Simulation d'analyse IA (tu pourras remplacer par une vraie IA plus tard)
    const analyse = `
      La Terminale S1 domine avec 15.1 de moyenne.
      Les classes 6ème C et 5ème C sont à risque (moyenne < 11).
      Recommandation : organiser des sessions de soutien en mathématiques et SVT.
    `;

    res.json({
      success: true,
      analyse: analyse.trim()
    });
  } catch (err) {
    console.error('Erreur analyse IA :', err);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l’analyse IA'
    });
  }
});

module.exports = router;