import React, { useState, useEffect } from 'react';
import { testConnection } from '../services/api';
import { FaCheck, FaTimes, FaSpinner, FaServer, FaRobot } from 'react-icons/fa';

const ConnectionTest = () => {
  const [status, setStatus] = useState('checking');
  const [details, setDetails] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [mode, setMode] = useState('checking');

  useEffect(() => {
    checkConnection();
    const interval = setInterval(checkConnection, 10000);
    return () => clearInterval(interval);
  }, []);

  const checkConnection = async () => {
    const result = await testConnection();
    if (result.success) {
      setStatus('connected');
      setDetails(result.data);
      setMode(result.data.mode || 'demo');
    } else {
      setStatus('disconnected');
      setDetails({ error: result.error });
      setMode('error');
    }
  };

  const getStatusColor = () => {
    switch(status) {
      case 'connected': return 'text-green-500';
      case 'disconnected': return 'text-red-500';
      default: return 'text-yellow-500';
    }
  };

  const getStatusIcon = () => {
    switch(status) {
      case 'connected': return <FaCheck className={getStatusColor()} />;
      case 'disconnected': return <FaTimes className={getStatusColor()} />;
      default: return <FaSpinner className={`${getStatusColor()} animate-spin`} />;
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 cursor-pointer hover:shadow-xl transition-shadow"
        onClick={() => setShowDetails(!showDetails)}
      >
        <div className="flex items-center space-x-2">
          <FaServer className="text-blue-500" />
          <span className="text-sm font-medium">Backend:</span>
          {getStatusIcon()}
          <span className={`text-sm font-medium ${getStatusColor()}`}>
            {status}
          </span>
          {mode === 'demo' && status === 'connected' && (
            <span className="flex items-center text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
              <FaRobot className="mr-1" />
              Demo Mode
            </span>
          )}
        </div>
        
        {showDetails && (
          <div className="mt-2 text-xs border-t pt-2 dark:border-gray-700">
            {status === 'connected' ? (
              <>
                <p className="text-gray-600 dark:text-gray-300">
                  Uptime: {Math.floor(details?.uptime / 60)} minutes
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  Mode: {details?.mode === 'real' ? 'Real AI (API key)' : 'Demo (Mock data)'}
                </p>
                <p className="text-green-500 text-xs mt-1">
                  ✅ Connected to http://localhost:5000
                </p>
              </>
            ) : (
              <>
                <p className="text-red-500">
                  ❌ Cannot connect to backend
                </p>
                <p className="text-gray-500 mt-1">
                  Make sure backend is running:
                </p>
                <code className="block bg-gray-100 dark:bg-gray-700 p-1 mt-1 rounded">
                  cd backend && npm run dev
                </code>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ConnectionTest;