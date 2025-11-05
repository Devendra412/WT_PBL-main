import React from 'react';

const FilterTags = ({ selectedFilters, onRemove }) => {
  const categoryLabels = {
    year: 'Year',
    branch: 'Branch',
    skills: 'Skills',
    duration: 'Duration',
    faculty: 'Faculty'
  };

  const getFilterTags = () => {
    const tags = [];
    
    Object.keys(selectedFilters).forEach(category => {
      selectedFilters[category].forEach(value => {
        tags.push({
          category,
          value
        });
      });
    });
    
    return tags;
  };
  
  const filterTags = getFilterTags();
  
  return (
    <div className="filter-tags">
      {filterTags.map((tag, index) => (
        <div key={index} className="filter-tag">
          <span className="tag-content">{tag.value}</span>
          <button 
            className="remove-tag" 
            onClick={() => onRemove(tag.category, tag.value)}
          >
            ×
          </button>
        </div>
      ))}
      
      <div className="filter-buttons">
        <button className="active">Industry Projects</button>
        <button>Internships</button>
        <button>Placements</button>
        <button>Category</button>
      </div>
    </div>
  );
};

export default FilterTags;