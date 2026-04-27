const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Report = require('../models/Report');
const { protect, authorize } = require('../middleware/auth');

// Multer setup for image uploads
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images allowed'), false);
  }
});

// @route   GET /api/reports
router.get('/', protect, async (req, res) => {
  try {
    const { status, disasterType, severity, page = 1, limit = 20 } = req.query;
    const filter = {};

    // Citizens only see their own reports
    if (req.user.role === 'citizen') filter.reportedBy = req.user._id;
    if (status) filter.status = status;
    if (disasterType) filter.disasterType = disasterType;
    if (severity) filter.severity = severity;

    const reports = await Report.find(filter)
      .populate('reportedBy', 'name email phone')
      .populate('assignedAgency', 'name agencyName agencyType')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Report.countDocuments(filter);

    res.json({
      success: true,
      reports,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reports/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('reportedBy', 'name email phone location')
      .populate('assignedAgency', 'name agencyName agencyType phone location')
      .populate('assignedTo', 'name email role')
      .populate('updates.updatedBy', 'name role');

    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    // Citizens can only see their own reports
    if (req.user.role === 'citizen' && report.reportedBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   POST /api/reports
router.post('/', protect, authorize('citizen'), upload.array('images', 5), async (req, res) => {
  try {
    const { title, description, disasterType, severity, location } = req.body;

    const images = req.files?.map(file => ({
      url: `/uploads/${file.filename}`,
      filename: file.filename
    })) || [];

    const report = await Report.create({
      title, description, disasterType,
      severity: severity || 'medium',
      location: typeof location === 'string' ? JSON.parse(location) : location,
      images,
      reportedBy: req.user._id
    });

    await report.populate('reportedBy', 'name email phone');

    res.status(201).json({ success: true, message: 'Report submitted successfully', report });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/reports/:id/status — Agency/DM update status
router.put('/:id/status', protect, authorize('agency', 'dm'), async (req, res) => {
  try {
    const { status, dmNotes, resourcesDeployed, estimatedAffected } = req.body;

    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    report.status = status || report.status;
    if (dmNotes) report.dmNotes = dmNotes;
    if (resourcesDeployed) report.resourcesDeployed = resourcesDeployed;
    if (estimatedAffected) report.estimatedAffected = estimatedAffected;
    if (status === 'resolved') report.resolvedAt = new Date();

    report.updates.push({
      message: `Status updated to ${status}`,
      updatedBy: req.user._id
    });

    await report.save();
    res.json({ success: true, message: 'Report updated', report });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/reports/:id/assign — DM assigns to agency
router.put('/:id/assign', protect, authorize('dm'), async (req, res) => {
  try {
    const { agencyId } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      {
        assignedAgency: agencyId,
        status: 'in_progress',
        $push: { updates: { message: 'Assigned to agency', updatedBy: req.user._id } }
      },
      { new: true }
    ).populate('assignedAgency', 'name agencyName');

    res.json({ success: true, message: 'Report assigned to agency', report });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   POST /api/reports/:id/update — Add update message
router.post('/:id/update', protect, authorize('agency', 'dm'), async (req, res) => {
  try {
    const { message } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { $push: { updates: { message, updatedBy: req.user._id } } },
      { new: true }
    ).populate('updates.updatedBy', 'name role');

    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reports/stats/overview — DM dashboard stats
router.get('/stats/overview', protect, authorize('dm'), async (req, res) => {
  try {
    const [total, pending, inProgress, resolved, fake, critical] = await Promise.all([
      Report.countDocuments(),
      Report.countDocuments({ status: 'pending' }),
      Report.countDocuments({ status: 'in_progress' }),
      Report.countDocuments({ status: 'resolved' }),
      Report.countDocuments({ status: 'fake' }),
      Report.countDocuments({ severity: 'critical' })
    ]);

    const byType = await Report.aggregate([
      { $group: { _id: '$disasterType', count: { $sum: 1 } } }
    ]);

    res.json({ success: true, stats: { total, pending, inProgress, resolved, fake, critical, byType } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;
