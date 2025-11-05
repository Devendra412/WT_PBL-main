import React, { useState } from 'react';

const Sidebar = () => {
  const [expanded, setExpanded] = useState({
    yearOfEngineering: true
  });

  const toggleSection = (section) => {
    setExpanded(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <div className="w-64 bg-white border-r border-gray-300 h-screen overflow-y-auto p-4">
      <h1 className="text-xl font-bold mb-4">COLLEGE CONNECTS</h1>
      <h2 className="text-lg font-bold mb-2">Filters</h2>
      
      {/* Year of Engineering Section */}
      <div className="mb-6">
        <div 
          className="flex items-center justify-between cursor-pointer mb-2"
          onClick={() => toggleSection('yearOfEngineering')}
        >
          <span className="font-medium">Year of Engineering</span>
          <svg 
            className={`w-6 h-6 transform ${expanded.yearOfEngineering ? 'rotate-180' : ''}`} 
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" />
          </svg>
        </div>
        
        {expanded.yearOfEngineering && (
          <div className="pl-1 space-y-2">
            <div className="flex items-center">
              <input type="checkbox" id="btech" className="mr-2" />
              <label htmlFor="btech">B.tech Year</label>
              <span className="ml-auto text-gray-500">38</span>
            </div>
            <div className="flex items-center">
              <input type="checkbox" id="third" className="mr-2" checked readOnly />
              <label htmlFor="third">Third year</label>
              <span className="ml-auto text-gray-500">50</span>
            </div>
            <div className="flex items-center">
              <input type="checkbox" id="second" className="mr-2" />
              <label htmlFor="second">Second year</label>
              <span className="ml-auto text-gray-500">45</span>
            </div>
          </div>
        )}
      </div>
      
      {/* You can add more filter sections here following the same pattern */}
    </div>
  );
};

export default Sidebar;