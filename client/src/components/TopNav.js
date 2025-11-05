import React from 'react';
import { useNavigate } from 'react-router-dom';

const TopNav = () => {
  const navigate = useNavigate();
  const userType = localStorage.getItem('userType');
  
  const handleLogout = () => {
    // Clear authentication state
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userType');
    // Redirect to login page
    navigate('/login');
  };
  
  return (
    <div className="bg-blue-600 text-white p-4 flex justify-between items-center">
      <div className="text-xl font-bold">College Connects</div>
      <div className="flex items-center space-x-4">
        {userType === 'admin' && (
          <>
            <a href="/admin" className="hover:text-blue-200">Admin Dashboard</a>
            <a href="/student" className="hover:text-blue-200">Student View</a>
          </>
        )}
        <button 
          onClick={handleLogout}
          className="bg-blue-700 hover:bg-blue-800 text-white py-1 px-3 rounded"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default TopNav;