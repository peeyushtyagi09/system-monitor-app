// src/routes/systemActions.js
const express = require('express');
const router = express.Router();
const actions = require('../services/systemActions');

router.post('/clear-temp', async (req, res) => {
  try {
    const result = await actions.clearTemp();
    res.json({ success: true, result });
  } catch (err) {
    console.error('[actions] clear-temp error', err);
    res.status(500).json({ success: false, error: String(err.message || err) });
  }
});

router.post('/flush-dns', async (req, res) => {
  try {
    const result = await actions.flushDNS();
    res.json({ success: true, result });
  } catch (err) {
    console.error('[actions] flush-dns error', err);
    res.status(500).json({ success: false, error: String(err.message || err) });
  }
});

router.post('/kill', async (req, res) => {
  try {
    const { pid } = req.body;
    console.log('[actions] Kill request received for PID:', pid);
    if (!pid || isNaN(Number(pid))) {
      return res.status(400).json({ success: false, error: 'Invalid pid' });
    }
    const result = await actions.killProcess(pid);
    res.json({ success: true, result });
  } catch (err) {
    console.error('[actions] Kill error:', err);
    res.status(500).json({ success: false, error: String(err.message || err) });
  }
});

router.post('/restart', async (req, res) => {
  try {
    const result = await actions.restart();
    res.json({ success: true, result });
  } catch (err) {
    console.error('[actions] restart error', err);
    res.status(500).json({ success: false, error: String(err.message || err) });
  }
});

router.post('/shutdown', async (req, res) => {
  try {
    const result = await actions.shutdown();
    res.json({ success: true, result });
  } catch (err) {
    console.error('[actions] shutdown error', err);
    res.status(500).json({ success: false, error: String(err.message || err) });
  }
});

router.post('/hibernate', async (req, res) => {
  try {
    const result = await actions.hibernate();
    res.json({ success: true, result });
  } catch (err) {
    console.error('[actions] hibernate error', err);
    res.status(500).json({ success: false, error: String(err.message || err) });
  }
});

module.exports = router;
