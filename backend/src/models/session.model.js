const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  roleId: { type: mongoose.Schema.Types.ObjectId, required: true },
  version: { type: Number, required: true },
  tokenHash: {
    unique: true,
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    expires: 0,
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
}, {
  timestamps: true,
});

sessionSchema.index({ userId: 1, revoked: 1 });
const Session = mongoose.model('Session', sessionSchema);

module.exports = { Session, sessionSchema };
