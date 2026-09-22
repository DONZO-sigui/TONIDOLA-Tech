const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const SETTINGS_FILE = path.join(__dirname, '../../../settings.json');

const loadSettings = () => {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
    }
  } catch {}
  return {};
};

// GET /api/settings
router.get('/', (_req, res) => {
  res.json({ success: true, settings: loadSettings() });
});

// POST /api/settings
router.post('/', (req, res) => {
  const settings = req.body;
  if (!settings || Object.keys(settings).length === 0) {
    return res.status(400).json({ success: false, message: 'Aucun paramètre envoyé' });
  }
  try {
    const current = loadSettings();
    const merged = { ...current, ...settings };
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(merged, null, 2), 'utf8');
    res.json({ success: true, message: 'Paramètres enregistrés', settings: merged });
  } catch (err) {
    console.error('Erreur save settings :', err);
    res.status(500).json({ success: false, message: 'Impossible de sauvegarder les paramètres' });
  }
});

module.exports = router;
