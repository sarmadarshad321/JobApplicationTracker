const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    company: {
      type: String,
      required: [true, 'Please provide the company name'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters']
    },
    position: {
      type: String,
      required: [true, 'Please provide the job position / title'],
      trim: true,
      maxlength: [100, 'Position title cannot exceed 100 characters']
    },
    location: {
      type: String,
      trim: true,
      default: 'Remote',
      maxlength: [100, 'Location cannot exceed 100 characters']
    },
    status: {
      type: String,
      enum: {
        values: ['Applied', 'Interview', 'Offer', 'Rejected'],
        message: '{VALUE} is not a supported status'
      },
      default: 'Applied'
    },
    salary: {
      type: String,
      trim: true,
      default: ''
    },
    jobLink: {
      type: String,
      trim: true,
      default: ''
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    },
    appliedDate: {
      type: Date,
      default: Date.now
    },
    interviewDate: {
      type: Date
    },
    followUpDate: {
      type: Date
    },
    priority: {
      type: String,
      enum: {
        values: ['High', 'Medium', 'Low'],
        message: '{VALUE} is not a supported priority level'
      },
      default: 'Medium'
    },
    source: {
      type: String,
      trim: true
    },
    contactPerson: {
      type: String,
      trim: true
    },
    contactEmail: {
      type: String,
      trim: true
    },
    applicationUrl: {
      type: String,
      trim: true
    },
    archived: {
      type: Boolean,
      default: false
    },
    tags: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// Compound index for user query performance with pagination & sorting
jobSchema.index({ user: 1, appliedDate: -1 });
// Compound index for efficient filtering of archived jobs
jobSchema.index({ user: 1, archived: 1 });

module.exports = mongoose.model('Job', jobSchema);
