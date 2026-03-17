import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaTint } from 'react-icons/fa';

const WaterCalculator = () => {
  const [weight, setWeight] = useState('');
  const [activity, setActivity] = useState('');
  const [waterIntake, setWaterIntake] = useState(null);

  const calculateWater = (e) => {
    e.preventDefault();
    
    // Base water intake: weight (kg) * 0.033 liters
    let baseWater = weight * 0.033;
    
    // Add extra water for activity (0.35L per 30 min of activity)
    if (activity) {
      baseWater += (activity / 30) * 0.35;
    }
    
    setWaterIntake(Math.round(baseWater * 10) / 10);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
      <h2 className="text-2xl font-bold mb-4 dark:text-white flex items-center">
        <FaTint className="mr-2 text-blue-500" />
        Daily Water Intake Calculator
      </h2>
      
      <form onSubmit={calculateWater} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Weight (kg)
          </label>
          <input
            type="number"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            required
            min="1"
            step="0.1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Daily Exercise (minutes)
          </label>
          <input
            type="number"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            className="w-full p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            min="0"
            step="5"
          />
        </div>

        <button
          type="submit"
          className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          Calculate Water Intake
        </button>
      </form>
      
      {waterIntake && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg"
        >
          <h3 className="text-lg font-semibold mb-2 dark:text-white">Recommended Daily Water Intake</h3>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
            {waterIntake} liters
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
            ≈ {Math.round(waterIntake * 4.2)} cups (8 oz cups)
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            This is a general guideline. Individual needs may vary based on climate, health, and other factors.
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default WaterCalculator;