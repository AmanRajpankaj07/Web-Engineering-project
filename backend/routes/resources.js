const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/resources
router.get('/', protect, async (req, res) => {
  try {
    const { type, status } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (req.user.role === 'agency') filter.managedBy = req.user._id;

    const resources = await Resource.find(filter)
      .populate('managedBy', 'name agencyName')
      .populate('deployedTo', 'title disasterType')
      .sort({ createdAt: -1 });

    res.json({ success: true, resources });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   POST /api/resources
router.post('/', protect, authorize('agency', 'dm'), async (req, res) => {
  try {
    const resource = await Resource.create({
      ...req.body,
      managedBy: req.user._id
    });
    res.status(201).json({ success: true, resource });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/resources/:id
router.put('/:id', protect, authorize('agency', 'dm'), async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, resource });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/resources/:id
router.delete('/:id', protect, authorize('dm'), async (req, res) => {
  try {
    await Resource.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Resource deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   GET /api/resources/summary
router.get('/summary', protect, authorize('dm', 'agency'), async (req, res) => {
  try {
    const summary = await Resource.aggregate([
      { $group: { _id: { type: '$type', status: '$status' }, count: { $sum: 1 }, totalQuantity: { $sum: '$quantity' } } }
    ]);
    res.json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;
