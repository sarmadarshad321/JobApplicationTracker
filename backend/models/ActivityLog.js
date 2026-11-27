const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true
    },
    action: {
      type: String,
      enum: {
        values: ['created', 'updated', 'status_changed', 'archived', 'restored'],
        message: '{VALUE} is not a supported action'
      },
      required: true
    },
    changes: [
      {
        field: String,
        oldValue: mongoose.Schema.Types.Mixed,
        newValue: mongoose.Schema.Types.Mixed
      }
    ],
    timestamp: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: false // Using custom timestamp field
  }
);

// Compound index for efficient timeline queries
activityLogSchema.index({ job: 1, timestamp: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
