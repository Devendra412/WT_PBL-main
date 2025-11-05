//server/routes/api/jobs.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/authMiddleware');
const Job = require('../../models/Job');

// @route   GET api/jobs
// @desc    Get all jobs or filtered by type, year, branch, skills, etc.
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Destructure 'type' and collect all other filters into a 'filters' object
    const { type, ...filters } = req.query;
    
    const mongoQuery = {};

    // 1. Add 'type' to the query if it exists
    if (type) {
      mongoQuery.type = type;
    }

    // 2. Dynamically build '$in' queries for all other filters
    for (const key in filters) {
      const value = filters[key];

      // Use [].concat(value) to ensure 'value' is an array,
      // as req.query puts single values as strings and multiple as arrays.
      // The $in operator works perfectly with an array.
      
      // Handle the mismatch: filter key is 'faculty', DB field is 'postedBy'
      if (key === 'faculty') {
        mongoQuery.postedBy = { $in: [].concat(value) };
      } else {
        // For all other keys (year, branch, skills, duration), use the key directly
        mongoQuery[key] = { $in: [].concat(value) };
      }
    }

    // Your mongoQuery object will now look something like:
    // {
    //   type: 'Industry Project',
    //   year: { '$in': ['Third year'] },
    //   skills: { '$in': ['Data science', 'Full Stack Development'] }
    // }

    const jobs = await Job.find(mongoQuery).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/jobs/:id
// @desc    Get job by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }
    
    res.json(job);
  } catch (err) {
    console.error(err.message);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Job not found' });
    }
    
    res.status(500).send('Server Error');
  }
});

// @route   POST api/jobs
// @desc    Create a new job
// @access  Private (Admin only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    console.log(req.user)
    // Check if user is admin (you should have this field in your User model)
    if (req.user.role != "admin") {
      return res.status(403).json({ msg: 'Access denied. Admin privileges required.' });
    }

    const newJob = new Job({
      type: req.body.type,
      company: req.body.company,
      skills: req.body.skills,
      branch: req.body.branch,
      year: req.body.year,
      duration: req.body.duration,
      compensation: req.body.compensation,
      postedBy: req.body.postedBy || 'Admin',
      logo: req.body.logo || req.body.company.substring(0, 2)
    });

    const job = await newJob.save();
    res.json(job);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/jobs/:id
// @desc    Update a job
// @access  Private (Admin only)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role != "admin") {
      return res.status(403).json({ msg: 'Access denied. Admin privileges required.' });
    }

    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }

    // Update fields
    if (req.body.type) job.type = req.body.type;
    if (req.body.company) job.company = req.body.company;
    if (req.body.skills) job.skills = req.body.skills;
    if (req.body.branch) job.branch = req.body.branch;
    if (req.body.year) job.year = req.body.year;
    if (req.body.duration) job.duration = req.body.duration;
    if (req.body.compensation) job.compensation = req.body.compensation;
    if (req.body.postedBy) job.postedBy = req.body.postedBy;
    if (req.body.logo) job.logo = req.body.logo;

    await job.save();
    res.json(job);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/jobs/:id
// @desc    Delete a job
// @access  Private (Admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role != "admin") {
      return res.status(403).json({ msg: 'Access denied. Admin privileges required.' });
    }

    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }

    await job.deleteOne(); // Using deleteOne() instead of remove() which is deprecated
    res.json({ msg: 'Job removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;