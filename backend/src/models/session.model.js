const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  tokenHash: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    index: true,
  },
  revoked: {
    type: Boolean,
    default: false,
    index: true,
  },
  userAgent: {
    type: String,
    trim: true,
  },
  ipAddress: {
    type: String,
    trim: true,
  },
  replacedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
  },
}, {
  timestamps: true,
});

sessionSchema.index({ userId: 1, revoked: 1 });
const Session = mongoose.model('Session', sessionSchema);

module.exports = { Session, sessionSchema };
