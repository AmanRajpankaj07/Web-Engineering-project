const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  disasterType: {
    type: String,
    enum: ['flood', 'fire', 'earthquake', 'cyclone', 'landslide', 'accident', 'medical', 'other'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'in_progress', 'resolved', 'fake'],
    default: 'pending'
  },
  location: {
    address: { type: String, required: true },
    city: String,
    state: String,
    pincode: String,
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  },
  images: [{
    url: String,
    filename: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedAgency: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // AI Analysis Results
  aiAnalysis: {
    isFakeReport: { type: Boolean, default: false },
    fakeConfidence: { type: Number, default: 0 }, // 0-100
    analysisReason: String,
    suggestedResources: [String],
    urgencyScore: { type: Number, default: 50 }, // 0-100
    analyzedAt: Date
  },
  // DM Notes
  dmNotes: String,
  resolvedAt: Date,
  estimatedAffected: Number,
  resourcesDeployed: [String],
  updates: [{
    message: String,
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedAt: { type: Date, default: Date.now }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Report', reportSchema);
