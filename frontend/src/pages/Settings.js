import React from 'react';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
  const navigate = useNavigate();

  const handleBackClick = () => {
    navigate('/');
  };

  return (
    <div className="container p-4 page-container">
      <button 
        className="back-button mb-3"
        onClick={handleBackClick}
      >
        Back to Dashboard
      </button>
      <h2 className="mb-3 page-title">Settings</h2>
      <p className="mb-0 page-content">System configuration and preferences</p>
    </div>
  );
};

export default Settings;
