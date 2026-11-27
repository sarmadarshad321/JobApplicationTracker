const ActivityLog = require('../models/ActivityLog');
const Job = require('../models/Job');

// @desc    Get activity timeline for a job
// @route   GET /api/activities/:jobId
// @access  Private
exports.getActivityTimeline = async (req, res) => {
  try {
    const { jobId } = req.params;

    // Verify job exists and belongs to user
    const job = await Job.findOne({ _id: jobId, user: req.user._id });
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Fetch activity timeline
    const activities = await ActivityLog.find({ job: jobId, user: req.user._id })
      .sort({ timestamp: -1 })
      .populate('user', 'name')
      .lean();

    res.json({ activities });
  } catch (error) {
    console.error('Error fetching activity timeline:', error);
    res.status(500).json({ message: 'Server error fetching activity timeline' });
  }
};
