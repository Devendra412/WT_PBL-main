import React from 'react';

const JobCard = ({ job, category, onEdit, onDelete }) => {
  // Get the appropriate class for the logo based on the logo code
  const getLogoClass = (logoCode) => {
    return `logo ${logoCode.toLowerCase()}`;
  };

  return (
    <div className="job-card">
      <div className="job-header">
        <div className={getLogoClass(job.logo)}>
          <span>{job.logo}</span>
        </div>
        <div className="job-skills">{job.skills}</div>
      </div>
      <div className="job-company">{job.company}</div>
      <div className="job-details">
        <div className="job-detail">
          <span className="detail-label">Branch:</span>
          <span className="detail-value">{job.branch}</span>
        </div>
        <div className="job-detail">
          <span className="detail-label">Year:</span>
          <span className="detail-value">{job.year}</span>
        </div>
        <div className="job-detail">
          <span className="detail-label">{category === 'Placements' ? 'Job Type:' : 'Duration:'}</span>
          <span className="detail-value">{job.duration}</span>
        </div>
        <div className="job-detail">
          <span className="detail-label">{category === 'Placements' ? 'Package:' : 'Compensation:'}</span>
          <span className="detail-value">{job.compensation}</span>
        </div>
      </div>
      <div className="job-footer">
        <div className="job-date">{job.date}</div>
        <div className="job-posted-by">{job.postedBy}</div>
      </div>
    </div>
  );
};

export default JobCard;