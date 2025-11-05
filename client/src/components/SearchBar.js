import React, { useState } from 'react';

const SearchBar = () => {
  const [searchText, setSearchText] = useState('');
  
  const handleSearch = (e) => {
    e.preventDefault();
    // Implement search functionality
    console.log('Searching for:', searchText);
  };
  
  return (
    <div className="search-bar">
      <form onSubmit={handleSearch}>
        <div className="search-input">
          <input
            type="text"
            placeholder="Search jobs..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <button type="submit" className="search-button">
            🔍
          </button>
        </div>
      </form>
    </div>
  );
};

export default SearchBar;