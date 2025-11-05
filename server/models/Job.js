const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const JobSchema = new Schema({
  type: {
    type: String,
    required: true,
    enum: ['Industry Project', 'Internship', 'Placement']
  },
  company: {
    type: String,
    required: true
  },
  skills: {
    type: String,
    required: true
  },
  branch: {
    type: String,
    required: true
  },
  year: {
    type: String,
    required: true
  },
  duration: {
    type: String,
    required: true
  },
  compensation: {
    type: String,
    required: true
  },
  postedBy: {
    type: String,
    default: 'Admin'
  },
  logo: {
    type: String,
    default: function() {
      return this.company.substring(0, 2);
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Job', JobSchema);