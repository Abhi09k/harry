import React from 'react';
import { motion } from 'framer-motion';
import { FaExclamationTriangle, FaTimes } from 'react-icons/fa';

const EmergencyBanner = ({ message, onDismiss }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -50 }}
      className="mb-6 bg-red-600 text-white rounded-lg shadow-lg overflow-hidden"
    >
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <FaExclamationTriangle className="text-2xl animate-pulse" />
            <div>
              <h3 className="font-bold text-lg">⚠️ EMERGENCY WARNING</h3>
              <p className="text-sm mt-1">{message}</p>
              <div className="mt-3 space-x-3">
                <button className="px-4 py-2 bg-white text-red-600 rounded-lg font-semibold hover:bg-red-50 transition-colors">
                  Call Emergency (911)
                </button>
                <button className="px-4 py-2 border border-white rounded-lg font-semibold hover:bg-red-700 transition-colors">
                  Find Nearest Hospital
                </button>
              </div>
            </div>
          </div>
          <button
            onClick={onDismiss}
            className="text-white hover:text-red-200 transition-colors"
          >
            <FaTimes />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default EmergencyBanner;