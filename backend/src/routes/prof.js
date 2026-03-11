const express = require('express');
const router = express.Router();
const { isAuthenticated, isProf } = require('../middlewares/authMiddleware');

router.get('/dashboard', isAuthenticated, isProf, (req, res) => {
  res.render('prof/dashboard', { user: req.session.user });  // ← ajoute -prof ici
});

module.exports = router;