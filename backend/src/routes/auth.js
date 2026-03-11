const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Page de login
router.get('/', (req, res) => {
  if (req.session.user) {
    const role = req.session.user.role;
    return res.redirect(`/${role}/dashboard`);
  }
  res.render('login', { error: null });
});

// Traitement du formulaire de connexion
router.post('/login', async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return res.render('login', { error: 'Tous les champs sont obligatoires' });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM utilisateurs WHERE username = $1 AND role = $2 AND actif = true',
      [username, role]
    );

    if (result.rows.length === 0) {
      return res.render('login', { error: 'Identifiant ou rôle incorrect' });
    }

    const user = result.rows[0];

    // Pour l'instant comparaison en clair (à remplacer par bcrypt.compare)
    if (user.mot_de_passe !== password) {
      return res.render('login', { error: 'Mot de passe incorrect' });
    }

    // Connexion réussie
    req.session.user = {
      id: user.id_utilisateur,
      username: user.username,
      role: user.role,
      nom: user.nom,
      prenom: user.prenom
    };

    // Redirection selon rôle
    res.redirect(`/${role}/dashboard`);

  } catch (err) {
    console.error('Erreur lors de la connexion :', err);
    res.render('login', { error: 'Erreur serveur, réessayez plus tard' });
  }
});

// Déconnexion
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

module.exports = router;