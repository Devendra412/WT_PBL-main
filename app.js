const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

console.log('🔍 Mongo URI loaded:', process.env.MONGO_URI ? '✅ Yes' : '❌ No');

mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 15000,
  socketTimeoutMS: 45000,
  family: 4, // Force IPv4 to avoid DNS/IPv6 issues on macOS
})
  .then(() => console.log('✅ Mongoose connected to MongoDB Atlas (verified connection)'))
  .catch((err) => console.error('❌ Mongoose failed to connect:', err.message));


// ✅ Test route (responds to browser and curl)
app.get('/', (req, res) => {
  console.log('✅ GET / request received');
  res.status(200).send('<h2>Server is running and connected to MongoDB Atlas!</h2>');
});

// Simple API test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend API is working and connected to MongoDB!' });
});

// ======= JOBS / INTERNSHIPS / INDUSTRY PROJECTS API =======
const Job = require('./server/models/Job');

app.get('/api/dbcheck', async (req, res) => {
  try {
    if (!mongoose.connection.readyState) {
      return res.status(500).json({ connected: false, message: 'Mongoose not ready yet' });
    }

    const collections = await mongoose.connection.db.listCollections().toArray();
    res.json({
      connected: true,
      db: mongoose.connection.name,
      collections: collections.map(c => c.name),
    });
  } catch (err) {
    console.error('DB Check Error:', err);
    res.status(500).json({ connected: false, error: err.message });
  }
});


// GET /api/jobs  (optionally filtered by ?type=Internship or ?type=Industry+Project)
app.get('/api/jobs', async (req, res) => {
  try {
    // ✅ 1️⃣ Check if the database connection is ready
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database not ready' });
    }

    // ✅ 2️⃣ Prepare a filter (optional)
    const filter = {};
    if (req.query.type) filter.type = decodeURIComponent(req.query.type);

    // ✅ 3️⃣ Query MongoDB for jobs
    const jobs = await Job.find(filter).sort({ createdAt: -1 });

    // ✅ 4️⃣ Send jobs back to frontend
    return res.json(jobs);
  } catch (err) {
    // ✅ 5️⃣ Handle unexpected errors gracefully
    console.error('GET /api/jobs error:', err);
    return res.status(500).json({ error: err.message });
  }
});


// GET /api/jobs/:id
app.get('/api/jobs/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    return res.json(job);
  } catch (err) {
    console.error('GET /api/jobs/:id error:', err);
    return res.status(500).json({ error: 'Failed to fetch job' });
  }
});

// POST /api/jobs
app.post('/api/jobs', async (req, res) => {
  try {
    // expect body: { type, company, skills, branch, year, duration, compensation, postedBy, logo? }
    const job = new Job(req.body);
    await job.save();
    return res.status(201).json(job);
  } catch (err) {
    console.error('POST /api/jobs error:', err);
    return res.status(500).json({ error: 'Failed to create job', details: err.message });
  }
});

// PUT /api/jobs/:id
app.put('/api/jobs/:id', async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    return res.json(job);
  } catch (err) {
    console.error('PUT /api/jobs/:id error:', err);
    return res.status(500).json({ error: 'Failed to update job' });
  }
});

// DELETE /api/jobs/:id
app.delete('/api/jobs/:id', async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    return res.json({ message: 'Job deleted' });
  } catch (err) {
    console.error('DELETE /api/jobs/:id error:', err);
    return res.status(500).json({ error: 'Failed to delete job' });
  }
});


// Catch-all route for any other URL (Express 5+ compatible)
app.use((req, res) => {
  res.status(404).send('<h3>404 - Not Found</h3>');
});


// Start server
const PORT = process.env.PORT || 8080;
mongoose.connection.once('open', () => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log('📡 MongoDB connection fully open — ready for queries');
  });
});

