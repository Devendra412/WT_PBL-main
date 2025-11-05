const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const auth = require('../middleware/authMiddleware');

// Get all jobs (public route)
router.get('/', async (req, res) => {
  try {
    const { type, search, branch, year, skills } = req.query;
    
    // Build query object
    let query = {};
    
    // Filter by type if provided
    if (type) {
      query.type = type;
    }
    
    // Search in company or skills
    if (search) {
      query.$or = [
        { company: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Filter by branch if provided
    if (branch) {
      query.branch = branch;
    }
    
    // Filter by year if provided
    if (year) {
      query.year = year;
    }
    
    // Filter by skills if provided
    if (skills) {
      query.skills = { $regex: skills, $options: 'i' };
    }
    
    // Get jobs and sort by creation date (newest first)
    const jobs = await Job.find(query).sort({ createdAt: -1 });
    
    res.json(jobs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get job by ID (public route)
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }
    
    res.json(job);
  } catch (err) {
    console.error(err.message);
    
    // Check if error is due to invalid ObjectId
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Job not found' });
    }
    
    res.status(500).send('Server Error');
  }
});

// Create a new job (admin only)
router.post('/', auth.adminAuth, async (req, res) => {
  try {
    const { 
      type, 
      company, 
      skills, 
      branch, 
      year, 
      duration, 
      compensation, 
      postedBy, 
      logo 
    } = req.body;
    
    // Create new job
    const newJob = new Job({
      type,
      company,
      skills,
      branch,
      year,
      duration,
      compensation,
      postedBy: postedBy || 'Admin',
      logo: logo || company.substring(0, 2).toUpperCase()
    });
    
    // Save to DB
    const job = await newJob.save();
    
    res.json(job);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Update a job (admin only)
router.put('/:id', auth.adminAuth, async (req, res) => {
  try {
    const { 
      type, 
      company, 
      skills, 
      branch, 
      year, 
      duration, 
      compensation, 
      postedBy, 
      logo 
    } = req.body;
    
    // Build job object
    const jobFields = {};
    if (type) jobFields.type = type;
    if (company) jobFields.company = company;
    if (skills) jobFields.skills = skills;
    if (branch) jobFields.branch = branch;
    if (year) jobFields.year = year;
    if (duration) jobFields.duration = duration;
    if (compensation) jobFields.compensation = compensation;
    if (postedBy) jobFields.postedBy = postedBy;
    if (logo) jobFields.logo = logo;
    
    // Update job
    let job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }
    
    job = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: jobFields },
      { new: true }
    );
    
    res.json(job);
  } catch (err) {
    console.error(err.message);
    
    // Check if error is due to invalid ObjectId
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Job not found' });
    }
    
    res.status(500).send('Server Error');
  }
});

// Delete a job (admin only)
router.delete('/:id', auth.adminAuth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }
    
    await job.remove();
    
    res.json({ msg: 'Job removed' });
  } catch (err) {
    console.error(err.message);
    
    // Check if error is due to invalid ObjectId
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Job not found' });
    }
    
    res.status(500).send('Server Error');
  }
});

module.exports = router;