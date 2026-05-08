
// backend/routes/auth.js
const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const normalizeRole = (role) => {
  if (!role) return null;
  const normalized = role.toLowerCase();
  if (normalized === 'professeur') return 'prof';
  return normalized;
};

// ========================
// CONNEXION (LOGIN)
// ========================
router.post('/login', async (req, res) => {
  const { username, password, role } = req.body;
  const normalizedRole = normalizeRole(role);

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
    if (normalizedRole && user.role !== normalizedRole) {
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
// INSCRIPTION / REGISTER
// ========================
router.post('/register', async (req, res) => {
  const {
    role,
    username,
    password,
    nom,
    prenom,
    email,
    telephone,
    matiere_principale,
    sexe,
    dateNaissance
  } = req.body;

  if (!role || !username || !password || !nom || !prenom) {
    return res.status(400).json({
      success: false,
      message: 'role, username, password, nom et prenom sont obligatoires'
    });
  }

  const normalizedRole = normalizeRole(role);
  const allowedRoles = ['admin', 'prof', 'eleve'];
  if (!allowedRoles.includes(normalizedRole)) {
    return res.status(400).json({ success: false, message: 'Rôle invalide' });
  }

  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Le mot de passe doit contenir au moins 6 caractères' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const userResult = await pool.query(
      `INSERT INTO utilisateurs (username, mot_de_passe, nom, prenom, email, role)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id_utilisateur`,
      [username.trim(), hashedPassword, nom.trim(), prenom.trim(), email || null, normalizedRole]
    );

    const idUtilisateur = userResult.rows[0].id_utilisateur;

    if (normalizedRole === 'prof') {
      await pool.query(
        `INSERT INTO professeurs (id_utilisateur, matiere_principale, telephone, statut)
         VALUES ($1, $2, $3, 'Actif')`,
        [idUtilisateur, matiere_principale || null, telephone || null]
      );
    }

    if (normalizedRole === 'eleve') {
      await pool.query(
        `INSERT INTO eleves (id_utilisateur, matricule, date_naissance, sexe)
         VALUES ($1, $2, $3, $4)`,
        [idUtilisateur, username.trim(), dateNaissance || null, sexe || null]
      );
    }

    res.status(201).json({ success: true, message: 'Inscription réussie' });
  } catch (err) {
    console.error('Erreur register :', err);
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Cet identifiant existe déjà' });
    }
    res.status(500).json({ success: false, message: 'Erreur serveur lors de l’inscription' });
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
