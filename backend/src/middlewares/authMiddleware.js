module.exports = {
  isAdmin: (req, res, next) => {
    if (req.session.user && req.session.user.role === 'admin') {
      return next();
    }
    res.status(403).render('403');
  },

  isProf: (req, res, next) => {
    if (req.session.user && req.session.user.role === 'prof') {
      return next();
    }
    res.status(403).render('403');
  },

  isEleve: (req, res, next) => {
    if (req.session.user && req.session.user.role === 'eleve') {
      return next();
    }
    res.status(403).render('403');
  },

  isAuthenticated: (req, res, next) => {
    if (req.session.user) {
      return next();
    }
    res.redirect('/');
  }
};