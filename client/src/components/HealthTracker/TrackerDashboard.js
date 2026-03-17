import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHeart, FaWeight, FaTint, FaPills, FaPlus, FaTrash } from 'react-icons/fa';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const TrackerDashboard = () => {
  const [healthData, setHealthData] = useState({
    weight: [],
    bloodPressure: [],
    symptoms: [],
    medications: []
  });

  const [newEntry, setNewEntry] = useState({
    type: 'weight',
    value: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    // Load data from localStorage
    const savedData = localStorage.getItem('healthTracker');
    if (savedData) {
      setHealthData(JSON.parse(savedData));
    }
  }, []);

  const saveToLocalStorage = (data) => {
    localStorage.setItem('healthTracker', JSON.stringify(data));
  };

  const addEntry = () => {
    if (!newEntry.value) return;

    const updatedData = { ...healthData };
    
    if (newEntry.type === 'weight') {
      updatedData.weight.push({
        value: parseFloat(newEntry.value),
        date: newEntry.date
      });
    } else if (newEntry.type === 'bloodPressure') {
      updatedData.bloodPressure.push({
        value: newEntry.value,
        date: newEntry.date
      });
    } else if (newEntry.type === 'symptoms') {
      updatedData.symptoms.push({
        description: newEntry.value,
        date: newEntry.date
      });
    } else if (newEntry.type === 'medications') {
      updatedData.medications.push({
        name: newEntry.value,
        date: newEntry.date
      });
    }

    setHealthData(updatedData);
    saveToLocalStorage(updatedData);
    setNewEntry({ ...newEntry, value: '' });
  };

  const deleteEntry = (type, index) => {
    const updatedData = { ...healthData };
    updatedData[type].splice(index, 1);
    setHealthData(updatedData);
    saveToLocalStorage(updatedData);
  };

  const weightChartData = {
    labels: healthData.weight.map(w => w.date),
    datasets: [
      {
        label: 'Weight (kg)',
        data: healthData.weight.map(w => w.value),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
      }
    ]
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
        <h2 className="text-2xl font-bold mb-4 dark:text-white flex items-center">
          <FaHeart className="mr-2 text-red-500" />
          Health Tracker
        </h2>

        {/* Add New Entry */}
        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-6">
          <h3 className="font-semibold mb-3 dark:text-white">Add New Entry</h3>
          <div className="flex flex-col md:flex-row gap-4">
            <select
              value={newEntry.type}
              onChange={(e) => setNewEntry({ ...newEntry, type: e.target.value })}
              className="p-2 border dark:border-gray-600 rounded-lg dark:bg-gray-600 dark:text-white"
            >
              <option value="weight">Weight</option>
              <option value="bloodPressure">Blood Pressure</option>
              <option value="symptoms">Symptoms</option>
              <option value="medications">Medications</option>
            </select>

            <input
              type={newEntry.type === 'bloodPressure' ? 'text' : 'number'}
              value={newEntry.value}
              onChange={(e) => setNewEntry({ ...newEntry, value: e.target.value })}
              placeholder={newEntry.type === 'bloodPressure' ? 'e.g., 120/80' : 'Value'}
              className="flex-1 p-2 border dark:border-gray-600 rounded-lg dark:bg-gray-600 dark:text-white"
            />

            <input
              type="date"
              value={newEntry.date}
              onChange={(e) => setNewEntry({ ...newEntry, date: e.target.value })}
              className="p-2 border dark:border-gray-600 rounded-lg dark:bg-gray-600 dark:text-white"
            />

            <button
              onClick={addEntry}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center justify-center"
            >
              <FaPlus className="mr-2" />
              Add
            </button>
          </div>
        </div>

        {/* Charts and Data */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Weight Chart */}
          {healthData.weight.length > 1 && (
            <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
              <h3 className="font-semibold mb-3 dark:text-white">Weight Trend</h3>
              <Line data={weightChartData} />
            </div>
          )}

          {/* Recent Entries */}
          <div className="space-y-4">
            {/* Weight Entries */}
            {healthData.weight.length > 0 && (
              <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="font-medium mb-2 dark:text-white flex items-center">
                  <FaWeight className="mr-2 text-blue-500" />
                  Weight History
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {healthData.weight.map((entry, index) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span className="dark:text-gray-300">{entry.date}: {entry.value} kg</span>
                      <button
                        onClick={() => deleteEntry('weight', index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Blood Pressure Entries */}
            {healthData.bloodPressure.length > 0 && (
              <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="font-medium mb-2 dark:text-white flex items-center">
                  <FaHeart className="mr-2 text-red-500" />
                  Blood Pressure History
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {healthData.bloodPressure.map((entry, index) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span className="dark:text-gray-300">{entry.date}: {entry.value}</span>
                      <button
                        onClick={() => deleteEntry('bloodPressure', index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Symptoms */}
            {healthData.symptoms.length > 0 && (
              <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="font-medium mb-2 dark:text-white flex items-center">
                  <FaTint className="mr-2 text-green-500" />
                  Symptoms Log
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {healthData.symptoms.map((entry, index) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span className="dark:text-gray-300">{entry.date}: {entry.description}</span>
                      <button
                        onClick={() => deleteEntry('symptoms', index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Medications */}
            {healthData.medications.length > 0 && (
              <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="font-medium mb-2 dark:text-white flex items-center">
                  <FaPills className="mr-2 text-purple-500" />
                  Medications
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {healthData.medications.map((entry, index) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span className="dark:text-gray-300">{entry.date}: {entry.name}</span>
                      <button
                        onClick={() => deleteEntry('medications', index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackerDashboard;