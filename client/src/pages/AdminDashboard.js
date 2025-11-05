//client/src/pages/AdminDashboard.js
import React, { useState, useEffect } from 'react'; 
import axios from 'axios';
import TopNav from '../components/TopNav';
import SearchBar from '../components/SearchBar';
import JobCard from '../components/JobCard';
import '../App.css';

const API_URL = 'http://3.88.158.15:8080/api';


const AdminDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({
    year: [],
    branch: [],
    skills: [],
    duration: [],
    faculty: []
  });
  const [successMessage, setSuccessMessage] = useState(null);
  const [jobCount, setJobCount] = useState(0);
  const [activeCategory, setActiveCategory] = useState('Industry Projects');
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentJobId, setCurrentJobId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    skills: '',
    company: '',
    branch: '',
    year: '',
    duration: '',
    compensation: '',
    postedBy: '',
    logo: ''
  });

  // Get token from localStorage
  const token = localStorage.getItem('token');
  
  // Set auth header
  const config = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  };
 
// Fetch jobs based on category AND filters
  useEffect(() => {
    const fetchJobs = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Convert UI category name to database type value
        let type;
        switch(activeCategory) {
          case 'Internships':
            type = 'Internship';
            break;
          case 'Placements':
            type = 'Placement';
            break;
          case 'Industry Projects':
          default:
            type = 'Industry Project';
            break;
        }

        // --- THIS IS THE NEW PART ---
        // Create query parameters
        const params = new URLSearchParams({ type });
        
        // Add all filter arrays to the parameters
        Object.keys(filters).forEach(key => {
          filters[key].forEach(value => {
            // This will create ?year=Third year&year=Second year etc.
            params.append(key, value);
          });
        });
        // --- END OF NEW PART ---

        // Make the API call with the new filter parameters
        const response = await axios.get(`${API_URL}/jobs?${params.toString()}`);
        
        setJobs(response.data);
        setJobCount(response.data.length);
      } catch (err) {
        console.error('Error fetching jobs:', err);
        setError('Failed to load jobs. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, [activeCategory, filters]); // 👈 Make sure 'filters' is here

  const filterOptions = {
    year: [
      { name: 'B.tech Year', count: 38 },
      { name: 'Third year', count: 50 },
      { name: 'Second year', count: 45 }
    ],
    branch: [
      { name: 'All branches', count: 159 },
      { name: 'CSE', count: 36 },
      { name: 'IT', count: 50 },
      { name: 'AIDs', count: 76 },
      { name: 'EntC', count: 15 }
    ],
    skills: [
      { name: 'Full Stack Development', count: 159 },
      { name: 'Data science', count: 38 },
      { name: 'Machine Learning', count: 50 },
      { name: 'Cyber security', count: 76 },
      { name: 'Cloud computing', count: 15 }
    ],
    duration: [
      { name: '2 months', count: 38 },
      { name: '3 months', count: 50 },
      { name: '6 months', count: 45 }
    ],
    faculty: [
      { name: 'faculty 1', count: 38 },
      { name: 'faculty 2', count: 50 },
      { name: 'faculty 3', count: 45 }
    ]
  };

  const handleFilterChange = (category, value) => {
    setFilters(prevFilters => {
      const updatedFilters = { ...prevFilters };
      
      if (updatedFilters[category].includes(value)) {
        updatedFilters[category] = updatedFilters[category].filter(item => item !== value);
      } else {
        updatedFilters[category] = [...updatedFilters[category], value];
      }
      
      return updatedFilters;
    });
  };

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
  };
  
  const handleOpenModal = (job = null) => {
    if (job) {
      // Edit mode
      setEditMode(true);
      setCurrentJobId(job._id);
      setFormData({
        skills: job.skills,
        company: job.company,
        branch: job.branch,
        year: job.year,
        duration: job.duration,
        compensation: job.compensation,
        postedBy: job.postedBy || '',
        logo: job.logo || ''
      });
    } else {
      // Add mode
      setEditMode(false);
      setCurrentJobId(null);
      setFormData({
        skills: '',
        company: '',
        branch: '',
        year: '',
        duration: '',
        compensation: '',
        postedBy: '',
        logo: ''
      });
    }
    setShowModal(true);
  };
  
  const handleCloseModal = () => {
    setShowModal(false);
    setEditMode(false);
    setCurrentJobId(null);
    setFormData({
      skills: '',
      company: '',
      branch: '',
      year: '',
      duration: '',
      compensation: '',
      postedBy: '',
      logo: ''
    });
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      // Get the type value based on activeCategory
      let type;
      switch(activeCategory) {
        case 'Internships':
          type = 'Internship';
          break;
        case 'Placements':
          type = 'Placement';
          break;
        case 'Industry Projects':
        default:
          type = 'Industry Project';
          break;
      }
      
      const jobData = {
        type,
        skills: formData.skills,
        company: formData.company,
        branch: formData.branch,
        year: formData.year,
        duration: formData.duration,
        compensation: formData.compensation,
        postedBy: formData.postedBy || `Admin`,
        logo: formData.logo || formData.company.substring(0, 2)
      };
      
      let response;
      
      if (editMode) {
        // Update existing job
        response = await axios.put(`${API_URL}/jobs/${currentJobId}`, jobData, config);
        
        // Update the jobs list
        setJobs(jobs.map(job => job._id === currentJobId ? response.data : job));
        setSuccessMessage('Job successfully updated!');
      } else {
        // Create new job
        response = await axios.post(`${API_URL}/jobs`, jobData, config);
        
        // Add to jobs list
        setJobs([...jobs, response.data]);
        setJobCount(prevCount => prevCount + 1);
        setSuccessMessage('New job successfully created!');
      }
      
      // Close modal
      handleCloseModal();
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    } catch (err) {
      console.error('Error saving job:', err);
      
      if (err.response && err.response.status === 401) {
        setError('Authentication failed. Please log in again.');
      } else if (err.response && err.response.status === 403) {
        setError('Access denied. Admin privileges required.');
      } else {
        setError('Failed to save job. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      setIsLoading(true);
      setError(null);
      
      try {
        await axios.delete(`${API_URL}/jobs/${jobId}`, config);
        
        // Remove from jobs list
        const updatedJobs = jobs.filter(job => job._id !== jobId);
        setJobs(updatedJobs);
        setJobCount(prevCount => prevCount - 1);
        setSuccessMessage('Job successfully deleted!');
        
        // Clear success message after 5 seconds
        setTimeout(() => {
          setSuccessMessage(null);
        }, 5000);
      } catch (err) {
        console.error('Error deleting job:', err);
        
        if (err.response && err.response.status === 401) {
          setError('Authentication failed. Please log in again.');
        } else if (err.response && err.response.status === 403) {
          setError('Access denied. Admin privileges required.');
        } else {
          setError('Failed to delete job. Please try again.');
        }
      } finally {
        setIsLoading(false);
      }
    }
  };
  
  const formatDate = (dateString) => {
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-GB', options);
  };

  return (
    <div className="admin-dashboard">
      <TopNav />
      <div className="main-content">
        <div className="filters-section">
          <h2>Filters</h2>
          {Object.keys(filterOptions).map(category => (
            <div key={category} className="filter-category">
              <h3>{category.charAt(0).toUpperCase() + category.slice(1)} {category === 'year' ? 'of Engineering' : ''}</h3>
              <ul>
                {filterOptions[category].map(option => (
                  <li key={option.name}>
                    <label>
                      <input
                        type="checkbox"
                        checked={filters[category]?.includes(option.name)}
                        onChange={() => handleFilterChange(category, option.name)}
                      />
                      {option.name}
                      <span className="count">{option.count}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        <div className="jobs-section">
          <div className="search-container">
            <SearchBar />
            <button className="add-button" onClick={() => handleOpenModal()}>+ Add</button>
          </div>
          
          <div className="tags-container">
            <div className="category-buttons">
              <button 
                className={activeCategory === 'Industry Projects' ? 'active' : ''} 
                onClick={() => handleCategoryChange('Industry Projects')}
              >
                Industry Projects
              </button>
              <button 
                className={activeCategory === 'Internships' ? 'active' : ''}
                onClick={() => handleCategoryChange('Internships')}
              >
                Internships
              </button>
              <button 
                className={activeCategory === 'Placements' ? 'active' : ''}
                onClick={() => handleCategoryChange('Placements')}
              >
                Placements
              </button>
            </div>
          </div>
          
          <div className="results-count">
            <p>{jobCount} Jobs Found</p>
            {error && <p className="error-message">{error}</p>}
            {successMessage && <p className="success-message">{successMessage}</p>}
          </div>
          
          {isLoading ? (
            <div className="loading">Loading...</div>
          ) : (
            <div className="job-cards">
              {jobs.map(job => (
                <div key={job._id} className="job-card-container">
                  <JobCard 
                    job={{
                      ...job,
                      date: formatDate(job.date || job.createdAt || new Date())
                    }} 
                    category={activeCategory} 
                  />
                  <div className="job-card-actions">
                    <button className="edit-button" onClick={() => handleOpenModal(job)}>Edit</button>
                    <button className="delete-button" onClick={() => handleDeleteJob(job._id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal Overlay */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editMode ? 'Edit' : 'Add New'} {activeCategory.slice(0, -1)}</h2>
              <button className="close-button" onClick={handleCloseModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="company">Company/Organization</label>
                <input 
                  type="text" 
                  id="company" 
                  name="company" 
                  value={formData.company} 
                  onChange={handleInputChange} 
                  required 
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="skills">Required Skills</label>
                <input 
                  type="text" 
                  id="skills" 
                  name="skills" 
                  value={formData.skills} 
                  onChange={handleInputChange} 
                  required 
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="branch">Branch</label>
                  <select 
                    id="branch" 
                    name="branch" 
                    value={formData.branch} 
                    onChange={handleInputChange} 
                    required
                  >
                    <option value="">Select Branch</option>
                    <option value="CSE">CSE</option>
                    <option value="IT">IT</option>
                    <option value="AIDs">AIDs</option>
                    <option value="EntC">EntC</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="year">Year</label>
                  <select 
                    id="year" 
                    name="year" 
                    value={formData.year} 
                    onChange={handleInputChange} 
                    required
                  >
                    <option value="">Select Year</option>
                    <option value="Second year">Second Year</option>
                    <option value="Third year">Third Year</option>
                    <option value="Final year">Final Year</option>
                  </select>
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="duration">
                    {activeCategory === 'Placements' ? 'Job Type' : 'Duration'}
                  </label>
                  {activeCategory === 'Placements' ? (
                    <select 
                      id="duration" 
                      name="duration" 
                      value={formData.duration} 
                      onChange={handleInputChange} 
                      required
                    >
                      <option value="">Select Type</option>
                      <option value="Full Time">Full Time</option>
                      <option value="Part Time">Part Time</option>
                    </select>
                  ) : (
                    <select 
                      id="duration" 
                      name="duration" 
                      value={formData.duration} 
                      onChange={handleInputChange} 
                      required
                    >
                      <option value="">Select Duration</option>
                      <option value="2 months">2 months</option>
                      <option value="3 months">3 months</option>
                      <option value="6 months">6 months</option>
                    </select>
                  )}
                </div>
                
                <div className="form-group">
                  <label htmlFor="compensation">
                    {activeCategory === 'Placements' ? 'Package' : 'Compensation'}
                  </label>
                  <input 
                    type="text" 
                    id="compensation" 
                    name="compensation" 
                    value={formData.compensation} 
                    onChange={handleInputChange} 
                    placeholder={activeCategory === 'Placements' ? 'e.g. ₹25 LPA' : 'e.g. Paid (₹15,000/month)'}
                    required 
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="postedBy">Posted By</label>
                <input 
                  type="text" 
                  id="postedBy" 
                  name="postedBy" 
                  value={formData.postedBy} 
                  onChange={handleInputChange} 
                  placeholder="e.g. Posted By Prof. Sharma"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="logo">Logo Code (2 letters)</label>
                <input 
                  type="text" 
                  id="logo" 
                  name="logo" 
                  value={formData.logo} 
                  onChange={handleInputChange} 
                  placeholder="e.g. PS, JS, GO"
                  maxLength="2"
                />
              </div>
              
              <div className="form-actions">
                <button type="button" className="cancel-button" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="submit-button" disabled={isLoading}>
                  {isLoading ? 'Saving...' : (editMode ? 'Update' : 'Add')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;