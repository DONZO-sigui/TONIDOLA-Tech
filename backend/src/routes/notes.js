const express = require('express');
const router = express.Router();
const pool = require('../config/db');

const getMention = (average) => {
  if (average === null || average === undefined || isNaN(average)) return 'N/A';
  if (average >= 16) return 'Tres bien';
  if (average >= 14) return 'Bien';
  if (average >= 12) return 'Assez bien';
  if (average >= 10) return 'Passable';
  return 'Insuffisant';
};

router.get('/classes', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id_classe, nom, niveau, annee_scolaire
      FROM classes
      ORDER BY nom
    `);

    res.json({ success: true, classes: result.rows });
  } catch (err) {
    console.error('Erreur GET classes notes :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

router.get('/classes/:id/notes', async (req, res) => {
  const { id } = req.params;
  const trimestre = Number(req.query.trimestre) || 1;

  try {
    const classeResult = await pool.query(
      `SELECT id_classe, nom, niveau, annee_scolaire FROM classes WHERE id_classe = $1`,
      [id]
    );

    if (classeResult.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Classe non trouvee' });
    }

    const notesResult = await pool.query(`
      SELECT
        e.id_eleve,
        u.nom,
        u.prenom,
        e.matricule,
        n.id_note,
        n.note,
        n.appreciation
      FROM inscriptions i
      JOIN eleves e ON i.id_eleve = e.id_eleve
      JOIN utilisateurs u ON u.id_utilisateur = e.id_utilisateur
      LEFT JOIN notes n ON n.id_eleve = e.id_eleve AND n.trimestre = $2
      WHERE i.id_classe = $1
      ORDER BY u.nom, u.prenom
    `, [id, trimestre]);

    res.json({
      success: true,
      classe: classeResult.rows[0],
      trimestre,
      eleves: notesResult.rows
    });
  } catch (err) {
    console.error('Erreur GET notes de classe :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

router.get('/eleves/:id/notes', async (req, res) => {
  const { id } = req.params;

  try {
    const eleveResult = await pool.query(`
      SELECT
        e.id_eleve,
        e.matricule,
        u.nom,
        u.prenom,
        c.id_classe,
        c.nom AS classe
      FROM eleves e
      JOIN utilisateurs u ON u.id_utilisateur = e.id_utilisateur
      LEFT JOIN inscriptions i ON i.id_eleve = e.id_eleve
      LEFT JOIN classes c ON c.id_classe = i.id_classe
      WHERE e.id_eleve = $1
    `, [id]);

    if (eleveResult.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Eleve non trouve' });
    }

    const notesResult = await pool.query(`
      SELECT id_note, trimestre, note, appreciation
      FROM notes
      WHERE id_eleve = $1
      ORDER BY trimestre
    `, [id]);

    const notes = notesResult.rows;
    const validNotes = notes.filter((n) => n.note !== null && !isNaN(n.note));
    const average = validNotes.length > 0
      ? Number((validNotes.reduce((s, n) => s + Number(n.note), 0) / validNotes.length).toFixed(2))
      : null;

    res.json({
      success: true,
      eleve: eleveResult.rows[0],
      notes,
      moyenne: average,
      mention: getMention(average)
    });
  } catch (err) {
    console.error('Erreur GET notes eleve :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

router.get('/bulletins/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const eleveResult = await pool.query(`
      SELECT
        e.id_eleve,
        e.matricule,
        u.nom,
        u.prenom,
        c.nom AS classe
      FROM eleves e
      JOIN utilisateurs u ON u.id_utilisateur = e.id_utilisateur
      LEFT JOIN inscriptions i ON i.id_eleve = e.id_eleve
      LEFT JOIN classes c ON c.id_classe = i.id_classe
      WHERE e.id_eleve = $1
    `, [id]);

    if (eleveResult.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Eleve non trouve' });
    }

    const notesResult = await pool.query(`
      SELECT trimestre, note, appreciation
      FROM notes
      WHERE id_eleve = $1
      ORDER BY trimestre
    `, [id]);

    const notes = notesResult.rows;
    const validNotes = notes.filter((n) => n.note !== null && !isNaN(n.note));
    const moyenne = validNotes.length > 0
      ? Number((validNotes.reduce((s, n) => s + Number(n.note), 0) / validNotes.length).toFixed(2))
      : null;

    res.json({
      success: true,
      eleve: eleveResult.rows[0],
      bulletins: notes,
      moyenne_generale: moyenne,
      mention: getMention(moyenne)
    });
  } catch (err) {
    console.error('Erreur GET bulletin eleve :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

router.post('/', async (req, res) => {
  const { notes } = req.body;

  if (!Array.isArray(notes) || notes.length === 0) {
    return res.status(400).json({ success: false, message: 'Aucune note fournie' });
  }

  try {
    for (const note of notes) {
      if (!note.id_eleve || !note.trimestre) {
        return res.status(400).json({ success: false, message: 'Chaque note doit contenir id_eleve et trimestre' });
      }

      const noteValue = note.note === null || note.note === '' ? null : Number(note.note);
      if (noteValue !== null && (isNaN(noteValue) || noteValue < 0 || noteValue > 20)) {
        return res.status(400).json({ success: false, message: 'Note invalide pour un ou plusieurs eleves' });
      }

      // Verifier si la note existe deja
      const checkResult = await pool.query(
        `SELECT id_note FROM notes WHERE id_eleve = $1 AND trimestre = $2`,
        [note.id_eleve, note.trimestre]
      );

      if (checkResult.rowCount > 0) {
        // UPDATE si la note existe
        await pool.query(
          `UPDATE notes SET note = $1, appreciation = $2 WHERE id_eleve = $3 AND trimestre = $4`,
          [noteValue, note.appreciation || null, note.id_eleve, note.trimestre]
        );
      } else {
        // INSERT si la note n'existe pas
        await pool.query(
          `INSERT INTO notes (id_eleve, trimestre, note, appreciation)
           VALUES ($1, $2, $3, $4)`,
          [note.id_eleve, note.trimestre, noteValue, note.appreciation || null]
        );
      }
    }

    res.json({ success: true, message: 'Notes enregistrees avec succes' });
  } catch (err) {
    console.error('Erreur POST notes :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { note, appreciation } = req.body;

  if (note !== undefined && (note === '' || note === null)) {
    return res.status(400).json({ success: false, message: 'La note ne peut pas etre vide' });
  }

  try {
    const result = await pool.query(
      `UPDATE notes SET note = $1, appreciation = $2 WHERE id_note = $3`,
      [note, appreciation || null, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Note non trouvee' });
    }

    res.json({ success: true, message: 'Note mise a jour' });
  } catch (err) {
    console.error('Erreur PUT note :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM notes WHERE id_note = $1', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Note non trouvee' });
    }

    res.json({ success: true, message: 'Note supprimee' });
  } catch (err) {
    console.error('Erreur DELETE note :', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;
