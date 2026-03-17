import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaFire, FaMale, FaFemale } from 'react-icons/fa';

const CalorieCalculator = () => {
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [activity, setActivity] = useState('1.2');
  const [calories, setCalories] = useState(null);

  const calculateCalories = (e) => {
    e.preventDefault();
    
    let bmr;
    if (gender === 'male') {
      bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
      bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }
    
    const totalCalories = Math.round(bmr * parseFloat(activity));
    setCalories(totalCalories);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
      <h2 className="text-2xl font-bold mb-4 dark:text-white flex items-center">
        <FaFire className="mr-2 text-orange-500" />
        Daily Calorie Needs
      </h2>
      
      <form onSubmit={calculateCalories} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Age (years)
          </label>
          <input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="w-full p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            required
            min="1"
            max="120"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Gender
          </label>
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => setGender('male')}
              className={`flex-1 p-3 rounded-lg border flex items-center justify-center space-x-2 ${
                gender === 'male'
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'
              }`}
            >
              <FaMale />
              <span>Male</span>
            </button>
            <button
              type="button"
              onClick={() => setGender('female')}
              className={`flex-1 p-3 rounded-lg border flex items-center justify-center space-x-2 ${
                gender === 'female'
                  ? 'bg-pink-500 text-white border-pink-500'
                  : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'
              }`}
            >
              <FaFemale />
              <span>Female</span>
            </button>
          </div>
        </div>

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
            Height (cm)
          </label>
          <input
            type="number"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            className="w-full p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            required
            min="1"
            step="0.1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Activity Level
          </label>
          <select
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            className="w-full p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="1.2">Sedentary (little or no exercise)</option>
            <option value="1.375">Lightly active (1-3 days/week)</option>
            <option value="1.55">Moderately active (3-5 days/week)</option>
            <option value="1.725">Very active (6-7 days/week)</option>
            <option value="1.9">Extra active (athlete/physical job)</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
        >
          Calculate Calories
        </button>
      </form>
      
      {calories && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg"
        >
          <h3 className="text-lg font-semibold mb-2 dark:text-white">Your Daily Calorie Needs</h3>
          <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
            {calories} calories/day
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
            This is an estimate. Actual needs may vary based on individual factors.
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default CalorieCalculator;