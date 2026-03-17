import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaWeight, FaRuler, FaHeartbeat } from 'react-icons/fa';

const BMICalculator = () => {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bmi, setBmi] = useState(null);
  const [category, setCategory] = useState('');

  const calculateBMI = (e) => {
    e.preventDefault();
    
    const heightInMeters = height / 100;
    const bmiValue = weight / (heightInMeters * heightInMeters);
    const roundedBMI = Math.round(bmiValue * 10) / 10;
    
    setBmi(roundedBMI);
    
    if (roundedBMI < 18.5) {
      setCategory('Underweight');
    } else if (roundedBMI >= 18.5 && roundedBMI < 25) {
      setCategory('Normal weight');
    } else if (roundedBMI >= 25 && roundedBMI < 30) {
      setCategory('Overweight');
    } else {
      setCategory('Obese');
    }
  };

  const getCategoryColor = () => {
    switch(category) {
      case 'Underweight': return 'text-yellow-600';
      case 'Normal weight': return 'text-green-600';
      case 'Overweight': return 'text-orange-600';
      case 'Obese': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
      <h2 className="text-2xl font-bold mb-4 dark:text-white flex items-center">
        <FaHeartbeat className="mr-2 text-blue-500" />
        BMI Calculator
      </h2>
      
      <form onSubmit={calculateBMI} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <FaRuler className="inline mr-2" />
            Height (cm)
          </label>
          <input
            type="number"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            className="w-full p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="Enter your height"
            required
            min="0"
            step="0.1"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <FaWeight className="inline mr-2" />
            Weight (kg)
          </label>
          <input
            type="number"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="Enter your weight"
            required
            min="0"
            step="0.1"
          />
        </div>
        
        <button
          type="submit"
          className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          Calculate BMI
        </button>
      </form>
      
      {bmi && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
        >
          <h3 className="text-lg font-semibold mb-2 dark:text-white">Your Results</h3>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
            BMI: {bmi}
          </p>
          <p className={`text-lg font-medium ${getCategoryColor()}`}>
            Category: {category}
          </p>
          
          <div className="mt-4 text-sm text-gray-600 dark:text-gray-300">
            <p>• BMI below 18.5: Underweight</p>
            <p>• BMI 18.5 - 24.9: Normal weight</p>
            <p>• BMI 25 - 29.9: Overweight</p>
            <p>• BMI 30 and above: Obese</p>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default BMICalculator;