const mongoose = require('mongoose');
const Job = require('../models/Job');

// Helper to escape regex special characters
const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');

// @desc    Get all jobs for logged-in user with search, filter, sort & pagination
// @route   GET /api/jobs
// @access  Private
const getJobs = async (req, res, next) => {
  try {
    const { search, status, sort, page = 1, limit = 10 } = req.query;

    // Base query: only jobs belonging to current user
    const query = { user: req.user._id };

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
    const { company, position, location, status, salary, jobLink, notes, appliedDate } = req.body;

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
      appliedDate: appliedDate ? new Date(appliedDate) : new Date()
    });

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

    // Update allowable fields
    const fieldsToUpdate = [
      'company',
      'position',
      'location',
      'status',
      'salary',
      'jobLink',
      'notes',
      'appliedDate'
    ];

    fieldsToUpdate.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'appliedDate') {
          job[field] = new Date(req.body[field]);
        } else {
          job[field] = req.body[field];
        }
      }
    });

    const updatedJob = await job.save();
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

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getJobStats
};
