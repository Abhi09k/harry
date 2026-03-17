import React from 'react';
import { FaInfoCircle } from 'react-icons/fa';

const Disclaimer = () => {
  return (
    <div className="mt-8 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
      <div className="flex items-start space-x-3">
        <FaInfoCircle className="text-yellow-600 dark:text-yellow-400 mt-1 flex-shrink-0" />
        <p className="text-sm text-yellow-800 dark:text-yellow-200">
          ⚕️ <strong>Medical Disclaimer:</strong> This AI Doctor provides general health information 
          for educational purposes only and is not a substitute for professional medical advice, 
          diagnosis, or treatment. Always seek the advice of your physician or other qualified 
          health provider with any questions you may have regarding a medical condition.
        </p>
      </div>
    </div>
  );
};

export default Disclaimer;