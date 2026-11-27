const mongoose = require('mongoose');
const Job = require('../models/Job');
const ActivityLog = require('../models/ActivityLog');

// Helper to escape regex special characters
const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');

// @desc    Get all jobs for logged-in user with search, filter, sort & pagination
// @route   GET /api/jobs
// @access  Private
const getJobs = async (req, res, next) => {
  try {
    const { search, status, sort, page = 1, limit = 10, includeArchived } = req.query;

    // Base query: only jobs belonging to current user
    const query = { user: req.user._id };

    // Exclude archived jobs by default
    if (includeArchived !== 'true') {
      query.archived = false;
    }

    // Search by company or position
    if (search && search.trim() !== '') {
      const cleanSearch = escapeRegex(search.trim());
      query.$or = [
        { company: { $regex: cleanSearch, $options: 'i' } },
        { position: { $regex: cleanSearch, $options: 'i' } }
      ];
    }

    // Filter by status if not 'All'
    if (status && status !== 'All' && ['Applied', 'Interview', 'Offer', 'Rejected'].includes(status)) {
      query.status = status;
    }

    // Determine sorting order
    let sortOptions = { appliedDate: -1, createdAt: -1 };
    if (sort === 'oldest') {
      sortOptions = { appliedDate: 1, createdAt: 1 };
    } else if (sort === 'company_asc') {
      sortOptions = { company: 1 };
    } else if (sort === 'company_desc') {
      sortOptions = { company: -1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (pageNum - 1) * limitNum;

    // Execute query with pagination & count total documents
    const [jobs, totalJobs] = await Promise.all([
      Job.find(query).sort(sortOptions).skip(skip).limit(limitNum),
      Job.countDocuments(query)
    ]);

    const totalPages = Math.ceil(totalJobs / limitNum) || 1;

    res.json({
      jobs,
      totalJobs,
      totalPages,
      currentPage: pageNum,
      limit: limitNum
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Private
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!job) {
      return res.status(404).json({ message: 'Job application not found' });
    }

    res.json(job);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new job application
// @route   POST /api/jobs
// @access  Private
const createJob = async (req, res, next) => {
  try {
    const { company, position, location, status, salary, jobLink, notes, appliedDate, interviewDate, followUpDate, priority, source, contactPerson, contactEmail, applicationUrl, tags } = req.body;

    if (!company || !position) {
      return res.status(400).json({ message: 'Please provide company and position' });
    }

    const job = await Job.create({
      user: req.user._id,
      company,
      position,
      location: location || 'Remote',
      status: status || 'Applied',
      salary: salary || '',
      jobLink: jobLink || '',
      notes: notes || '',
      appliedDate: appliedDate ? new Date(appliedDate) : new Date(),
      interviewDate: interviewDate ? new Date(interviewDate) : undefined,
      followUpDate: followUpDate ? new Date(followUpDate) : undefined,
      priority: priority || 'Medium',
      source: source || undefined,
      contactPerson: contactPerson || undefined,
      contactEmail: contactEmail || undefined,
      applicationUrl: applicationUrl || undefined,
      tags: tags || []
    });

    // Log activity - wrapped in try-catch to prevent failure from breaking job creation
    try {
      await ActivityLog.create({
        user: req.user._id,
        job: job._id,
        action: 'created',
        changes: []
      });
    } catch (activityError) {
      console.error('Failed to log activity for job creation:', activityError.message);
    }

    res.status(201).json(job);
  } catch (error) {
    next(error);
  }
};

// @desc    Update job application (full or status quick-change)
// @route   PUT /api/jobs/:id
// @access  Private
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!job) {
      return res.status(404).json({ message: 'Job application not found' });
    }

    // Capture old values before update
    const oldValues = {};
    const fieldsToUpdate = [
      'company',
      'position',
      'location',
      'status',
      'salary',
      'jobLink',
      'notes',
      'appliedDate',
      'interviewDate',
      'followUpDate',
      'priority',
      'source',
      'contactPerson',
      'contactEmail',
      'applicationUrl',
      'archived',
      'tags'
    ];

    // Track which fields are actually being changed
    const changes = [];
    fieldsToUpdate.forEach((field) => {
      if (req.body[field] !== undefined) {
        const oldValue = job[field];
        let newValue = req.body[field];

        // Handle date fields
        if (field === 'appliedDate' || field === 'interviewDate' || field === 'followUpDate') {
          newValue = newValue ? new Date(newValue) : null;
        }

        // Track the change if value is different
        if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
          changes.push({
            field,
            oldValue,
            newValue
          });
        }

        // Apply the update
        job[field] = newValue;
      }
    });

    const updatedJob = await job.save();

    // Log activity if there were changes - wrapped in try-catch
    if (changes.length > 0) {
      try {
        // Determine action type
        let action = 'updated';
        const statusChanged = changes.find((c) => c.field === 'status');
        const archivedChanged = changes.find((c) => c.field === 'archived');

        if (statusChanged) {
          action = 'status_changed';
        } else if (archivedChanged) {
          action = archivedChanged.newValue ? 'archived' : 'restored';
        }

        await ActivityLog.create({
          user: req.user._id,
          job: job._id,
          action,
          changes
        });
      } catch (activityError) {
        console.error('Failed to log activity for job update:', activityError.message);
      }
    }

    res.json(updatedJob);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete job application
// @route   DELETE /api/jobs/:id
// @access  Private
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!job) {
      return res.status(404).json({ message: 'Job application not found' });
    }

    res.json({ message: 'Job application deleted successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard metrics & monthly applications chart data
// @route   GET /api/jobs/stats
// @access  Private
const getJobStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Aggregate counts by status
    const statusCounts = await Job.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Format stats with defaults for each status
    const stats = {
      total: 0,
      applied: 0,
      interview: 0,
      offer: 0,
      rejected: 0
    };

    statusCounts.forEach((item) => {
      const key = item._id ? item._id.toLowerCase() : '';
      if (stats[key] !== undefined) {
        stats[key] = item.count;
      }
      stats.total += item.count;
    });

    // Aggregate applications grouped by year and month for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyData = await Job.aggregate([
      {
        $match: {
          user: userId,
          appliedDate: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$appliedDate' },
            month: { $month: '$appliedDate' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: {
          '_id.year': 1,
          '_id.month': 1
        }
      }
    ]);

    // Format month labels (e.g. "May", "Jun", etc.)
    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    // Build complete consecutive list of last 6 months so months with 0 apps still show on the bar chart
    const fullMonthlyList = [];
    const currentDate = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthNum = d.getMonth() + 1; // 1-12
      const monthLabel = `${monthNames[d.getMonth()]} ${String(year).slice(-2)}`;

      const found = monthlyData.find(
        (m) => m._id.year === year && m._id.month === monthNum
      );

      fullMonthlyList.push({
        name: monthLabel,
        applications: found ? found.count : 0
      });
    }

    res.json({
      stats,
      monthlyApplications: fullMonthlyList
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Archive job application
// @route   PATCH /api/jobs/:id/archive
// @access  Private
const archiveJob = async (req, res, next) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!job) {
      return res.status(404).json({ message: 'Job application not found' });
    }

    if (job.archived) {
      return res.status(400).json({ message: 'Job is already archived' });
    }

    job.archived = true;
    await job.save();

    // Log activity
    try {
      await ActivityLog.create({
        user: req.user._id,
        job: job._id,
        action: 'archived',
        changes: [{ field: 'archived', oldValue: false, newValue: true }]
      });
    } catch (activityError) {
      console.error('Failed to log archive activity:', activityError.message);
    }

    res.json({ message: 'Job archived successfully', job });
  } catch (error) {
    next(error);
  }
};

// @desc    Restore archived job application
// @route   PATCH /api/jobs/:id/restore
// @access  Private
const restoreJob = async (req, res, next) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!job) {
      return res.status(404).json({ message: 'Job application not found' });
    }

    if (!job.archived) {
      return res.status(400).json({ message: 'Job is not archived' });
    }

    job.archived = false;
    await job.save();

    // Log activity
    try {
      await ActivityLog.create({
        user: req.user._id,
        job: job._id,
        action: 'restored',
        changes: [{ field: 'archived', oldValue: true, newValue: false }]
      });
    } catch (activityError) {
      console.error('Failed to log restore activity:', activityError.message);
    }

    res.json({ message: 'Job restored successfully', job });
  } catch (error) {
    next(error);
  }
};

// @desc    Get advanced analytics
// @route   GET /api/jobs/analytics
// @access  Private
const getAdvancedAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Fetch all jobs for the user
    const allJobs = await Job.find({ user: userId, archived: false }).lean();

    const totalJobs = allJobs.length;

    // Calculate counts by status
    const appliedCount = allJobs.filter((j) => j.status === 'Applied').length;
    const interviewCount = allJobs.filter((j) => j.status === 'Interview').length;
    const offerCount = allJobs.filter((j) => j.status === 'Offer').length;
    const rejectedCount = allJobs.filter((j) => j.status === 'Rejected').length;

    // Response rate: (interviews + offers) / total * 100
    const responseRate = totalJobs > 0 ? (((interviewCount + offerCount) / totalJobs) * 100).toFixed(1) : 0;

    // Success rate: offers / total * 100
    const successRate = totalJobs > 0 ? ((offerCount / totalJobs) * 100).toFixed(1) : 0;

    // Average time from application to interview (days)
    const jobsWithInterview = allJobs.filter(
      (j) => j.appliedDate && j.interviewDate && j.interviewDate >= j.appliedDate
    );
    let avgTimeToInterview = 0;
    if (jobsWithInterview.length > 0) {
      const totalDays = jobsWithInterview.reduce((sum, j) => {
        const diffTime = new Date(j.interviewDate) - new Date(j.appliedDate);
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        return sum + diffDays;
      }, 0);
      avgTimeToInterview = (totalDays / jobsWithInterview.length).toFixed(1);
    }

    // Average time from interview to offer (days) - for jobs with status=Offer and interviewDate
    const jobsWithOffer = allJobs.filter(
      (j) => j.status === 'Offer' && j.interviewDate && j.updatedAt
    );
    let avgTimeToOffer = 0;
    if (jobsWithOffer.length > 0) {
      const totalDays = jobsWithOffer.reduce((sum, j) => {
        const diffTime = new Date(j.updatedAt) - new Date(j.interviewDate);
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        return sum + (diffDays > 0 ? diffDays : 0);
      }, 0);
      avgTimeToOffer = (totalDays / jobsWithOffer.length).toFixed(1);
    }

    // Applications by source
    const sourceCounts = {};
    allJobs.forEach((j) => {
      const source = j.source || 'Other';
      sourceCounts[source] = (sourceCounts[source] || 0) + 1;
    });
    const applicationsBySource = Object.keys(sourceCounts).map((source) => ({
      name: source,
      count: sourceCounts[source]
    }));

    // Applications by priority
    const priorityCounts = {
      High: 0,
      Medium: 0,
      Low: 0
    };
    allJobs.forEach((j) => {
      const priority = j.priority || 'Medium';
      if (priorityCounts[priority] !== undefined) {
        priorityCounts[priority]++;
      }
    });
    const applicationsByPriority = Object.keys(priorityCounts).map((priority) => ({
      name: priority,
      count: priorityCounts[priority]
    }));

    // Weekly trends for last 3 months
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const recentJobs = allJobs.filter((j) => new Date(j.appliedDate) >= threeMonthsAgo);

    // Group by week
    const weeklyData = {};
    recentJobs.forEach((j) => {
      const date = new Date(j.appliedDate);
      // Get week number (simple: start of week is Monday)
      const weekStart = new Date(date);
      const day = weekStart.getDay();
      const diff = weekStart.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is Sunday
      weekStart.setDate(diff);
      weekStart.setHours(0, 0, 0, 0);
      const weekKey = weekStart.toISOString().split('T')[0];

      weeklyData[weekKey] = (weeklyData[weekKey] || 0) + 1;
    });

    const weeklyTrends = Object.keys(weeklyData)
      .sort()
      .map((week) => ({
        week,
        applications: weeklyData[week]
      }));

    res.json({
      responseRate: parseFloat(responseRate),
      successRate: parseFloat(successRate),
      avgTimeToInterview: parseFloat(avgTimeToInterview),
      avgTimeToOffer: parseFloat(avgTimeToOffer),
      applicationsBySource,
      applicationsByPriority,
      weeklyTrends
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getJobStats,
  archiveJob,
  restoreJob,
  getAdvancedAnalytics
};
