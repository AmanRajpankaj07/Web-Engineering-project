const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/alerts
router.get('/', protect, async (req, res) => {
  try {
    const filter = { isActive: true };
    
    // Citizens see alerts for their roles and area
    const alerts = await Alert.find(filter)
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json({ success: true, alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   POST /api/alerts — DM creates alerts
router.post('/', protect, authorize('dm'), async (req, res) => {
  try {
    const alert = await Alert.create({ ...req.body, createdBy: req.user._id });
    await alert.populate('createdBy', 'name role');
    res.status(201).json({ success: true, message: 'Alert created', alert });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/alerts/:id
router.put('/:id', protect, authorize('dm'), async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });
    res.json({ success: true, alert });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/alerts/:id
router.delete('/:id', protect, authorize('dm'), async (req, res) => {
  try {
    await Alert.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Alert deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;
