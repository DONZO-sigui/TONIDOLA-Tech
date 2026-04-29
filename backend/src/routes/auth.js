// backend/routes/auth.js
const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// ========================
// CONNEXION (LOGIN)
// ========================
router.post('/login', async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: "Email/Username et mot de passe sont obligatoires"
    });
  }

  try {
    // Rechercher l'utilisateur par username ou email
    const userResult = await pool.query(
      `SELECT id_utilisateur, username, mot_de_passe, role, prenom, nom 
       FROM utilisateurs 
       WHERE (username = $1 OR email = $1)`,
      [username]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Identifiant ou mot de passe incorrect"
      });
    }

    const user = userResult.rows[0];

    // Vérifier le mot de passe
    const passwordMatch = await bcrypt.compare(password, user.mot_de_passe);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Identifiant ou mot de passe incorrect"
      });
    }

    // Vérifier que le rôle correspond (sécurité supplémentaire)
    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: "Vous n'avez pas les droits pour ce rôle"
      });
    }

    // Connexion réussie → on renvoie les infos utilisateur
    res.json({
      success: true,
      message: "Connexion réussie",
      user: {
        id: user.id_utilisateur,
        username: user.username,
        prenom: user.prenom,
        nom: user.nom,
        role: user.role
      }
    });

  } catch (err) {
    console.error('Erreur login :', err);
    res.status(500).json({
      success: false,
      message: "Erreur serveur lors de la connexion"
    });
  }
});

// ========================
// MOT DE PASSE OUBLIÉ (déjà fait précédemment)
// ========================
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: "Email obligatoire" });
  }

  try {
    const userResult = await pool.query(
      `SELECT id_utilisateur, prenom, nom, email 
       FROM utilisateurs 
       WHERE email = $1 OR username = $1`,
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Aucun compte trouvé avec cet email" });
    }

    const user = userResult.rows[0];
    const resetToken = crypto.randomBytes(32).toString('hex');
    const tokenExpiry = new Date(Date.now() + 30 * 60 * 1000);

    await pool.query(
      `UPDATE utilisateurs 
       SET reset_password_token = $1, reset_password_expires = $2 
       WHERE id_utilisateur = $3`,
      [resetToken, tokenExpiry, user.id_utilisateur]
    );

    console.log(`🔑 Lien de réinitialisation pour ${user.prenom} ${user.nom}`);
    console.log(`Email : ${user.email}`);
    console.log(`Token : ${resetToken}`);

    res.json({
      success: true,
      message: "Un lien de réinitialisation a été envoyé à votre email",
      debug_token: resetToken   // À supprimer en production
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
});

module.exports = router;
