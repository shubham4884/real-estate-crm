const mongoose = require('mongoose');

const masterSchema = new mongoose.Schema({
  source: {
    type: String,
    required: true,
    trim: true,
    enum: [
      'website',
      'referral',
      'partner',
      'social_media',
      'walk_in',
      'other'
    ],
    lowercase: true,
  },
  status: {
    type: String,
    required: true,
    trim: true,
    enum: ['available', 'reserved', 'booked', 'sold'],
    default: 'available',
  },
  type: {
    type: String,
    trim: true,
    enum: [
      'apartment',
      'villa',
      'townhouse',
      'commercial',
      'land',
      'other'
    ],
  },
  amenities: [{
    type: String,
    trim: true,
  }],
  location: {
    type: String,
    trim: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

masterSchema.index({ source: 1, status: 1 });
masterSchema.index({ type: 1 });

const MasterData = mongoose.model('MasterData', masterSchema);

module.exports = { MasterData, masterSchema };