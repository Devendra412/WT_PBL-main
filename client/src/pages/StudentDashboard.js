import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TopNav from '../components/TopNav';
import SearchBar from '../components/SearchBar';
import JobCard from '../components/JobCard';
import '../App.css';

const API_URL = 'http://3.88.158.15:8080/api';


const StudentDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({
    year: [],
    branch: [],
    skills: [],
    duration: [],
    faculty: []
  });
  const [jobCount, setJobCount] = useState(0);
  const [activeCategory, setActiveCategory] = useState('Industry Projects');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch jobs based on category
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
  
  const formatDate = (dateString) => {
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-GB', options);
  };
  
  return (
    <div className="student-dashboard">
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
          </div>
          
          {isLoading ? (
            <div className="loading">Loading...</div>
          ) : (
            <div className="job-cards">
              {jobs.map(job => (
                <JobCard 
                  key={job._id} 
                  job={{
                    ...job,
                    date: formatDate(job.date || job.createdAt || new Date())
                  }} 
                  category={activeCategory} 
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;