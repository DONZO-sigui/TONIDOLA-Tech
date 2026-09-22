const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/ia/analyse
router.get('/analyse', async (_req, res) => {
  try {
    const [classesRes, notesRes] = await Promise.all([
      pool.query(`
        SELECT c.id_classe, c.nom AS classe,
          ROUND(AVG(n.note)::numeric, 2) AS moyenne,
          COUNT(DISTINCT i.id_eleve) AS nb_eleves
        FROM classes c
        LEFT JOIN inscriptions i ON i.id_classe = c.id_classe
        LEFT JOIN notes n ON n.id_eleve = i.id_eleve AND n.note IS NOT NULL
        GROUP BY c.id_classe, c.nom
        ORDER BY moyenne DESC NULLS LAST
      `),
      pool.query(`
        SELECT
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE note >= 16) AS tres_bien,
          COUNT(*) FILTER (WHERE note >= 14 AND note < 16) AS bien,
          COUNT(*) FILTER (WHERE note >= 10 AND note < 14) AS passable,
          COUNT(*) FILTER (WHERE note < 10) AS insuffisant
        FROM notes WHERE note IS NOT NULL
      `)
    ]);

    const classes = classesRes.rows;
    const stats = notesRes.rows[0];
    const total = Number(stats.total);

    const meilleureClasse = classes.find(c => c.moyenne !== null);
    const classesRisque = classes.filter(c => c.moyenne !== null && Number(c.moyenne) < 10);

    let analyse = '';

    if (meilleureClasse && meilleureClasse.moyenne) {
      analyse += `La classe ${meilleureClasse.classe} domine avec ${meilleureClasse.moyenne}/20 de moyenne. `;
    }

    if (classesRisque.length > 0) {
      analyse += `Classes à risque (moyenne < 10) : ${classesRisque.map(c => c.classe).join(', ')}. `;
    }

    if (total > 0) {
      const reussis = Number(stats.passable) + Number(stats.bien) + Number(stats.tres_bien);
      const pctReussite = Math.round((reussis / total) * 100);
      analyse += `Taux de réussite global : ${pctReussite}%. `;

      if (Number(stats.insuffisant) / total > 0.3) {
        analyse += 'Plus de 30% des notes sont insuffisantes — organiser des sessions de soutien.';
      } else if (Number(stats.tres_bien) / total > 0.2) {
        analyse += 'Bon niveau général — plus de 20% des élèves sont en Très Bien.';
      }
    }

    if (!analyse) {
      analyse = 'Aucune donnée disponible pour l\'analyse. Veuillez saisir des notes.';
    }

    res.json({ success: true, analyse: analyse.trim(), classes, stats });
  } catch (err) {
    console.error('Erreur analyse IA :', err);
    res.status(500).json({ success: false, message: "Erreur lors de l'analyse" });
  }
});

module.exports = router;
